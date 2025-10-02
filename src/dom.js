const root = document.documentElement;
const hx = document.getElementById('hx');
const hy = document.getElementById('hy');
const hz = document.getElementById('hz');
const fpsEl = document.getElementById('fps');

let state = {
  headX: 50,
  headY: 50,
  eyeZ: 800
};

export function applyHead(headX, headY, eyeZ) {
  state.headX = headX;
  state.headY = headY;
  state.eyeZ = eyeZ;

  // Camera
  root.style.setProperty('--headX', headX.toFixed(2) + '%');
  root.style.setProperty('--headY', headY.toFixed(2) + '%');
  root.style.setProperty('--eyeZ', eyeZ.toFixed(1) + 'px');

  // Vanishing point
  // A) Fixed center:
//   root.style.setProperty('--vpX', '50%');
//   root.style.setProperty('--vpY', '50%');

  // B) If you want it to follow your head instead, use this:
  root.style.setProperty('--vpX', headX.toFixed(2) + '%');
  root.style.setProperty('--vpY', headY.toFixed(2) + '%');

  hx.textContent = headX.toFixed(0);
  hy.textContent = headY.toFixed(0);
  hz.textContent = eyeZ.toFixed(0);
}


export function setHUD({ fps }) {
  if (fpsEl) fpsEl.textContent = fps;
}

export function getHeadState() {
  return { ...state };
}

export function smoothLerp(a, b, t) {
  return a + (b - a) * t;
}
