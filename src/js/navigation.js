import { $, $$ } from "./utilities.js";

export function initNavigation() {
  const menu = $("#menu-toggle");
  const nav = $("#main-nav");
  const scrim = $("#drawer-scrim");
  if (!menu || !nav) return;

  const setOpen = (open, restoreFocus = false) => {
    nav.classList.toggle("open", open);
    scrim?.classList.toggle("show", open);
    document.body.classList.toggle("drawer-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    if (open) $("a", nav)?.focus();
    else if (restoreFocus) menu.focus();
  };

  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    setOpen(open, true);
  });
  scrim?.addEventListener("click", () => setOpen(false, true));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) setOpen(false, true);
  });
  $$("a", nav).forEach(link => link.addEventListener("click", () => setOpen(false)));
}
