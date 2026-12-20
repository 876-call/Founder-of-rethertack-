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

  $$(".showcase-controls [data-object]").forEach(button => {
    button.addEventListener("click", () => {
      $$(".showcase-controls [data-object]").forEach(item => item.classList.toggle("active", item === button));
      const type = button.dataset.object;
      if (laptop) laptop.hidden = type !== "laptop";
      if (board) board.hidden = type !== "board";
      if (label) label.textContent = type === "laptop"
        ? "01 / LAPTOP · PRODUCT STUDY"
        : "02 / ESP32 · HARDWARE ILLUSTRATION";
      object.setAttribute("aria-label", type === "laptop" ? "Interactive laptop illustration" : "Interactive ESP32 board illustration");
    });
  });

  $("#rotation-toggle")?.addEventListener("click", event => {
    rotationPaused = !rotationPaused;
    object.classList.toggle("rotation-paused", rotationPaused);
    event.currentTarget.textContent = rotationPaused ? "Resume rotation" : "Pause rotation";
  });

  $("#reset-object")?.addEventListener("click", () => {
    dragX = 0;
    dragY = 0;
    object.style.transform = "";
  });

  stage.addEventListener("pointerdown", event => {
    pointerStart = { x: event.clientX, y: event.clientY, dragX, dragY };
    stage.setPointerCapture?.(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    if (!pointerStart) return;
    dragX = pointerStart.dragX + (event.clientX - pointerStart.x) * 0.18;
    dragY = pointerStart.dragY - (event.clientY - pointerStart.y) * 0.12;
    object.style.transform = `rotateX(${Math.max(-24, Math.min(24, dragY))}deg) rotateY(${Math.max(-38, Math.min(38, dragX))}deg)`;
  });
  stage.addEventListener("pointerup", () => { pointerStart = null; });
  stage.addEventListener("pointercancel", () => { pointerStart = null; });
}
