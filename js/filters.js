(function () {
  "use strict";

  function apply(rows, state) {
    const minBedrooms = state.bedrooms === "" ? null : Number(state.bedrooms);
    const maxMiles = state.miles === "" ? null : Number(state.miles);

    return rows.filter(function (row) {
      if (state.university && row.university !== state.university) return false;
      if (state.city && row.city !== state.city) return false;
      if (state.from && (!row.saleDate || row.saleDate < state.from)) return false;
      if (state.to && (!row.saleDate || row.saleDate > state.to)) return false;
      if (minBedrooms !== null && (row.bedrooms === null || row.bedrooms < minBedrooms)) return false;
      if (maxMiles !== null && (row.milesToCampus === null || row.milesToCampus > maxMiles)) return false;
      if (state.garage && row.garage !== true) return false;
      if (state.basement && row.basement !== true) return false;
      if (state.fireplace && row.fireplace !== true) return false;
      return true;
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.filters = { apply: apply };
})();
