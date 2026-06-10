const places = [
  {
    id: "narin-rooftop",
    name: "Narin Rooftop",
    city: "Baku",
    area: "Icherisheher",
    category: "Restaurants",
    image: "assets/narin-rooftop.png",
    rating: 4.9,
    reviews: 842,
    price: "$$$",
    distance: 0.8,
    open: true,
    x: "65%",
    y: "35%",
    icon: "R",
    tags: ["plov", "terrace", "Caspian view"],
    copy: "A cinematic rooftop for saffron rice, grilled sturgeon, and night views over the old city walls.",
    bestFor: "Date night",
  },
  {
    id: "sheki-saffron",
    name: "Sheki Saffron House",
    city: "Sheki",
    area: "Caravanserai quarter",
    category: "Cafes",
    image: "assets/sheki-saffron.png",
    rating: 4.8,
    reviews: 516,
    price: "$$",
    distance: 287,
    open: true,
    x: "44%",
    y: "43%",
    icon: "T",
    tags: ["tea", "pakhlava", "carpet room"],
    copy: "Tea service, Sheki sweets, stained-glass light, and enough calm to reset your whole day.",
    bestFor: "Slow afternoons",
  },
  {
    id: "shahdag-afterdark",
    name: "Shahdag Afterdark",
    city: "Qusar",
    area: "Mountain base",
    category: "Stays",
    image: "assets/shahdag-afterdark.png",
    rating: 4.7,
    reviews: 391,
    price: "$$$",
    distance: 205,
    open: true,
    x: "48%",
    y: "20%",
    icon: "S",
    tags: ["snow", "sauna", "stargazing"],
    copy: "A mountain stay with warm walnut interiors, night routes, and glassy views toward the peaks.",
    bestFor: "Weekend escape",
  },
  {
    id: "icheri-museum",
    name: "Icheri Museum Lab",
    city: "Baku",
    area: "Old City",
    category: "Culture",
    image: "assets/icheri-museum.png",
    rating: 4.8,
    reviews: 624,
    price: "$$",
    distance: 1.1,
    open: false,
    x: "60%",
    y: "49%",
    icon: "C",
    tags: ["history", "interactive", "families"],
    copy: "Ancient walls meet projection rooms, miniature manuscripts, and a clean route through Baku history.",
    bestFor: "First timers",
  },
  {
    id: "ganja-bazaar",
    name: "Ganja Night Bazaar",
    city: "Ganja",
    area: "Javad Khan street",
    category: "Shopping",
    image: "assets/ganja-bazaar.png",
    rating: 4.6,
    reviews: 278,
    price: "$",
    distance: 365,
    open: true,
    x: "31%",
    y: "57%",
    icon: "B",
    tags: ["spices", "street food", "crafts"],
    copy: "A vivid late market for copperware, fresh herbs, pomegranate juice, and quick bites.",
    bestFor: "Gift hunting",
  },
  {
    id: "caspian-loop",
    name: "Caspian Loop Studio",
    city: "Baku",
    area: "Seaside Boulevard",
    category: "Nightlife",
    image: "assets/caspian-loop.png",
    rating: 4.7,
    reviews: 735,
    price: "$$",
    distance: 2.4,
    open: true,
    x: "72%",
    y: "61%",
    icon: "N",
    tags: ["music", "mocktails", "sea breeze"],
    copy: "A luminous waterfront lounge with local DJs, tea cocktails, and a walkable boulevard finish.",
    bestFor: "After dinner",
  },
];

const categories = [
  { name: "All", icon: "A" },
  { name: "Restaurants", icon: "R" },
  { name: "Cafes", icon: "T" },
  { name: "Culture", icon: "C" },
  { name: "Stays", icon: "S" },
  { name: "Shopping", icon: "B" },
  { name: "Nightlife", icon: "N" },
];

const state = {
  query: "",
  city: "all",
  category: "All",
  price: "all",
  openOnly: false,
  topRated: false,
  sort: "recommended",
  selectedId: places[0].id,
  saved: new Set(),
};

const els = {
  categoryRail: document.querySelector("#categoryRail"),
  searchForm: document.querySelector("#searchForm"),
  searchInput: document.querySelector("#searchInput"),
  citySelect: document.querySelector("#citySelect"),
  resultCount: document.querySelector("#resultCount"),
  resultsList: document.querySelector("#resultsList"),
  mapCanvas: document.querySelector("#mapCanvas"),
  spotlight: document.querySelector("#spotlight"),
  priceFilters: document.querySelector("#priceFilters"),
  openToggle: document.querySelector("#openToggle"),
  topRatedToggle: document.querySelector("#topRatedToggle"),
  sortSelect: document.querySelector("#sortSelect"),
  resetButton: document.querySelector("#resetButton"),
  themeButton: document.querySelector("#themeButton"),
  toast: document.querySelector("#toast"),
};

