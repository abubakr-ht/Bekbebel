(function () {
  "use strict";

  const isRussian = document.documentElement.lang === "ru";
  const pageName = window.location.pathname.split("/").pop().toLowerCase();
  const productPages = new Set([
    "products.html",
    "kitchens.html",
    "living.html",
    "bedroom.html",
    "wardrobes.html",
    "dining.html",
    "office.html",
    "children.html",
    "hallway.html"
  ]);
  const isProductPage = productPages.has(pageName);
  const hasProductDetails = isProductPage;
  const cartIconPath = (isRussian ? "../" : "") + "images/cart-icon.svg";
  const cartIconMarkup = '<img src="' + cartIconPath + '" class="cart-action-icon" alt="" aria-hidden="true">';
  const text = isRussian
    ? {
        cart: "Корзина",
        add: "В корзину",
        empty: "Корзина пустая",
        remove: "Удалить",
        checkout: "Оформить заказ",
        close: "Закрыть",
        info: "Подробнее",
        less: "Свернуть",
        total: "Итого",
        currency: "сум"
      }
    : {
        cart: "Корзина",
        add: "Ба корзина",
        empty: "Корзина холӣ аст",
        remove: "Нобуд кардан",
        checkout: "Расмиёти фармоиш",
        close: "Бастан",
        info: "Маълумоти бештар",
        less: "Камтар",
        total: "Ҷамъ",
        currency: "сомонӣ"
      };

  const storageKey = "bekmebel-cart";
  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch (error) {
    cart = [];
  }

  const cartDialog = document.createElement("dialog");
  cartDialog.className = "cart-drawer";
  cartDialog.innerHTML =
    '<div class="cart-drawer__header"><h2>' + text.cart + '</h2>' +
    '<button type="button" class="cart-drawer__close" aria-label="' + text.close + '">×</button></div>' +
    '<div class="cart-drawer__items"></div>' +
    '<div class="cart-drawer__footer"><strong>' + text.total + ': <span class="cart-drawer__total">0 ' + text.currency + '</span></strong>' +
    '<a href="' + (isRussian ? "" : "") + 'contact.html#order-form" class="btn btn-primary cart-drawer__checkout">' + text.checkout + '</a></div>';
  document.body.appendChild(cartDialog);

  const cartItems = cartDialog.querySelector(".cart-drawer__items");
  const cartTotal = cartDialog.querySelector(".cart-drawer__total");
  const cartHeader = document.querySelector(".header-inner");
  const mainNav = document.querySelector(".main-nav");
  const headerCta = mainNav && mainNav.querySelector(".header-cta");

  const cartButton = document.createElement("button");
  cartButton.type = "button";
  cartButton.className = "header-cart";
  cartButton.setAttribute("aria-label", text.cart);
  cartButton.innerHTML =
    '<img src="' + (isRussian ? "../images/cart-icon.svg" : "images/cart-icon.svg") + '" class="header-cart__icon" alt="" aria-hidden="true">' +
    '<span class="header-cart__label">' + text.cart + '</span>' +
    '<span class="header-cart__count">0</span>';

  function positionCartButton() {
    if (!cartHeader) {
      return;
    }

    if (window.matchMedia("(max-width: 550px)").matches) {
      cartHeader.appendChild(cartButton);
    } else if (mainNav && headerCta) {
      mainNav.insertBefore(cartButton, headerCta);
    } else if (mainNav) {
      mainNav.appendChild(cartButton);
    } else {
      cartHeader.appendChild(cartButton);
    }
  }

  positionCartButton();

  const mobileHeaderQuery = window.matchMedia("(max-width: 550px)");
  if (mobileHeaderQuery.addEventListener) {
    mobileHeaderQuery.addEventListener("change", positionCartButton);
  } else if (mobileHeaderQuery.addListener) {
    mobileHeaderQuery.addListener(positionCartButton);
  }

  function saveCart() {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  }

  function totalItems() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function extractProduct(card, image) {
    const title = card.querySelector("h3")?.textContent.trim() ||
      card.querySelector("h2")?.textContent.trim() ||
      image.alt || document.title;
    const description = card.querySelector("p")?.textContent.trim() ||
      card.querySelector(".furniture-card__hint")?.textContent.trim() ||
      text.info;
    const price = card.querySelector(".price")?.textContent.trim() || "";
    return {
      id: title.toLowerCase(),
      title: title,
      description: description,
      price: price,
      image: image.currentSrc || image.src
    };
  }

  function getProductDetailSentences(product) {
    const summary = product.description.trim();
    const sentences = [/[.!?…]$/.test(summary) ? summary : summary + "."];

    if (isRussian) {
      sentences.push(
        "Эта модель предназначена для обустройства жилого пространства.",
        "Размеры можно подобрать с учетом комнаты и места установки.",
        "Цвет и внешний вид согласуются с интерьером помещения.",
        "Материалы и отделка выбираются при оформлении заказа.",
        "Комплектация зависит от выбранной модели и пожеланий заказчика.",
        "До изготовления можно обсудить проект и основные параметры.",
        "Итоговая стоимость зависит от размеров, материалов и комплектации.",
        "Срок изготовления уточняется при подтверждении заказа.",
        "Рекомендации по уходу зависят от выбранных материалов.",
        "Для расчета стоимости и консультации свяжитесь с BEKMEBEL."
      );
    } else {
      sentences.push(
        "Ин модел барои ташкили фазои хона пешбинӣ шудааст.",
        "Андозаҳоро бо назардошти ҳуҷра ва ҷойи насб интихоб кардан мумкин аст.",
        "Ранг ва намуди зоҳирӣ бо дохили ҳуҷра мувофиқа карда мешаванд.",
        "Мавод ва ороиш ҳангоми сабти фармоиш интихоб мешаванд.",
        "Маҷмӯи ҷузъҳо аз модели интихобшуда ва хоҳиши шумо вобаста аст.",
        "Пеш аз истеҳсол тарҳ ва хусусиятҳои асосиро муҳокима кардан мумкин аст.",
        "Нархи ниҳоӣ аз андоза, мавод ва таркиби фармоиш вобаста мебошад.",
        "Муҳлати истеҳсол ҳангоми тасдиқи фармоиш муайян карда мешавад.",
        "Тавсияҳои нигоҳубин аз маводи интихобшуда вобастаанд.",
        "Барои ҳисоб ва маслиҳат ба BEKMEBEL муроҷиат кунед."
      );
    }

    return sentences;
  }

  function addToCart(product) {
    const existing = cart.find(function (item) { return item.id === product.id; });
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        description: product.description,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }
    saveCart();
    renderCart();
  }

  function cartNumber(item) {
    const numbers = item.price.match(/\d[\d\s]*(?:[.,]\d+)?/g);
    if (!numbers) {
      return 0;
    }
    return Number(numbers.join("").replace(/\s/g, "").replace(",", ".")) || 0;
  }

  function renderCart() {
    cartButton.querySelector(".header-cart__count").textContent = String(totalItems());

    if (!cart.length) {
      cartItems.innerHTML = '<p class="cart-drawer__empty">' + text.empty + '</p>';
      cartTotal.textContent = "0 " + text.currency;
      return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map(function (item, index) {
      total += cartNumber(item) * item.quantity;
      return '<article class="cart-item" data-index="' + index + '">' +
        '<img src="' + item.image + '" alt="' + item.title + '">' +
        '<div class="cart-item__body"><strong>' + item.title + '</strong>' +
        '<span>' + item.price + '</span>' +
        '<div class="cart-item__quantity"><button type="button" data-action="minus" aria-label="-">−</button>' +
        '<span>' + item.quantity + '</span><button type="button" data-action="plus" aria-label="+">+</button></div></div>' +
        '<button type="button" class="cart-item__remove" data-action="remove" aria-label="' + text.remove + '">×</button></article>';
    }).join("");

    cartTotal.textContent = total > 0
      ? total.toLocaleString(isRussian ? "ru-RU" : "tg-TJ") + " " + text.currency
      : text.currency;
  }

  cartItems.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }
    const itemElement = button.closest(".cart-item");
    const index = Number(itemElement.dataset.index);
    const action = button.dataset.action;

    if (action === "plus") {
      cart[index].quantity += 1;
    } else if (action === "minus") {
      cart[index].quantity -= 1;
      if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
      }
    } else if (action === "remove") {
      cart.splice(index, 1);
    }

    saveCart();
    renderCart();
  });

  cartButton.addEventListener("click", function () {
    renderCart();
    cartDialog.showModal();
  });
  cartDialog.querySelector(".cart-drawer__close").addEventListener("click", function () {
    cartDialog.close();
  });
  cartDialog.addEventListener("click", function (event) {
    if (event.target === cartDialog) {
      cartDialog.close();
    }
  });

  const zoomDialog = document.createElement("dialog");
  zoomDialog.className = "image-lightbox";
  zoomDialog.innerHTML =
    '<button type="button" class="image-lightbox__close" aria-label="' + text.close + '">×</button>' +
    '<img class="image-lightbox__image" src="" alt="">';
  document.body.appendChild(zoomDialog);
  const zoomImage = zoomDialog.querySelector(".image-lightbox__image");
  zoomDialog.querySelector(".image-lightbox__close").addEventListener("click", function () {
    zoomDialog.close();
  });
  zoomDialog.addEventListener("click", function (event) {
    if (event.target === zoomDialog) {
      zoomDialog.close();
    }
  });

  document.querySelectorAll("main article.card, main details.furniture-card").forEach(function (card) {
    const image = card.querySelector(".card-media img");
    if (!image) {
      return;
    }

    image.classList.add("zoomable-image");
    image.setAttribute("tabindex", "0");
    image.setAttribute("role", "button");

    image.addEventListener("click", function () {
      zoomImage.src = image.currentSrc || image.src;
      zoomImage.alt = image.alt;
      zoomDialog.showModal();
    });
    image.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        zoomImage.src = image.currentSrc || image.src;
        zoomImage.alt = image.alt;
        zoomDialog.showModal();
      }
    });

    if (!isProductPage) {
      return;
    }

    const meta = card.querySelector(".card-meta");
    if (hasProductDetails && meta && !meta.querySelector(".card-product-details")) {
      const detailsButton = document.createElement("button");
      detailsButton.type = "button";
      detailsButton.className = "card-link card-product-details";
      detailsButton.setAttribute("aria-expanded", "false");
      const detailsText = document.createElement("p");
      detailsText.id = "product-details-" + document.querySelectorAll(".card-expanded-details").length;
      detailsText.className = "card-expanded-details";
      detailsText.hidden = true;
      detailsText.textContent = getProductDetailSentences(extractProduct(card, image)).slice(1).join(" ");
      detailsButton.setAttribute("aria-controls", detailsText.id);
      meta.parentNode.insertBefore(detailsText, meta);
      detailsButton.setAttribute("aria-label", text.info);
      detailsButton.title = text.info;
      const summary = card.querySelector(".card-body p") || card.querySelector("p");
      if (summary) {
        summary.appendChild(detailsButton);
      } else {
        meta.appendChild(detailsButton);
      }
      detailsButton.addEventListener("click", function () {
        const expanded = detailsButton.getAttribute("aria-expanded") === "true";
        detailsButton.setAttribute("aria-expanded", String(!expanded));
        detailsText.hidden = expanded;
        detailsButton.setAttribute("aria-label", expanded ? text.info : text.less);
        detailsButton.title = expanded ? text.info : text.less;
      });
    }

    if (meta && !meta.querySelector(".card-add-cart")) {
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "card-link card-add-cart";
      addButton.innerHTML = cartIconMarkup;
      addButton.setAttribute("aria-label", text.add);
      addButton.title = text.add;
      addButton.addEventListener("click", function () {
        addToCart(extractProduct(card, image));
      });
      meta.appendChild(addButton);
    }

    if (card.matches("details.furniture-card") && !card.querySelector(".furniture-card__cart")) {
      const details = card.querySelector(".furniture-card__details");
      if (details) {
        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "btn btn-primary furniture-card__cart";
        addButton.innerHTML = cartIconMarkup;
        addButton.setAttribute("aria-label", text.add);
        addButton.title = text.add;
        addButton.addEventListener("click", function () {
          addToCart(extractProduct(card, image));
        });
        details.appendChild(addButton);
      }
    }
  });

  renderCart();
})();

