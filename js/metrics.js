(function () {
  "use strict";

  function summarize(rows) {
    const data = window.HomeSales.data;
    const eligiblePrices = data.getValidPriceRows(rows);
    const domValues = rows.map(data.calculateDaysOnMarket).filter(function (value) { return value !== null; });
    const ppsValues = eligiblePrices.filter(function (row) {
      return row.livingArea !== null && row.livingArea > 0;
    }).map(function (row) {
      return row.salePrice / row.livingArea;
    });

    return {
      sales: rows.length,
      priceEligible: eligiblePrices.length,
      medianPrice: data.median(eligiblePrices.map(function (row) { return row.salePrice; })),
      daysOnMarketCount: domValues.length,
      medianDaysOnMarket: data.median(domValues),
      pricePerSqftCount: ppsValues.length,
      medianPricePerSqft: data.median(ppsValues)
    };
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.metrics = { summarize: summarize };
})();