function normalize(value) {
  return value.toLowerCase().trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function matchesQuery(place, query) {
  if (!query) {
    return true;
  }

  const haystack = [
    place.name,
    place.city,
    place.area,
    place.category,
    place.copy,
    place.bestFor,
    ...place.tags,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

function getFilteredPlaces() {
  const query = normalize(state.query);

  const filtered = places.filter((place) => {
    const cityMatch = state.city === "all" || place.city === state.city;
    const categoryMatch = state.category === "All" || place.category === state.category;
    const priceMatch = state.price === "all" || place.price === state.price;
    const openMatch = !state.openOnly || place.open;
    const ratingMatch = !state.topRated || place.rating >= 4.8;

    return cityMatch && categoryMatch && priceMatch && openMatch && ratingMatch && matchesQuery(place, query);
  });

  return filtered.sort((a, b) => {
    if (state.sort === "rating") {
      return b.rating - a.rating;
    }
    if (state.sort === "distance") {
      return a.distance - b.distance;
    }
    if (state.sort === "reviews") {
      return b.reviews - a.reviews;
    }
    return b.rating * 100 + b.reviews / 25 - (a.rating * 100 + a.reviews / 25);
  });
}

function renderCategories() {
  els.categoryRail.innerHTML = categories
    .map((category) => {
      const active = category.name === state.category ? " is-active" : "";
      return `
        <button class="category-chip${active}" type="button" role="tab" aria-selected="${category.name === state.category}" data-category="${escapeHtml(category.name)}">
          <span aria-hidden="true">${escapeHtml(category.icon)}</span>
          <strong>${escapeHtml(category.name)}</strong>
        </button>
      `;
    })
    .join("");
}

function renderResults(filtered) {
  els.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "place" : "places"}`;

  if (!filtered.length) {
    els.resultsList.innerHTML = `
      <div class="empty-state">
        <p>No matches in this orbit. Try another city, price, or search term.</p>
      </div>
    `;
    return;
  }

  els.resultsList.innerHTML = filtered
    .map((place) => {
      const selected = place.id === state.selectedId ? " is-selected" : "";
      const saved = state.saved.has(place.id) ? " is-saved" : "";
      return `
        <article class="place-card${selected}" data-id="${escapeHtml(place.id)}">
          <img class="place-image" src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name)} visual">
          <div class="place-body">
            <div class="place-top">
              <div>
                <h3 class="place-name">${escapeHtml(place.name)}</h3>
                <p class="place-meta">${escapeHtml(place.area)} · ${escapeHtml(place.city)} · ${escapeHtml(place.price)} · ${place.distance} km</p>
              </div>
              <span class="rating-pill">★ ${place.rating.toFixed(1)}</span>
            </div>
            <p class="place-copy">${escapeHtml(place.copy)}</p>
            <div class="tag-row">
              ${place.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
            </div>
            <div class="card-actions">
              <button class="mini-button" type="button" data-action="select" data-id="${escapeHtml(place.id)}">
                <span aria-hidden="true">⌖</span>
                <span>View</span>
              </button>
              <button class="mini-button${saved}" type="button" data-action="save" data-id="${escapeHtml(place.id)}">
                <span aria-hidden="true">${state.saved.has(place.id) ? "◆" : "◇"}</span>
                <span>${state.saved.has(place.id) ? "Saved" : "Save"}</span>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderMap(filtered) {
  els.mapCanvas.innerHTML = filtered
    .map((place) => {
      const selected = place.id === state.selectedId ? " is-selected" : "";
      return `
        <button class="map-pin${selected}" type="button" data-id="${escapeHtml(place.id)}" style="--x: ${place.x}; --y: ${place.y};" title="${escapeHtml(place.name)}" aria-label="Select ${escapeHtml(place.name)}">
          <span>${escapeHtml(place.icon)}</span>
        </button>
      `;
    })
    .join("");
}

function renderSpotlight(filtered) {
  const place = places.find((item) => item.id === state.selectedId) || filtered[0] || places[0];
  state.selectedId = place.id;

  els.spotlight.innerHTML = `
    <div class="spotlight-head">
      <div>
        <p class="eyebrow">${escapeHtml(place.category)}</p>
        <h2 class="spotlight-title">${escapeHtml(place.name)}</h2>
      </div>
      <span class="status-pill${place.open ? "" : " is-closed"}">${place.open ? "Open" : "Closed"}</span>
    </div>
    <img class="spotlight-media" src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name)} preview">
    <p class="place-copy">${escapeHtml(place.copy)}</p>
    <div class="detail-grid">
      <p class="detail-line"><strong>${place.rating.toFixed(1)} rating</strong>${place.reviews.toLocaleString()} reviews</p>
      <p class="detail-line"><strong>${escapeHtml(place.price)}</strong>${escapeHtml(place.bestFor)}</p>
      <p class="detail-line"><strong>${escapeHtml(place.city)}</strong>${escapeHtml(place.area)}</p>
      <p class="detail-line"><strong>${place.distance} km</strong>from your search point</p>
    </div>
    <button class="action-button" type="button" data-action="route" data-id="${escapeHtml(place.id)}">
      <span aria-hidden="true">↗</span>
      <span>Start Route</span>
    </button>
  `;
}

function render() {
  const filtered = getFilteredPlaces();

  if (filtered.length && !filtered.some((place) => place.id === state.selectedId)) {
    state.selectedId = filtered[0].id;
  }

  renderCategories();
  renderResults(filtered);
  renderSpotlight(filtered);
  renderMap(filtered);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 2300);
}

function selectPlace(id) {
  state.selectedId = id;
  render();
  document.querySelector("#spotlight").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

els.searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = els.searchInput.value;
  state.city = els.citySelect.value;
  render();
  showToast(`Searching ${state.city === "all" ? "Azerbaijan" : state.city} for "${state.query || "everything"}"`);
});

