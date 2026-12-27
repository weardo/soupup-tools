/**
 * Shared Lazy-Loaded Browser AI Models (Zero initial-load bloat — loaded ONLY after user clicks Run)
 * All ONNX / TFLite / WASM weights cache locally in the browser for offline Airplane Mode reuse.
 */

let tfPromise = null;
const bgModelCache = {};
let faceDetectorPromise = null;
let tesseractPromise = null;

async function getTransformers() {
  if (!tfPromise) {
    tfPromise = import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0").then((tf) => {
      tf.env.allowLocalModels = false;
      tf.env.useBrowserCache = true;
      return tf;
    });
  }
  return tfPromise;
}

/**
 * Real neural background segmentation (never eats faces/skin like raw color flood-fill!).
 * @param {HTMLImageElement|HTMLCanvasElement} sourceEl
 * @param {"modnet"|"rmbg"} engine - "modnet" (~6.5 MB portrait-fast) or "rmbg" (~44 MB universal objects+people)
 * @param {(info:{text:string, pct:number})=>void} onProgress
 * @returns {Promise<HTMLCanvasElement>} Full-resolution grayscale alpha mask canvas (0..255 alpha in R/G/B)
 */
export async function runBgRemovalAI(sourceEl, engine = "modnet", onProgress = () => {}) {
  const tf = await getTransformers();
  const { AutoModel, AutoProcessor, RawImage } = tf;

  const modelId = engine === "rmbg" ? "briaai/RMBG-1.4" : "Xenova/modnet";
  if (!bgModelCache[modelId]) {
    onProgress({ text: `Downloading ${engine === "rmbg" ? "Universal AI (~44 MB)" : "Portrait AI (~6.5 MB)"} — cached once...`, pct: 12 });
    const progress_callback = (p) => {
      if (p.status === "progress" && p.progress != null) {
        const pct = Math.max(12, Math.min(82, Math.round(p.progress * 0.72 + 10)));
        onProgress({ text: `Caching ${engine === "rmbg" ? "RMBG-1.4" : "MODNet"} AI (${Math.round(p.progress)}%)...`, pct });
      }
    };
    const modelOpts = engine === "rmbg"
      ? { config: { model_type: "custom" }, dtype: "q8", progress_callback }
      : { dtype: "q8", progress_callback };
    const [model, processor] = await Promise.all([
      AutoModel.from_pretrained(modelId, modelOpts),
      AutoProcessor.from_pretrained(modelId, engine === "rmbg" ? {
        config: {
          do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
          image_mean: [0.5, 0.5, 0.5], feature_extractor_type: "ImageFeatureExtractor",
          image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098,
          size: { width: 1024, height: 1024 },
        },
      } : {}),
    ]);
    bgModelCache[modelId] = { model, processor };
  }

  onProgress({ text: "Segmenting subject on your device...", pct: 86 });
  const { model, processor } = bgModelCache[modelId];

  // Convert HTMLImageElement / HTMLCanvasElement cleanly into RawImage
  const srcW = sourceEl.naturalWidth || sourceEl.width;
  const srcH = sourceEl.naturalHeight || sourceEl.height;
  const tmp = document.createElement("canvas");
  tmp.width = srcW;
  tmp.height = srcH;
  tmp.getContext("2d").drawImage(sourceEl, 0, 0, srcW, srcH);
  const rawImg = RawImage.fromCanvas(tmp);

  const { pixel_values } = await processor(rawImg);
  const { output } = await model({ input: pixel_values });

  // output shape: [1, 1, H, W] float32 in [0..1]
  const maskTensor = output[0].mul(255).to("uint8");
  const maskImg = await RawImage.fromTensor(maskTensor).resize(srcW, srcH);

  // Convert RawImage mask (1-channel or 3-channel) into an HTMLCanvasElement
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = srcW;
  maskCanvas.height = srcH;
  const mctx = maskCanvas.getContext("2d");
  const outData = mctx.createImageData(srcW, srcH);
  const md = maskImg.data;
  const ch = maskImg.channels || 1;
  for (let i = 0, p = 0; i < outData.data.length; i += 4, p += ch) {
    const v = md[p];
    outData.data[i] = v;
    outData.data[i + 1] = v;
    outData.data[i + 2] = v;
    outData.data[i + 3] = 255;
  }
  mctx.putImageData(outData, 0, 0);
  onProgress({ text: "AI Cutout complete!", pct: 100 });
  return maskCanvas;
}

/**
 * Ultra-fast 230 KB MediaPipe BlazeFace Short-Range face detector (~20ms inference).
 * Returns [{ x, y, w, h, score }] in natural image pixel coordinates.
 */
export async function detectFacesAI(sourceEl, onProgress = () => {}) {
  onProgress({ text: "Loading tiny Face AI (~230 KB model)...", pct: 25 });
  if (!faceDetectorPromise) {
    faceDetectorPromise = (async () => {
      const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
      const fileset = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );
      return vision.FaceDetector.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
        },
        runningMode: "IMAGE",
        minDetectionConfidence: 0.45,
      });
    })().catch((err) => {
      faceDetectorPromise = null;
      throw err;
    });
  }
  const detector = await faceDetectorPromise;
  onProgress({ text: "Detecting faces locally...", pct: 80 });
  const res = detector.detect(sourceEl);
  const boxes = (res?.detections || []).map((d) => {
    const bb = d.boundingBox;
    return {
      x: bb.originX,
      y: bb.originY,
      w: bb.width,
      h: bb.height,
      score: d.categories?.[0]?.score || 0.9,
    };
  });
  onProgress({ text: `Found ${boxes.length} face${boxes.length === 1 ? "" : "s"}!`, pct: 100 });
  return boxes;
}

/**
 * Shared lazy Tesseract.js loader (~12 MB cached locally) for OCR & Auto-PII Redaction.
 */
export function loadTesseractAI() {
  if (!tesseractPromise) {
    tesseractPromise = new Promise((resolve, reject) => {
      if (window.Tesseract) return resolve(window.Tesseract);
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => { tesseractPromise = null; reject(new Error("Could not load OCR engine — need internet once to cache locally.")); };
      document.head.appendChild(s);
    });
  }
  return tesseractPromise;
}
