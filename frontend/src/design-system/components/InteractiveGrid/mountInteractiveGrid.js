const LINE_RGB = '219, 230, 76'; /* --color-brand-lime; canvas tidak membaca variabel CSS */
const GLOW_RADIUS_PX = 210;
const PULL_RADIUS_PX = 380;
const PULL_DISTANCE_PX = 20;
const WIDE_LAYOUT_PX = 1100;
const CELL_WIDE_PX = 76;
const CELL_NARROW_PX = 56;
const SPRING = 0.06;
const DAMPING = 0.74;
const REST_THRESHOLD = 0.004;

/** Memasang kisi di `canvas` seukuran elemen induknya. Mengembalikan fungsi pembersih. */
export function mountInteractiveGrid(canvas) {
  const host = canvas.parentElement;
  const context = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, strength: 0, target: 0 };
  let points = [];
  let columns = 0;
  let width = 0;
  let height = 0;
  let frameId = 0;

  function glowAt(x, y) {
    const distance = Math.hypot(x - pointer.x, y - pointer.y);
    return distance > GLOW_RADIUS_PX ? 0 : (1 - distance / GLOW_RADIUS_PX) ** 2 * pointer.strength;
  }

  function drawLine(from, to) {
    const glow = (glowAt(from.x, from.y) + glowAt(to.x, to.y)) / 2;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.lineWidth = 0.6 + 1.6 * glow;
    context.strokeStyle = `rgba(${LINE_RGB}, ${(0.1 + 0.8 * glow).toFixed(3)})`;
    context.stroke();
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    points.forEach((point, index) => {
      if ((index + 1) % columns) drawLine(point, points[index + 1]);
      if (points[index + columns]) drawLine(point, points[index + columns]);
    });
  }

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = host.clientWidth;
    height = host.clientHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const cell = width > WIDE_LAYOUT_PX ? CELL_WIDE_PX : CELL_NARROW_PX;
    columns = Math.ceil(width / cell) + 3;
    const rows = Math.ceil(height / cell) + 2;
    const offsetX = ((width / 2) % cell) - cell;
    points = Array.from({ length: columns * rows }, (_, index) => {
      const x = offsetX + (index % columns) * cell;
      const y = Math.floor(index / columns) * cell - cell / 2;
      return { homeX: x, homeY: y, x, y, velocityX: 0, velocityY: 0 };
    });
    draw();
  }

  function step() {
    frameId = 0;
    pointer.strength += (pointer.target - pointer.strength) * 0.09;
    let energy = Math.abs(pointer.target - pointer.strength);

    points.forEach((point) => {
      const deltaX = pointer.x - point.homeX;
      const deltaY = pointer.y - point.homeY;
      const distance = Math.hypot(deltaX, deltaY) || 1;
      const pull =
        distance < PULL_RADIUS_PX ? PULL_DISTANCE_PX * (1 - distance / PULL_RADIUS_PX) ** 2 * pointer.strength : 0;
      point.velocityX = (point.velocityX + (point.homeX + (deltaX / distance) * pull - point.x) * SPRING) * DAMPING;
      point.velocityY = (point.velocityY + (point.homeY + (deltaY / distance) * pull - point.y) * SPRING) * DAMPING;
      point.x += point.velocityX;
      point.y += point.velocityY;
      energy = Math.max(energy, Math.abs(point.velocityX) + Math.abs(point.velocityY));
    });

    draw();
    if (energy > REST_THRESHOLD) requestStep();
  }

  function requestStep() {
    if (!frameId) frameId = window.requestAnimationFrame(step);
  }

  function followPointer(event) {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = host.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.target = 1;
    requestStep();
  }

  function releasePointer() {
    pointer.target = 0;
    requestStep();
  }

  const resizeObserver = new ResizeObserver(() => {
    if (host.clientWidth !== width || host.clientHeight !== height) resize();
  });

  resize();
  resizeObserver.observe(host);
  host.addEventListener('pointermove', followPointer);
  host.addEventListener('pointerleave', releasePointer);

  return () => {
    window.cancelAnimationFrame(frameId);
    resizeObserver.disconnect();
    host.removeEventListener('pointermove', followPointer);
    host.removeEventListener('pointerleave', releasePointer);
  };
}
