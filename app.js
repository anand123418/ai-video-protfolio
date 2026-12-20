const grid = document.querySelector("#work-grid");
const filters = document.querySelector("#category-filters");
const dialog = document.querySelector("#video-dialog");
const player = document.querySelector("#dialog-player");
const compare = document.querySelector("#compare");
const compareRange = document.querySelector("#compare-range");

const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

function renderCards(videos, activeCategory = "All") {
  const visible = activeCategory === "All"
    ? videos
    : videos.filter((video) => video.category === activeCategory);

  if (!visible.length) {
    grid.innerHTML = '<p class="loading-message">No projects in this category yet.</p>';
    return;
  }

  grid.innerHTML = visible.map((video, index) => `
    <article class="work-card reveal is-visible">
      <button class="card-open" type="button" data-video-index="${videos.indexOf(video)}" aria-label="Play ${escapeHTML(video.title)}">
        <span class="card-image-wrap">
          <img class="card-image" src="${escapeHTML(video.thumbnail)}" alt="${escapeHTML(video.thumbnailAlt || `${video.title} video thumbnail`)}" loading="lazy" />
          <span class="card-category">${escapeHTML(video.category)}</span>
          <span class="card-play" aria-hidden="true">▶</span>
        </span>
        <span class="card-meta">
          <span class="card-title">${escapeHTML(video.title)}</span>
          <span class="card-year">${escapeHTML(video.year || "")}</span>
        </span>
        <span class="card-description">${escapeHTML(video.description)}</span>
        <span class="card-tools">${(video.tools || []).map((tool) => `<span class="card-tool">${escapeHTML(tool)}</span>`).join("")}</span>
      </button>
    </article>
  `).join("");
}

function createPlayer(url, title, poster) {
  if (!url) {
    return '<p class="loading-message">Add a video URL for this project in <code>videos.json</code>.</p>';
  }

  const safeTitle = escapeHTML(title);
  const youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube(?:-nocookie)?\.com\/embed\/)([\w-]+)/i);
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (youtube) {
    return `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtube[1])}?autoplay=1&rel=0" title="${safeTitle}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
  }
  if (vimeo) {
    return `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(vimeo[1])}?autoplay=1" title="${safeTitle}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
  }
  if (/\.html(?:$|[?#])/i.test(url)) {
    return `<iframe src="${escapeHTML(url)}" title="${safeTitle}" allow="autoplay" loading="lazy"></iframe>`;
  }
  if (/\.mp4(?:$|[?#])/i.test(url)) {
    return `<video controls autoplay playsinline preload="metadata" poster="${escapeHTML(poster || "")}"><source src="${escapeHTML(url)}" type="video/mp4">Your browser does not support embedded video.</video>`;
  }
  return '<p class="loading-message">Use a YouTube, Vimeo, or MP4 video URL in <code>videos.json</code>.</p>';
}

fetch("videos.json")
  .then((response) => {
    if (!response.ok) throw new Error(`Could not load videos.json (${response.status})`);
    return response.json();
  })
  .then((videos) => {
    if (!Array.isArray(videos)) throw new Error("videos.json must contain an array of projects.");
    const categories = [...new Set(videos.map((video) => video.category).filter(Boolean))];
    filters.insertAdjacentHTML("beforeend", categories.map((category) =>
      `<button class="filter-button" type="button" data-category="${escapeHTML(category)}" aria-pressed="false">${escapeHTML(category)}</button>`
    ).join(""));
    renderCards(videos);

    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      filters.querySelectorAll(".filter-button").forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("is-active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      renderCards(videos, button.dataset.category);
    });

    grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-video-index]");
      if (!button) return;
      const video = videos[Number(button.dataset.videoIndex)];
      document.querySelector("#dialog-title").textContent = video.title;
      document.querySelector("#dialog-category").textContent = video.category;
      document.querySelector("#dialog-description").textContent = video.description;
      player.innerHTML = createPlayer(video.videoUrl, video.title, video.thumbnail);
      dialog.showModal();
      dialog.querySelector(".dialog-close").focus();
    });
  })
  .catch((error) => {
    grid.innerHTML = '<p class="loading-message">Projects could not be loaded. Run this site from a local web server and check videos.json.</p>';
    console.error(error);
  });

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  player.replaceChildren();
});

compareRange.addEventListener("input", () => {
  compare.style.setProperty("--split", `${compareRange.value}%`);
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  nav.classList.toggle("is-open", !expanded);
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

document.querySelector("#year").textContent = new Date().getFullYear();
