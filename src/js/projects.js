import { $, $$, escapeHTML, safeURL } from "./utilities.js";

let activeProjects = [];

export function renderProjects(projects) {
  const grid = $("#project-grid");
  const count = $("#project-count");
  const emptyState = $("#project-empty-state");
  if (!grid) return;

  activeProjects = projects;
  grid.innerHTML = projects.map((project, index) => `
    <article class="project-card reveal" data-stage="${escapeHTML(project.stage)}" data-project-index="${index}">
      ${project.image ? `<img class="project-card-image" src="${escapeHTML(safeURL(project.image) || "")}" alt="${escapeHTML(project.name)} project" loading="lazy" width="640" height="360">` : ""}
      <div class="project-card-top">
        <span class="project-category">${escapeHTML(project.category)}</span>
        <span class="status-pill ${project.stage === "concept" ? "concept" : ""}">${escapeHTML(project.status)}</span>
      </div>
      <h3>${escapeHTML(project.name)}</h3>
      <p>${escapeHTML(project.description)}</p>
      <div class="project-card-footer">
        <span class="project-role">${escapeHTML(project.role)}</span>
        <button class="details-button" type="button" data-open-project="${index}" aria-haspopup="dialog">View case study ↗</button>
      </div>
    </article>
  `).join("");

  const filters = $("#project-filters");
  if (filters && !filters.dataset.bound) {
    filters.dataset.bound = "true";
    filters.addEventListener("click", event => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      $$(".filter-button", filters).forEach(item => {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      const stage = button.dataset.filter;
      let visible = 0;
      $$(".project-card", grid).forEach(card => {
        const show = stage === "all" || card.dataset.stage === stage;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (emptyState) {
        emptyState.textContent = stage === "all"
          ? "No projects are available yet."
          : "No projects match this filter.";
        emptyState.hidden = visible > 0;
      }
      if (count) count.textContent = `${visible} PROJECT${visible === 1 ? "" : "S"}`;
    });
  }

  if (!grid.dataset.bound) {
    grid.dataset.bound = "true";
    grid.addEventListener("click", event => {
      const button = event.target.closest("[data-open-project]");
      if (button) openProject(activeProjects[Number(button.dataset.openProject)]);
    });
  }
  const dialog = $("#project-dialog");
  if (dialog && !dialog.dataset.bound) {
    dialog.dataset.bound = "true";
    dialog.addEventListener("click", event => {
      if (event.target.closest("[data-dialog-close]") || event.target === dialog) {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      }
    });
  }
  if (count) count.textContent = `${projects.length} PROJECT${projects.length === 1 ? "" : "S"}`;
  if (emptyState) {
    emptyState.textContent = "No projects are available yet.";
    emptyState.hidden = projects.length > 0;
  }
  window.IdentityMotion?.refresh(grid);
}

function openProject(project) {
  if (!project) return;
  const dialog = $("#project-dialog");
  const content = $("#dialog-content");
  if (!dialog || !content) return;

  const links = [
    ["GitHub", project.github],
    ["Live demo", project.demo],
    ["Documentation", project.documentation]
  ].filter(([, url]) => safeURL(url));

  content.innerHTML = `
    <button class="dialog-close" type="button" data-dialog-close aria-label="Close project details">×</button>
    <p class="dialog-kicker">${escapeHTML(project.category)}</p>
    <h2 id="project-dialog-title">${escapeHTML(project.name)}</h2>
    <p>${escapeHTML(project.details || project.description)}</p>
    <div class="dialog-meta">
      <span>${escapeHTML(project.status)}</span>
      <span>${escapeHTML(project.developmentStage)}</span>
      <span>Role: ${escapeHTML(project.role)}</span>
    </div>
    ${project.stack?.length ? `<h3>Technology &amp; focus</h3><div class="tag-cloud">${project.stack.map(value => `<span>${escapeHTML(value)}</span>`).join("")}</div>` : ""}
    ${project.problem ? `<h3>Problem</h3><p>${escapeHTML(project.problem)}</p>` : ""}
    ${project.objective ? `<h3>Objective</h3><p>${escapeHTML(project.objective)}</p>` : ""}
    ${project.approach ? `<h3>Approach</h3><p>${escapeHTML(project.approach)}</p>` : ""}
    ${project.roadmap?.length ? `<h3>Next steps</h3><ol>${project.roadmap.map(value => `<li>${escapeHTML(value)}</li>`).join("")}</ol>` : ""}
    ${links.length ? `<div class="dialog-links">${links.map(([label, url]) => `<a class="button button-outline" href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join("")}</div>` : ""}
  `;

  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}
