(function () {
  "use strict";

  const MIN_VALID_PRICE = 10000;
  const MAX_VALID_PRICE = 5000000;

  function formatCount(value) {
    return new Intl.NumberFormat("en-US").format(value);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function render(rows) {
    const data = window.HomeSales.data;
    const prices = rows.map(function (row) { return row.salePrice; }).filter(Number.isFinite);
    const validRows = data.getValidPriceRows(rows);
    const validPrices = validRows.map(function (row) { return row.salePrice; });
    const belowCount = prices.filter(function (price) { return price < MIN_VALID_PRICE; }).length;
    const aboveCount = prices.filter(function (price) { return price > MAX_VALID_PRICE; }).length;
    const allMean = data.mean(prices);
    const validMean = data.mean(validPrices);
    const allMedian = data.median(prices);
    const validMedian = data.median(validPrices);
    const minPrice = Math.min.apply(null, prices);
    const maxPrice = Math.max.apply(null, prices);

    setText("insight-min-price", formatCurrency(minPrice));
    setText("insight-max-price", formatCurrency(maxPrice));
    setText("insight-below-count", formatCount(belowCount));
    setText("insight-above-count", formatCount(aboveCount));
    setText("insight-valid-sales", formatCount(validRows.length));
    setText("insight-all-sales", formatCount(prices.length));
    setText("insight-mean-change", formatCurrency(allMean - validMean));
    setText("insight-all-median", formatCurrency(allMedian));
    setText("insight-table-all-count", formatCount(prices.length));
    setText("insight-table-all-mean", formatCurrency(allMean));
    setText("insight-table-all-median", formatCurrency(allMedian));
    setText("insight-table-valid-count", formatCount(validPrices.length));
    setText("insight-table-valid-mean", formatCurrency(validMean));
    setText("insight-table-valid-median", formatCurrency(validMedian));

    const campus = "University of Illinois Urbana-Champaign";
    function qualifyingCount(maximumBudget) {
      return validRows.filter(function (row) {
        return row.university === campus && row.salePrice <= maximumBudget &&
          Number.isFinite(row.bedrooms) && row.bedrooms >= 2;
      });
    }
    const belowBudgetRows = qualifyingCount(399999);
    const atBudgetRows = qualifyingCount(400000);
    setText("insight-budget-below", formatCount(belowBudgetRows.length));
    setText("insight-budget-at", formatCount(atBudgetRows.length));
    setText("insight-budget-distance", formatNumber(data.median(atBudgetRows.map(function (row) {
      return row.milesToCampus;
    }))) + " miles");
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.insights = { render: render };
})();