els.searchInput.addEventListener("input", () => {
  state.query = els.searchInput.value;
  render();
});

els.citySelect.addEventListener("change", () => {
  state.city = els.citySelect.value;
  render();
});

els.categoryRail.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) {
    return;
  }
  state.category = button.dataset.category;
  render();
});

els.priceFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-price]");
  if (!button) {
    return;
  }
  state.price = button.dataset.price;
  els.priceFilters.querySelectorAll("button").forEach((item) => {
    item.classList.toggle("is-active", item === button);
  });
  render();
});

els.openToggle.addEventListener("change", () => {
  state.openOnly = els.openToggle.checked;
  render();
});

els.topRatedToggle.addEventListener("change", () => {
  state.topRated = els.topRatedToggle.checked;
  render();
});

els.sortSelect.addEventListener("change", () => {
  state.sort = els.sortSelect.value;
  render();
});

els.resetButton.addEventListener("click", () => {
  state.query = "";
  state.city = "all";
  state.category = "All";
  state.price = "all";
  state.openOnly = false;
  state.topRated = false;
  state.sort = "recommended";
  state.selectedId = places[0].id;
  els.searchInput.value = "";
  els.citySelect.value = "all";
  els.openToggle.checked = false;
  els.topRatedToggle.checked = false;
  els.sortSelect.value = "recommended";
  els.priceFilters.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.price === "all");
  });
  render();
  showToast("Axtar reset to all Azerbaijan.");
});

els.resultsList.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  const card = event.target.closest(".place-card");

  if (actionButton?.dataset.action === "save") {
    const id = actionButton.dataset.id;
    if (state.saved.has(id)) {
      state.saved.delete(id);
      showToast("Removed from saved places.");
    } else {
      state.saved.add(id);
      showToast("Saved to your Axtar route.");
    }
    render();
    return;
  }

  const id = actionButton?.dataset.id || card?.dataset.id;
  if (id) {
    selectPlace(id);
  }
});

els.mapCanvas.addEventListener("click", (event) => {
  const pin = event.target.closest(".map-pin");
  if (pin) {
    selectPlace(pin.dataset.id);
  }
});

els.spotlight.addEventListener("click", (event) => {
  const routeButton = event.target.closest("[data-action='route']");
  if (!routeButton) {
    return;
  }

  const place = places.find((item) => item.id === routeButton.dataset.id);
  if (place) {
    showToast(`Route primed for ${place.name}.`);
  }
});

els.themeButton.addEventListener("click", () => {
  document.body.classList.toggle("day-mode");
  const dayMode = document.body.classList.contains("day-mode");
  els.themeButton.setAttribute("aria-label", dayMode ? "Switch to night atmosphere" : "Switch to day atmosphere");
  showToast(dayMode ? "Day atmosphere engaged." : "Night atmosphere engaged.");
});

render();
