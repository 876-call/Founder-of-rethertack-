import { $, $$ } from "./utilities.js";

export function initNavigation() {
  const menu = $("#menu-toggle");
  const nav = $("#main-nav");
  const scrim = $("#drawer-scrim");
  if (!menu || !nav) return;

  const setOpen = open => {
    nav.classList.toggle("open", open);
    scrim?.classList.toggle("show", open);
    document.body.classList.toggle("drawer-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };

  menu.addEventListener("click", () => setOpen(menu.getAttribute("aria-expanded") !== "true"));
  scrim?.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });
  $$("a", nav).forEach(link => link.addEventListener("click", () => setOpen(false)));
}
