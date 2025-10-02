// src/text3d.js
export function createText3D({
  text = "Will O'Brien",
  depth = 80,          // how many layers (each 2px apart by default)
  step = 2,            // z distance between layers in px
  size = 72,           // font size in px
  weight = 800,        // font weight
  color = '#e2e8f0',   // face color
  shade = '#0ea5e9',   // side tint
  skewX = 0,           // subtle skew for style
  skewY = 0,
  tiltX = 10,          // initial tilt for readability
  tiltY = -8,
  z = -700,            // place the whole word behind the screen plane
  x = 0,               // center by default (we’ll translate by -50% in CSS)
  y = 0
} = {}) {
  const root = document.createElement('div');
  root.className = 'text3d';
  root.style.setProperty('--textSize', `${size}px`);
  root.style.setProperty('--textColor', color);
  root.style.setProperty('--textShade', shade);
  root.style.setProperty('--step', `${step}px`);
  root.style.setProperty('--layers', depth);
  root.style.transform =
    `translate3d(calc(50vw + ${x}px - 50%), calc(50vh + ${y}px - 50%), ${z}px) ` +
    `rotateX(${tiltX}deg) rotateY(${tiltY}deg) skew(${skewX}deg, ${skewY}deg)`;
  root.setAttribute('data-text', text);

  // Front face (sharp)
  const face = document.createElement('div');
  face.className = 'text3d-face';
  face.textContent = text;
  root.appendChild(face);

  // Extrusion layers (back to front)
  for (let i = depth - 1; i >= 0; i--) {
    const layer = document.createElement('div');
    layer.className = 'text3d-layer';
    layer.textContent = text;
    layer.style.setProperty('--i', i);
    // subtle darken by depth
    const alpha = Math.max(0, Math.min(1, 0.08 + (i / depth) * 0.55));
    layer.style.opacity = alpha.toFixed(3);
    root.appendChild(layer);
  }

  return root;
}
