export function createPerformanceProfile() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(connection?.saveData);
  const dataSensitive = Boolean(connection?.effectiveType && ["slow-2g", "2g", "3g"].includes(connection.effectiveType));
  const memory = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reducedData = window.matchMedia("(prefers-reduced-data: reduce)").matches;
  let profile = "high";

  if (reducedMotion || reducedData || saveData || dataSensitive) profile = "low";
  else if (memory <= 4 || cores <= 4 || window.innerWidth < 768) profile = "standard";

  document.documentElement.dataset.performance = profile;
  return { profile, reducedMotion, saveData };
}

export function observeVisibility(callback) {
  document.addEventListener("visibilitychange", () => callback(document.visibilityState === "visible"));
}
