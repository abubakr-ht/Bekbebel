/* Shared appearance switch for the Tajik and Russian pages. */
(function () {
  const storageKey = "bekmebel-theme";
  let currentTheme = "light";

  try {
    const savedTheme = window.localStorage.getItem(storageKey);
    if (savedTheme === "light" || savedTheme === "dark") {
      currentTheme = savedTheme;
    }
  } catch (error) {
    // The site still works when browser storage is disabled.
  }

  document.documentElement.dataset.theme = currentTheme;

  const text = {
    tg: {
      dark: "Торик",
      light: "Рӯшан",
      toDark: "Гузаштан ба ҳолати торик",
      toLight: "Гузаштан ба ҳолати рӯшан"
    },
    ru: {
      dark: "Тёмная",
      light: "Светлая",
      toDark: "Включить тёмную тему",
      toLight: "Включить светлую тему"
    }
  };

  function updateButton(button, theme, labels) {
    const isDark = theme === "dark";
    button.setAttribute("aria-pressed", String(isDark));
    button.setAttribute("aria-label", isDark ? labels.toLight : labels.toDark);
    button.querySelector(".theme-toggle-icon").textContent = isDark ? "☀" : "☾";
    button.querySelector(".theme-toggle-label").textContent = isDark ? labels.light : labels.dark;
  }

  function installToggle() {
    const languageSwitch = document.querySelector(".language-switch");
    if (!languageSwitch || document.querySelector("[data-theme-toggle]")) return;

    const language = document.documentElement.lang.toLowerCase().startsWith("ru") ? "ru" : "tg";
    const labels = text[language];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    button.setAttribute("data-theme-toggle", "");
    button.innerHTML = '<span class="theme-toggle-icon" aria-hidden="true"></span><span class="theme-toggle-label"></span>';
    updateButton(button, currentTheme, labels);

    button.addEventListener("click", function () {
      currentTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = currentTheme;
      try {
        window.localStorage.setItem(storageKey, currentTheme);
      } catch (error) {
        // Keep the selection for this page even if browser storage is disabled.
      }
      updateButton(button, currentTheme, labels);
    });

    languageSwitch.after(button);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installToggle, { once: true });
  } else {
    installToggle();
  }
})();
