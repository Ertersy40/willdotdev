import { createFaceLandmarker } from './mediapipe.js';
import { applyHead, setHUD, smoothLerp, getHeadState } from './dom.js';
import { headFromLandmarks } from './headTracker.js';

const video = document.getElementById('video');
const startBtn = document.getElementById('startBtn');

let faceLandmarker = null;
let lastTime = -1;
let fps = 0;
let running = false;

async function initCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false
  });
  video.srcObject = stream;

  // Wait until we have frames
  await new Promise((res) => {
    const onCanPlay = () => {
      video.removeEventListener('canplay', onCanPlay);
      res();
    };
    if (video.readyState >= 2) res();
    else video.addEventListener('canplay', onCanPlay);
  });

  // Extra belt and braces
  await video.play().catch(() => {});
  video.setAttribute('playsinline', 'true');
}

async function initAll() {
  // If an old instance exists, drop it
  faceLandmarker = null;

  await initCamera();
  faceLandmarker = await createFaceLandmarker();

  // If a content script pauses the video, try to resume
  video.addEventListener('pause', () => {
    if (running) {
      video.play().catch(() => {});
    }
  });

  // If tab visibility changes, resume on focus
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && running) {
      video.play().catch(() => {});
    }
  });

  // Kick the loop
  lastTime = -1;
  running = true;
  requestAnimationFrame(loop);
}

function loop(now) {
  if (!running) return;

  // Skip until video has dimensions and a frame ready
  if (!video.videoWidth || video.readyState < 2 || video.paused) {
    requestAnimationFrame(loop);
    return;
  }

  const dt = lastTime < 0 ? 0 : now - lastTime;
  lastTime = now;

  if (dt > 0) {
    fps = smoothLerp(fps, 1000 / dt, 0.1);
    setHUD({ fps: fps.toFixed(0) });
  }

  if (faceLandmarker) {
    try {
      const results = faceLandmarker.detectForVideo(video, now);
      if (results?.faceLandmarks?.length) {
        const { headX, headY, eyeZ } = headFromLandmarks(
          results.faceLandmarks[0],
          video.videoWidth,
          video.videoHeight
        );
        const current = getHeadState();
        const nx = smoothLerp(current.headX, headX, 0.25);
        const ny = smoothLerp(current.headY, headY, 0.25);
        const nz = smoothLerp(current.eyeZ,  eyeZ,  0.15);
        applyHead(nx, ny, nz);
      }
    } catch (err) {
      // If MediaPipe glitches (WebGL context lost etc.), try a soft reset
      console.warn('detectForVideo error, attempting soft reset', err);
      softReset();
      return;
    }
  }

  requestAnimationFrame(loop);
}

async function softReset() {
  running = false;
  // Let the event queue flush
  setTimeout(async () => {
    try {
      await initAll();
    } catch (e) {
      console.error('softReset failed', e);
    }
  }, 0);
}

// Manual distance tweak is still handy
window.addEventListener('wheel', e => {
  const current = getHeadState();
  const z = Math.min(2000, Math.max(200, current.eyeZ + e.deltaY * 0.5));
  applyHead(current.headX, current.headY, z);
}, { passive: true });

window.addEventListener('resize', () => {
  const current = getHeadState();
  applyHead(current.headX, current.headY, current.eyeZ);
});

// Start button to satisfy autoplay and to recover if something paused us
startBtn.addEventListener('click', async () => {
  startBtn.disabled = true;
  try {
    await initAll();
  } catch (e) {
    console.error(e);
    alert('Failed to start. See console for details.');
  } finally {
    startBtn.disabled = false;
  }
});
