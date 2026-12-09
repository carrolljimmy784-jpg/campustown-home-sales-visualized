(function () {
  "use strict";

  const defaults = {
    university: "",
    city: "",
    from: "",
    to: "",
    bedrooms: "",
    miles: "",
    garage: false,
    basement: false,
    fireplace: false
  };

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    const date = new Date(value + "T00:00:00Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function normalize(input) {
    const state = Object.assign({}, defaults);
    state.university = typeof input.university === "string" ? input.university.trim() : "";
    state.city = typeof input.city === "string" ? input.city.trim() : "";
    state.from = validDate(input.from) ? input.from : "";
    state.to = validDate(input.to) ? input.to : "";

    const bedrooms = Number(input.bedrooms);
    state.bedrooms = Number.isInteger(bedrooms) && bedrooms >= 1 && bedrooms <= 5 ? String(bedrooms) : "";

    const miles = Number(input.miles);
    state.miles = input.miles !== "" && Number.isFinite(miles) && miles >= 0 ? String(miles) : "";

    state.garage = input.garage === true;
    state.basement = input.basement === true;
    state.fireplace = input.fireplace === true;
    return state;
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    return normalize({
      university: params.get("university") || "",
      city: params.get("city") || "",
      from: params.get("from") || "",
      to: params.get("to") || "",
      bedrooms: params.get("beds") || "",
      miles: params.get("miles") || "",
      garage: params.get("garage") === "1",
      basement: params.get("basement") === "1",
      fireplace: params.get("fireplace") === "1"
    });
  }

  function writeUrl(state, replace) {
    const current = normalize(state);
    const params = new URLSearchParams();
    if (current.university) params.set("university", current.university);
    if (current.city) params.set("city", current.city);
    if (current.from) params.set("from", current.from);
    if (current.to) params.set("to", current.to);
    if (current.bedrooms) params.set("beds", current.bedrooms);
    if (current.miles) params.set("miles", current.miles);
    if (current.garage) params.set("garage", "1");
    if (current.basement) params.set("basement", "1");
    if (current.fireplace) params.set("fireplace", "1");

    const url = new URL(window.location.href);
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
