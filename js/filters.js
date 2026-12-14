(function () {
  "use strict";

  function apply(rows, state) {
    const minBedrooms = state.bedrooms === "" ? null : Number(state.bedrooms);
    const minMiles = state.milesMin === "" ? null : Number(state.milesMin);
    const maxMiles = state.milesMax === "" ? null : Number(state.milesMax);
    const minPrice = state.priceMin === "" ? null : Number(state.priceMin);
    const maxPrice = state.priceMax === "" ? null : Number(state.priceMax);

    function matchesFeature(value, selection) {
      if (selection === "any") return true;
      if (selection === "unknown") return value === null;
      return selection === "yes" ? value === true : value === false;
    }

    return rows.filter(function (row) {
      if (state.university && row.university !== state.university) return false;
      if (state.city && row.city !== state.city) return false;
      if (state.year && (!row.saleDate || row.saleDate.slice(0, 4) !== state.year)) return false;
      if (state.from && (!row.saleDate || row.saleDate < state.from)) return false;
      if (state.to && (!row.saleDate || row.saleDate > state.to)) return false;
      if (minBedrooms !== null && (row.bedrooms === null || row.bedrooms < minBedrooms)) return false;
      if (minMiles !== null && (row.milesToCampus === null || row.milesToCampus < minMiles)) return false;
      if (maxMiles !== null && (row.milesToCampus === null || row.milesToCampus > maxMiles)) return false;
      if (minPrice !== null || maxPrice !== null) {
        if (!Number.isFinite(row.salePrice)) return false;
        if (minPrice !== null && row.salePrice < minPrice) return false;
        if (maxPrice !== null && row.salePrice > maxPrice) return false;
      }
      if (!matchesFeature(row.garage, state.garage)) return false;
      if (!matchesFeature(row.basement, state.basement)) return false;
      if (!matchesFeature(row.fireplace, state.fireplace)) return false;
      return true;
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.filters = { apply: apply };
})();
