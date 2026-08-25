// pose-camera.js
// Handles everything related to the camera and the MediaPipe pose model.
// Other files never talk to MediaPipe directly - they only get the
// simple landmark points this file hands them through a callback.

// Indices of the body landmarks we care about (MediaPipe Pose has 33 points)
const LANDMARK = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
};

const poseCamera = {
  videoEl: null,
  canvasEl: null,
  canvasCtx: null,
  poseLandmarker: null,
  drawingUtils: null,
  running: false,
  onFrameCallback: null,
  onErrorCallback: null,

  // These get filled in by the dynamic import in _loadModel()
  PoseLandmarker: null,
  DrawingUtils: null,

  async init(videoElementId, canvasElementId, onFrameCallback, onErrorCallback) {
    this.videoEl = document.getElementById(videoElementId);
    this.canvasEl = document.getElementById(canvasElementId);
    this.canvasCtx = this.canvasEl.getContext("2d");
    this.onFrameCallback = onFrameCallback;
    this.onErrorCallback = onErrorCallback;

    try {
      await this._loadModel();
    } catch (error) {
      this._reportError(
        "Could not load the pose detection model. Check your internet connection and try refreshing the page. (" +
          error.message +
          ")"
      );
      return;
    }

    try {
      await this._startWebcam();
    } catch (error) {
      this._reportError(
        "Could not access your webcam. Check that no other app is using it, and that you allowed camera permission. (" +
          error.message +
          ")"
      );
      return;
    }

    this.drawingUtils = new this.DrawingUtils(this.canvasCtx);
    this.running = true;
    this._detectLoop();
  },

  _reportError(message) {
    console.error(message);
    if (this.onErrorCallback) {
      this.onErrorCallback(message);
    }
  },

  async _loadModel() {
    // Loaded as a real ES module via dynamic import, directly from the CDN.
    // This is more reliable than relying on a classic <script> tag to
    // create global variables, which is not guaranteed for every bundle.
    const { FilesetResolver, PoseLandmarker, DrawingUtils } = await import(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs"
    );

    this.PoseLandmarker = PoseLandmarker;
    this.DrawingUtils = DrawingUtils;

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    // Try GPU first (faster); fall back to CPU if the browser/machine
    // can't run the GPU delegate, instead of failing outright.
    try {
      this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
      });
    } catch (gpuError) {
      console.warn("GPU delegate failed, falling back to CPU:", gpuError);
      this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numPoses: 1,
      });
    }
  },

  async _startWebcam() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    this.videoEl.srcObject = stream;
    return new Promise((resolve) => {
      this.videoEl.onloadedmetadata = () => {
        this.canvasEl.width = this.videoEl.videoWidth;
        this.canvasEl.height = this.videoEl.videoHeight;
        resolve();
      };
    });
  },

  _detectLoop() {
    if (!this.running) return;

    const nowMs = performance.now();
    const result = this.poseLandmarker.detectForVideo(this.videoEl, nowMs);

    this.canvasCtx.save();
    this.canvasCtx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);

    if (result.landmarks && result.landmarks.length > 0) {
      const landmarks = result.landmarks[0];

      this.drawingUtils.drawLandmarks(landmarks);
      this.drawingUtils.drawConnectors(landmarks, this.PoseLandmarker.POSE_CONNECTIONS);

      const points = this._pickBodySide(landmarks);
      if (this.onFrameCallback) {
        this.onFrameCallback(points);
      }
    }

    this.canvasCtx.restore();
    requestAnimationFrame(() => this._detectLoop());
  },

  /**
   * Picks whichever side (left or right) of the body is more visible,
   * and returns the hip/knee/ankle points we need for angle math, plus
   * the hip WIDTH (distance between left and right hip) which is used
   * as a scale reference by the knee-valgus check.
   */
  _pickBodySide(landmarks) {
    const leftVisibility =
      (landmarks[LANDMARK.LEFT_HIP].visibility || 0) +
      (landmarks[LANDMARK.LEFT_KNEE].visibility || 0) +
      (landmarks[LANDMARK.LEFT_ANKLE].visibility || 0);

    const rightVisibility =
      (landmarks[LANDMARK.RIGHT_HIP].visibility || 0) +
      (landmarks[LANDMARK.RIGHT_KNEE].visibility || 0) +
      (landmarks[LANDMARK.RIGHT_ANKLE].visibility || 0);

    const useLeft = leftVisibility >= rightVisibility;

    const hipWidth = Math.abs(
      landmarks[LANDMARK.LEFT_HIP].x - landmarks[LANDMARK.RIGHT_HIP].x
    );

    return {
      hip: useLeft ? landmarks[LANDMARK.LEFT_HIP] : landmarks[LANDMARK.RIGHT_HIP],
      knee: useLeft ? landmarks[LANDMARK.LEFT_KNEE] : landmarks[LANDMARK.RIGHT_KNEE],
      ankle: useLeft ? landmarks[LANDMARK.LEFT_ANKLE] : landmarks[LANDMARK.RIGHT_ANKLE],
      hipWidth: hipWidth,
    };
  },

  stop() {
    this.running = false;
  },
};