/* Scroll reveal for cards and section headings on every page */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    return;
  }

  const selectors = [
    ".section-header",
    ".card",
    ".stat-card",
    ".feature-box",
    ".step-card",
    ".review-card",
    ".team-card",
    ".blog-card",
    ".furniture-card",
    ".promo-inner"
  ];

  const elements = Array.from(document.querySelectorAll(selectors.join(",")));
  if (!elements.length) {
    return;
  }

  document.documentElement.classList.add("reveal-ready");

  elements.forEach(function (element) {
    element.classList.add("reveal");
    const siblings = element.parentElement
      ? Array.from(element.parentElement.children).filter(function (child) {
          return child.matches(selectors.join(","));
        })
      : [];
    const index = siblings.indexOf(element);
    element.style.setProperty("--reveal-index", String(index >= 0 ? index % 8 : 0));
  });

  if (!("IntersectionObserver" in window)) {
    elements.forEach(function (element) {
      element.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -40px"
  });

  elements.forEach(function (element) {
    observer.observe(element);
  });
})();

(function () {
  "use strict";

  const heading = document.querySelector("#hero .hero-content h1");
  const subtitle = heading && heading.nextElementSibling;
  if (!heading || !subtitle || subtitle.tagName !== "P") {
    return;
  }

  const isRussian = document.documentElement.lang === "ru";
  const slides = isRussian
    ? [
        {
          heading: "Мебель для дома и офиса",
          subtitle: "Кухни, гостиные, спальни и рабочие места."
        },
        {
          heading: "Мебель на заказ для вашего интерьера",
          subtitle: "Подберите размер, цвет и дизайн по своему вкусу."
        },
        {
          heading: "Удобная мебель для каждого помещения",
          subtitle: "Выберите мебель для дома и офиса в нашем каталоге."
        }
      ]
    : [
        {
          heading: "Мебели фармоишӣ барои хона ва офис",
          subtitle: "Дар каталог мебели хона ва офисро интихоб кунед."
        },
        {
          heading: "Мебеле, ки ба андозаи хонаи шумо сохта мешавад",
          subtitle: "Андоза, ранг ва тарҳро мувофиқи хоҳиши худ интихоб кунед."
        },
        {
          heading: "Роҳатӣ ва зебоӣ барои ҳар як ҳуҷра",
          subtitle: "Мебели дилхоҳатонро барои хона ё офис аз каталог интихоб кунед."
        }
      ];
  let index = 0;

  window.setInterval(function () {
    heading.classList.add("is-changing");
    subtitle.classList.add("is-changing");
    window.setTimeout(function () {
      index = (index + 1) % slides.length;
      heading.textContent = slides[index].heading;
      subtitle.textContent = slides[index].subtitle;
      heading.classList.remove("is-changing");
      subtitle.classList.remove("is-changing");
    }, 220);
  }, 5000);
})();
