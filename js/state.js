(function () {
  "use strict";

  const defaults = {
    university: "",
    city: "",
    year: "",
    from: "",
    to: "",
    bedrooms: "",
    priceMin: "",
    priceMax: "",
    milesMin: "",
    milesMax: "",
    garage: "any",
    basement: "any",
    fireplace: "any"
  };

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    const date = new Date(value + "T00:00:00Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function numberString(value, minimum) {
    if (value === null || value === undefined || String(value).trim() === "") return "";
    const number = Number(value);
    return Number.isFinite(number) && (minimum === null || number >= minimum) ? String(number) : "";
  }

  function featureValue(value) {
    if (value === true || value === "1") return "yes";
    if (value === false || value === null || value === undefined || value === "") return "any";
    return ["any", "yes", "no", "unknown"].includes(value) ? value : "any";
  }

  function normalize(input) {
    const state = Object.assign({}, defaults);
    state.university = typeof input.university === "string" ? input.university.trim() : "";
    state.city = typeof input.city === "string" ? input.city.trim() : "";
    const year = typeof input.year === "string" ? input.year.trim() : "";
    state.year = /^\d{4}$/.test(year) ? year : "";
    state.from = validDate(input.from) ? input.from : "";
    state.to = validDate(input.to) ? input.to : "";

    const bedrooms = Number(input.bedrooms);
    state.bedrooms = Number.isInteger(bedrooms) && bedrooms >= 1 && bedrooms <= 5 ? String(bedrooms) : "";
    state.priceMin = numberString(input.priceMin, null);
    state.priceMax = numberString(input.priceMax, null);
    state.milesMin = numberString(input.milesMin, 0);
    state.milesMax = numberString(input.milesMax, 0);
    state.garage = featureValue(input.garage);
    state.basement = featureValue(input.basement);
    state.fireplace = featureValue(input.fireplace);
    return state;
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    return normalize({
      university: params.get("university") || "",
      city: params.get("city") || "",
      year: params.get("year") || "",
      from: params.get("from") || "",
      to: params.get("to") || "",
      bedrooms: params.get("beds") || "",
      priceMin: params.get("priceMin") || "",
      priceMax: params.get("priceMax") || "",
      milesMin: params.get("milesMin") || "",
      milesMax: params.get("milesMax") || params.get("miles") || "",
      garage: params.get("garage") || "",
      basement: params.get("basement") || "",
      fireplace: params.get("fireplace") || ""
    });
  }

  function writeUrl(state, replace) {
    const current = normalize(state);
    const url = new URL(window.location.href);
    const params = new URLSearchParams(url.search);
    [
      "university", "city", "year", "from", "to", "beds", "priceMin", "priceMax",
      "miles", "milesMin", "milesMax", "garage", "basement", "fireplace"
    ].forEach(function (key) { params.delete(key); });
    if (current.university) params.set("university", current.university);
    if (current.city) params.set("city", current.city);
    if (current.year) params.set("year", current.year);
    if (current.from) params.set("from", current.from);
    if (current.to) params.set("to", current.to);
    if (current.bedrooms) params.set("beds", current.bedrooms);
    if (current.priceMin) params.set("priceMin", current.priceMin);
    if (current.priceMax) params.set("priceMax", current.priceMax);
    if (current.milesMin) params.set("milesMin", current.milesMin);
    if (current.milesMax) params.set("milesMax", current.milesMax);
    if (current.garage !== "any") params.set("garage", current.garage);
    if (current.basement !== "any") params.set("basement", current.basement);
    if (current.fireplace !== "any") params.set("fireplace", current.fireplace);

    url.search = params.toString();
    if (replace) {
      window.history.replaceState({}, "", url);
    } else {
      window.history.pushState({}, "", url);
    }
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.state = { defaults: defaults, normalize: normalize, readUrl: readUrl, writeUrl: writeUrl };
})();
