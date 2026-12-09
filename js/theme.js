(function () {
  "use strict";

  const storageKey = "campustown-theme";
  let theme = "light";
  let onChange = function () {};

  function savedTheme() {
    try {
      return window.localStorage.getItem(storageKey);
    } catch (error) {
      console.warn("Could not read the saved theme preference.", error);
      return null;
    }
  }

  function saveTheme(value) {
    try {
      window.localStorage.setItem(storageKey, value);
    } catch (error) {
      console.warn("Could not save the theme preference.", error);
    }
  }

  function apply(value) {
    theme = value === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    document.getElementById("theme-label").textContent = dark ? "Light mode" : "Dark mode";
    document.getElementById("theme-icon").textContent = dark ? "☼" : "◐";
    document.getElementById("theme-toggle").setAttribute("aria-pressed", String(dark));
    onChange();
  }

  function initialize(callback) {
    onChange = callback;
    const preferred = savedTheme();
    const systemPrefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    apply(preferred || (systemPrefersDark ? "dark" : "light"));
    document.getElementById("theme-toggle").addEventListener("click", function () {
      const next = theme === "dark" ? "light" : "dark";
      saveTheme(next);
      apply(next);
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.theme = { initialize: initialize };
})();
