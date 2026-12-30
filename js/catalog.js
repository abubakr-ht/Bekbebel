/* Client-side search and room filter for the furniture catalog. */
(function () {
  function initializeCatalog() {
  const main = document.querySelector("#main-content");
  const banner = main && main.querySelector(".page-banner");
  if (!banner) return;

  const isRussian = document.documentElement.lang.toLowerCase().startsWith("ru");
  const copy = isRussian
    ? {
        title: "Поиск по каталогу",
        searchLabel: "Название или описание",
        searchHint: "Например, кухня или шкаф",
        categoryLabel: "Комната",
        all: "Все комнаты",
        reset: "Сбросить",
        result: (shown, total) => `Показано моделей: ${shown} из ${total}.`,
        empty: "Модели не найдены. Измените запрос или сбросьте фильтр.",
        categories: [
          ["kitchen", "Кухня"], ["living", "Гостиная"], ["bedroom", "Спальня"],
          ["wardrobes", "Шкафы"], ["dining", "Столы и стулья"], ["office", "Офис"],
          ["children", "Детская"], ["hallway", "Прихожая"]
        ]
      }
    : {
        title: "Ҷустуҷӯ дар каталог",
        searchLabel: "Ном ё тавсифи мебел",
        searchHint: "Масалан, ошхона ё ҷевон",
        categoryLabel: "Ҳуҷра",
        all: "Ҳамаи ҳуҷраҳо",
        reset: "Пок кардан",
        result: (shown, total) => `${shown} аз ${total} модел нишон дода шуд.`,
        empty: "Модел ёфт нашуд. Калимаи дигар нависед ё филтрро пок кунед.",
        categories: [
          ["kitchen", "Ошхона"], ["living", "Меҳмонхона"], ["bedroom", "Хонаи хоб"],
          ["wardrobes", "Ҷевонҳо"], ["dining", "Мизу курсӣ"], ["office", "Офис"],
          ["children", "Ҳуҷраи кӯдакон"], ["hallway", "Долон"]
        ]
      };

  const tools = document.createElement("section");
  tools.className = "catalog-tools";
  tools.setAttribute("aria-label", copy.title);
  tools.innerHTML = `
    <div class="container">
      <div class="catalog-tools-panel">
        <div class="catalog-control">
          <label for="catalog-search">${copy.searchLabel}</label>
          <input id="catalog-search" type="search" autocomplete="off" placeholder="${copy.searchHint}">
        </div>
        <div class="catalog-control">
          <label for="catalog-category">${copy.categoryLabel}</label>
          <select id="catalog-category">
            <option value="all">${copy.all}</option>
            ${copy.categories.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
          </select>
        </div>
        <button class="btn btn-outline catalog-reset" type="button">${copy.reset}</button>
      </div>
      <p class="catalog-results" role="status" aria-live="polite"></p>
      <p class="catalog-empty" role="status" hidden></p>
    </div>`;
  banner.after(tools);

  const search = tools.querySelector("#catalog-search");
  const category = tools.querySelector("#catalog-category");
  const reset = tools.querySelector(".catalog-reset");
  const result = tools.querySelector(".catalog-results");
  const empty = tools.querySelector(".catalog-empty");
  const cards = Array.from(main.querySelectorAll("article.card"));
  const aliases = {
    kitchens: "kitchen", kitchen: "kitchen", living: "living", bedroom: "bedroom",
    bedrooms: "bedroom", wardrobes: "wardrobes", dining: "dining", office: "office",
    children: "children", kids: "children", hallway: "hallway"
  };

  function cardCategory(card) {
    const sectionId = card.closest("section[id]")?.id;
    if (sectionId && aliases[sectionId]) return aliases[sectionId];

    const link = card.querySelector('a[href$=".html"], a[href*=".html#"]');
    const match = link && link.getAttribute("href").match(/(?:^|\/)([a-z-]+)\.html(?:#|$)/i);
    return match ? aliases[match[1].toLowerCase()] || "" : "";
  }

  function applyFilters() {
    const query = search.value.trim().toLocaleLowerCase();
    const selectedCategory = category.value;
    let shown = 0;

    cards.forEach((card) => {
      const matchesText = !query || card.textContent.toLocaleLowerCase().includes(query);
      const matchesCategory = selectedCategory === "all" || cardCategory(card) === selectedCategory;
      card.hidden = !(matchesText && matchesCategory);
      if (!card.hidden) shown += 1;
    });

    const sections = new Set(cards.map((card) => card.closest("section[id]")).filter(Boolean));
    sections.forEach((section) => {
      const sectionCards = Array.from(section.querySelectorAll("article.card"));
      if (sectionCards.length) section.hidden = sectionCards.every((card) => card.hidden);
    });

    main.querySelectorAll("#quick-nav .pill[href^='#']").forEach((pill) => {
      const sectionId = pill.getAttribute("href").slice(1);
      const pillCategory = aliases[sectionId] || "";
      pill.hidden = selectedCategory !== "all" && pillCategory !== selectedCategory;
    });

    result.textContent = copy.result(shown, cards.length);
    empty.textContent = copy.empty;
    empty.hidden = shown !== 0;
  }

  search.addEventListener("input", applyFilters);
  category.addEventListener("change", applyFilters);
  reset.addEventListener("click", () => {
    search.value = "";
    category.value = "all";
    applyFilters();
    search.focus();
  });
  search.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      search.value = "";
      applyFilters();
    }
  });

  applyFilters();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCatalog, { once: true });
  } else {
    initializeCatalog();
  }
})();
