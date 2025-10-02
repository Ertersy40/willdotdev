// Map MediaPipe landmarks to headX, headY in percent and eyeZ in px.
export function headFromLandmarks(landmarks, vw, vh) {
  // MediaPipe indices
  const NOSE = 1;
  const LEFT_EYE = 33;
  const RIGHT_EYE = 263;

  const nose = landmarks[NOSE];
  const le = landmarks[LEFT_EYE];
  const re = landmarks[RIGHT_EYE];

  // Interocular distance in normalized units
  const eyeDistN = Math.hypot(le.x - re.x, le.y - re.y);

  // Calibrate here if needed
  const baseEyeDistN = 0.12;
  const baseEyeZpx = 800;
  const minEyeZ = 260;
  const maxEyeZ = 1800;

  const zEstimate = baseEyeZpx * (Math.max(eyeDistN, 0.01) / baseEyeDistN);

  const eyeZ = clamp(zEstimate, minEyeZ, maxEyeZ);

  // Convert nose to viewport percentage
  const headX = clamp(((1 - nose.x) * 100), 0, 100);
  const headY = clamp((nose.y * 100), 0, 100);

  return { headX, headY, eyeZ };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
