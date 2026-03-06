const beers = [
  {
    id: 1,
    name: "Gulden Draak",
    category: "Эль",
    style: "Belgian Strong Dark Ale",
    abv: 10.5,
    og: 1.085,
    ibu: 30,
    producer: "Brouwerij Van Steenberge",
    country: "Бельгия",
    impression: "Насыщенный карамельно-сливовый профиль, согревает.",
    rating: 9.2,
    rebuy: "Да",
    description: "Классический крепкий бельгийский эль с пряным послевкусием.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80",
    sourceUrl: ""
  },
  {
    id: 2,
    name: "Punk IPA",
    category: "Эль",
    style: "American IPA",
    abv: 5.4,
    og: 1.056,
    ibu: 45,
    producer: "BrewDog",
    country: "Шотландия",
    impression: "Цитрус и хвоя, свежий и сухой финиш.",
    rating: 8.4,
    rebuy: "Да",
    description: "Яркая IPA на каждый день.",
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80",
    sourceUrl: ""
  },
  {
    id: 3,
    name: "Guinness Draught",
    category: "Стаут",
    style: "Irish Dry Stout",
    abv: 4.2,
    og: 1.044,
    ibu: 35,
    producer: "Guinness",
    country: "Ирландия",
    impression: "Кофе, шоколад, мягкая кремовая текстура.",
    rating: 8.8,
    rebuy: "Да",
    description: "Легендарный сухой стаут с азотной подачей.",
    image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=800&q=80",
    sourceUrl: ""
  },
  {
    id: 4,
    name: "Paulaner Hefe-Weißbier",
    category: "Пшеничное",
    style: "Hefeweizen",
    abv: 5.5,
    og: 1.048,
    ibu: 14,
    producer: "Paulaner",
    country: "Германия",
    impression: "Банан и гвоздика, освежающий профиль.",
    rating: 7.9,
    rebuy: "Нет",
    description: "Классика баварского нефильтрованного пшеничного.",
    image: "https://images.unsplash.com/photo-1575367439058-6096bb9cf5e2?auto=format&fit=crop&w=800&q=80",
    sourceUrl: ""
  }
];

const state = {
  search: "",
  category: "",
  country: "",
  rebuy: "",
  sort: "rating-desc"
};

