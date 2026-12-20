import { APP_CONFIG } from "./config.js";

export async function loadProfile() {
  const response = await fetch(new URL("../../profile.json", import.meta.url), {
    cache: "no-cache"
  });
  if (!response.ok) throw new Error(`Profile request failed (${response.status})`);
  const data = await response.json();
  validateProfile(data);
  return data;
}

function validateProfile(data) {
  if (!data || typeof data !== "object") throw new Error("Invalid profile data");
  const required = ["identity", "contact", "socials", "about", "focus", "technologies", "projects"];
  const missing = required.filter(key => !Object.prototype.hasOwnProperty.call(data, key));
  if (missing.length) throw new Error(`Missing profile sections: ${missing.join(", ")}`);
  if (!Array.isArray(data.projects)) throw new Error("Projects must be an array");
  const allowedStages = new Set(["active", "building", "concept"]);
  for (const project of data.projects) {
    if (!project.name || !allowedStages.has(project.stage)) {
      throw new Error(`Invalid project record: ${project.name || "Unnamed project"}`);
    }
  }
}
