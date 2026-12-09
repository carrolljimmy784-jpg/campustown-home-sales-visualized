(function () {
  "use strict";

  const MIN_ANALYSIS_PRICE = 1000;
  const MAX_ANALYSIS_PRICE = 5000000;

  function median(values) {
    if (!values.length) return null;
    const sorted = values.slice().sort(function (a, b) { return a - b; });
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  function analysisPriceRows(rows) {
    return rows.filter(function (row) {
      return row.salePrice !== null && row.salePrice >= MIN_ANALYSIS_PRICE && row.salePrice <= MAX_ANALYSIS_PRICE;
    });
  }

  function daysOnMarket(row) {
    if (!row.listDate || !row.contractDate) return null;
    const listed = Date.parse(row.listDate + "T00:00:00Z");
    const contracted = Date.parse(row.contractDate + "T00:00:00Z");
    if (!Number.isFinite(listed) || !Number.isFinite(contracted)) return null;
    const days = (contracted - listed) / 86400000;
    return days >= 0 ? days : null;
  }

  function summarize(rows) {
    const eligiblePrices = analysisPriceRows(rows);
    const domValues = rows.map(daysOnMarket).filter(function (value) { return value !== null; });
    const ppsValues = eligiblePrices.filter(function (row) {
      return row.livingArea !== null && row.livingArea > 0;
    }).map(function (row) {
      return row.salePrice / row.livingArea;
    });

    return {
      sales: rows.length,
      priceEligible: eligiblePrices.length,
      medianPrice: median(eligiblePrices.map(function (row) { return row.salePrice; })),
      daysOnMarketCount: domValues.length,
      medianDaysOnMarket: median(domValues),
      pricePerSqftCount: ppsValues.length,
      medianPricePerSqft: median(ppsValues)
    };
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.metrics = {
    analysisPriceRows: analysisPriceRows,
    daysOnMarket: daysOnMarket,
    median: median,
    summarize: summarize
  };
})();