const els = {
  catalog: document.getElementById("catalog"),
  resultCount: document.getElementById("resultCount"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  countryFilter: document.getElementById("countryFilter"),
  rebuyFilter: document.getElementById("rebuyFilter"),
  sortSelect: document.getElementById("sortSelect"),
  detailModal: document.getElementById("detailModal"),
  modalContent: document.getElementById("modalContent"),
  importModal: document.getElementById("importModal"),
  importQuery: document.getElementById("importQuery"),
  endpointInput: document.getElementById("endpointInput"),
  importResult: document.getElementById("importResult"),
  runImport: document.getElementById("runImport"),
  openImport: document.getElementById("openImport"),
  manualToggle: document.getElementById("manualToggle"),
  manualForm: document.getElementById("manualForm")
};

function uniqBy(field) {
  return [...new Set(beers.map((b) => b[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
}

function populateFilters() {
  uniqBy("category").forEach((value) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = value;
    els.categoryFilter.appendChild(opt);
  });

  uniqBy("country").forEach((value) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = value;
    els.countryFilter.appendChild(opt);
  });
}

function applyFilters() {
  let data = beers.filter((beer) => {
    const q = state.search.trim().toLowerCase();
    const searchMatch = !q || [beer.name, beer.style, beer.producer, beer.country].join(" ").toLowerCase().includes(q);
    const categoryMatch = !state.category || beer.category === state.category;
    const countryMatch = !state.country || beer.country === state.country;
    const rebuyMatch = !state.rebuy || (state.rebuy === "yes" ? beer.rebuy === "Да" : beer.rebuy === "Нет");
    return searchMatch && categoryMatch && countryMatch && rebuyMatch;
  });

  const sorters = {
    "rating-desc": (a, b) => b.rating - a.rating,
    "rating-asc": (a, b) => a.rating - b.rating,
    "name-asc": (a, b) => a.name.localeCompare(b.name, "ru"),
    "abv-desc": (a, b) => b.abv - a.abv
  };

  data.sort(sorters[state.sort]);
  return data;
}

function renderCards(data) {
  els.catalog.innerHTML = "";
  els.resultCount.textContent = `Найдено: ${data.length}`;

  data.forEach((beer) => {
    const card = document.createElement("article");
    card.innerHTML = `
      <div class="card-top">
        <span class="card-id">№ ${beer.id}</span>
        <span class="badge ${beer.rebuy === "Да" ? "" : "badge-no"}">${beer.rebuy === "Да" ? "Еще буду брать" : "Не зайдет повторно"}</span>
      </div>
      <h3 class="card-title">${beer.name}</h3>
      <p class="meta">${beer.category} · ${beer.style}</p>
      <p class="meta">${beer.producer}, ${beer.country}</p>
      <p class="rating">★ ${beer.rating.toFixed(1)} / 10</p>
      <button class="btn">Подробнее</button>
    `;

    card.querySelector("button").addEventListener("click", () => openDetails(beer));
    els.catalog.appendChild(card);
  });
}

function openDetails(beer) {
  els.modalContent.innerHTML = `
    <div class="modal-top">
      <div>
        <h3>${beer.name}</h3>
        <p class="meta">№ ${beer.id} · ${beer.category} · ${beer.style}</p>
      </div>
      <button class="icon-btn" data-close>&times;</button>
    </div>

    <div class="modal-grid">
      <img class="detail-img" src="${beer.image || "https://placehold.co/640x800?text=Beer"}" alt="${beer.name}" />
      <div>
        <p class="rating">★ ${beer.rating.toFixed(1)} / 10</p>
        <p class="badge ${beer.rebuy === "Да" ? "" : "badge-no"}">${beer.rebuy === "Да" ? "Еще буду брать" : "Не зайдет повторно"}</p>
        <div class="props">
          <p><b>Градусы</b>${beer.abv}%</p>
          <p><b>OG</b>${beer.og ?? "—"}</p>
          <p><b>IBU</b>${beer.ibu ?? "—"}</p>
          <p><b>Производитель</b>${beer.producer}</p>
          <p><b>Страна</b>${beer.country}</p>
          <p><b>Источник</b>${beer.sourceUrl ? `<a href="${beer.sourceUrl}" target="_blank" rel="noopener">Ссылка</a>` : "Ручной ввод"}</p>
        </div>
      </div>
    </div>

    <h4>Впечатление</h4>
    <p>${beer.impression || "—"}</p>
    <h4>Описание</h4>
    <p>${beer.description || "—"}</p>
  `;

  els.modalContent.querySelector("[data-close]").addEventListener("click", () => els.detailModal.close());
  els.detailModal.showModal();
}

function rerender() {
  renderCards(applyFilters());
}

els.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  rerender();
});
els.categoryFilter.addEventListener("change", (e) => {
  state.category = e.target.value;
  rerender();
});
els.countryFilter.addEventListener("change", (e) => {
  state.country = e.target.value;
  rerender();
});
els.rebuyFilter.addEventListener("change", (e) => {
  state.rebuy = e.target.value;
  rerender();
});
els.sortSelect.addEventListener("change", (e) => {
  state.sort = e.target.value;
  rerender();
});

els.openImport.addEventListener("click", () => els.importModal.showModal());
document.querySelector("[data-close-import]").addEventListener("click", () => els.importModal.close());
els.manualToggle.addEventListener("click", () => els.manualForm.classList.toggle("hidden"));

els.runImport.addEventListener("click", async () => {
  const query = els.importQuery.value.trim();
  const endpoint = els.endpointInput.value.trim();

  if (!query) {
    els.importResult.textContent = "Введите название пива или WineStyle URL.";
    return;
  }

  if (!endpoint) {
    els.importResult.innerHTML = "Endpoint не задан. Используйте кнопку «Заполнить вручную» как fallback.";
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const next = {
      id: beers.length + 1,
      name: data.name || query,
      category: data.category || "Импорт",
      style: data.style || "—",
      abv: Number(data.abv) || 0,
      og: data.og ? Number(data.og) : null,
      ibu: data.ibu ? Number(data.ibu) : null,
      producer: data.producer || "—",
      country: data.country || "—",
      impression: data.impression || "Добавлено через импорт WineStyle.",
      rating: Number(data.rating) || 7,
      rebuy: data.rebuy === "Нет" ? "Нет" : "Да",
      description: data.description || "",
      image: data.image || "",
      sourceUrl: data.sourceUrl || ""
    };

    beers.push(next);
    if (![...els.categoryFilter.options].find((o) => o.value === next.category)) {
      const opt = document.createElement("option");
      opt.value = next.category;
      opt.textContent = next.category;
      els.categoryFilter.appendChild(opt);
    }
    if (![...els.countryFilter.options].find((o) => o.value === next.country)) {
      const opt = document.createElement("option");
      opt.value = next.country;
      opt.textContent = next.country;
      els.countryFilter.appendChild(opt);
    }

    els.importResult.innerHTML = `Импортировано: <b>${next.name}</b>. Источник: ${next.sourceUrl ? `<a href="${next.sourceUrl}" target="_blank" rel="noopener">ссылка</a>` : "не указан"}.`;
    rerender();
  } catch (error) {
    els.importResult.textContent = `Не удалось импортировать: ${error.message}. Используйте ручной fallback.`;
  }
});

els.manualForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const next = {
    id: beers.length + 1,
    name: fd.get("name") || "Без названия",
    category: fd.get("category") || "Ручной импорт",
    style: fd.get("style") || "—",
    abv: Number(fd.get("abv")) || 0,
    og: fd.get("og") ? Number(fd.get("og")) : null,
    ibu: fd.get("ibu") ? Number(fd.get("ibu")) : null,
    producer: fd.get("producer") || "—",
    country: fd.get("country") || "—",
    impression: fd.get("impression") || "",
    rating: Number(fd.get("rating")) || 7,
    rebuy: fd.get("rebuy") || "Да",
    description: fd.get("description") || "",
    image: fd.get("image") || "",
    sourceUrl: fd.get("sourceUrl") || ""
  };

  beers.push(next);
  els.importResult.textContent = `Добавлено вручную: ${next.name}`;
  e.currentTarget.reset();
  rerender();
});

populateFilters();
rerender();
