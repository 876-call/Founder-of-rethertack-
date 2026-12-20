import { $, $$ } from "./utilities.js";

export function initShowcase(profile) {
  const stage = $("#showcase-stage");
  const object = $("#showcase-object");
  const laptop = $("#laptop-object");
  const board = $("#board-object");
  const label = $("#object-label");
  if (!stage || !object) return;

  let rotationPaused = false;
  let dragX = 0;
  let dragY = 0;
  let pointerStart = null;
  let rotation = 0;
  let animationFrame = null;
  let previousFrame = 0;
  const rotationToggle = $("#rotation-toggle");

  $$(".showcase-controls [data-object]").forEach(button => {
    button.addEventListener("click", () => {
      $$(".showcase-controls [data-object]").forEach(item => item.classList.toggle("active", item === button));
      $$(".showcase-controls [data-object]").forEach(item => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      const type = button.dataset.object;
      if (laptop) laptop.hidden = type !== "laptop";
      if (board) board.hidden = type !== "board";
      if (label) label.textContent = type === "laptop"
        ? "01 / LAPTOP · PRODUCT STUDY"
        : "02 / ESP32 · HARDWARE ILLUSTRATION";
      object.setAttribute("aria-label", type === "laptop" ? "Interactive laptop illustration" : "Interactive ESP32 board illustration");
    });
  });

  const renderTransform = () => {
    object.style.setProperty("--showcase-drag-x", `${dragX}deg`);
    object.style.setProperty("--showcase-drag-y", `${dragY}deg`);
  };

  const animateRotation = timestamp => {
    if (previousFrame) {
      rotation = (rotation + Math.min(timestamp - previousFrame, 50) * 0.018) % 360;
      object.style.setProperty("--showcase-auto-y", `${rotation}deg`);
    }
    previousFrame = timestamp;
    animationFrame = requestAnimationFrame(animateRotation);
  };

  const setRotationPaused = paused => {
    rotationPaused = paused;
    if (rotationToggle) {
      rotationToggle.textContent = paused ? "Resume rotation" : "Pause rotation";
      rotationToggle.setAttribute("aria-pressed", String(paused));
    }
    if (paused && animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
      previousFrame = 0;
    } else if (!paused && animationFrame === null) {
      animationFrame = requestAnimationFrame(animateRotation);
    }
  };

  $$(".showcase-controls [data-object]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.object === "laptop"));
  });
  setRotationPaused(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false);
  rotationToggle?.addEventListener("click", () => setRotationPaused(!rotationPaused));

  $("#reset-object")?.addEventListener("click", () => {
    dragX = 0;
    dragY = 0;
    rotation = 0;
    object.style.setProperty("--showcase-auto-y", "0deg");
    renderTransform();
  });

  stage.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    pointerStart = { x: event.clientX, y: event.clientY, dragX, dragY };
    stage.setPointerCapture?.(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    if (!pointerStart) return;
    dragX = pointerStart.dragX + (event.clientX - pointerStart.x) * 0.18;
    dragY = pointerStart.dragY - (event.clientY - pointerStart.y) * 0.12;
    dragX = Math.max(-38, Math.min(38, dragX));
    dragY = Math.max(-24, Math.min(24, dragY));
    renderTransform();
  });
  stage.addEventListener("pointerup", () => { pointerStart = null; });
  stage.addEventListener("pointercancel", () => { pointerStart = null; });
  stage.addEventListener("lostpointercapture", () => { pointerStart = null; });
  stage.addEventListener("keydown", event => {
    const keyMoves = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, 5],
      ArrowDown: [0, -5]
    };
    const movement = keyMoves[event.key];
    if (!movement) return;
    event.preventDefault();
    dragX = Math.max(-38, Math.min(38, dragX + movement[0]));
    dragY = Math.max(-24, Math.min(24, dragY + movement[1]));
    renderTransform();
  });
}
