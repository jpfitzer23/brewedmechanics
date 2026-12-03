/* Brewed Mechanics — shared behaviour */

// Mobile nav toggle
document.addEventListener("click", (e) => {
  const toggle = e.target.closest(".nav-toggle");
  if (!toggle) return;
  const links = document.querySelector(".nav-links");
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// ---------- Game tiles ----------
const STATUS_LABELS = {
  playable: "Playable",
  "in-progress": "In progress",
  prototype: "Prototype",
  idea: "Coming soon",
};

const placeholderIcon = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>
    <circle cx="12" cy="12" r="4"/>
  </svg>`;

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

function renderGameTile(game) {
  const isIdea = game.status === "idea";
  const tag = game.link && !isIdea ? "a" : "article";
  const href = tag === "a" ? ` href="${escapeHtml(game.link)}"` : "";
  const external = tag === "a" && /^https?:/.test(game.link) ? ' target="_blank" rel="noopener"' : "";

  let cover;
  if (isIdea) {
    cover = `<div class="game-cover">${placeholderIcon}</div>`;
  } else if (game.image) {
    cover = `<div class="game-cover"><img src="${escapeHtml(game.image)}" alt="${escapeHtml(game.title)} cover art" loading="lazy"></div>`;
  } else {
    const [c1, c2] = game.colors || ["#7fb7a4", "#1f4d45"];
    const glyph = escapeHtml((game.title || "?").trim().charAt(0).toUpperCase());
    cover = `<div class="game-cover generated" style="--c1:${escapeHtml(c1)};--c2:${escapeHtml(c2)}"><span class="glyph" aria-hidden="true">${glyph}</span></div>`;
  }

  const status = `<span class="status ${escapeHtml(game.status)}">${STATUS_LABELS[game.status] || escapeHtml(game.status)}</span>`;
  const tags = (game.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");

  return `
    <${tag} class="game-tile${isIdea ? " placeholder" : ""}" data-status="${escapeHtml(game.status)}"${href}${external}>
      <div style="position:relative">${status}${cover}</div>
      <div class="game-body">
        <h3>${escapeHtml(game.title)}</h3>
        <p>${escapeHtml(game.blurb)}</p>
        ${tags ? `<div class="tags">${tags}</div>` : ""}
      </div>
    </${tag}>`;
}

function renderGames(container, games) {
  container.innerHTML = games.map(renderGameTile).join("");
}

const grid = document.querySelector("[data-game-grid]");
if (grid && window.GAMES) {
  const limit = Number(grid.dataset.limit) || Infinity;
  const all = window.GAMES;
  // With a limit (home page): real games first, then fill remaining slots with ideas
  const initial = Number.isFinite(limit)
    ? [...all.filter((g) => g.status !== "idea"), ...all.filter((g) => g.status === "idea")].slice(0, limit)
    : all;
  renderGames(grid, initial);

  // Filters (games page only)
  const bar = document.querySelector("[data-game-filters]");
  if (bar) {
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const f = btn.dataset.filter;
      renderGames(grid, f === "all" ? all : all.filter((g) => g.status === f));
    });
  }
}
