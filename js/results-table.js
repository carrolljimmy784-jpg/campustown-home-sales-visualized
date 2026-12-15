(function () {
  "use strict";

  let entries = [];
  let sortKey = "city";
  let sortDirection = "asc";

  function cityState(row) {
    return (row.city || "Unknown city") + (row.state ? ", " + row.state : "");
  }

  function renderBody() {
    const body = document.getElementById("results-city-table");
    body.replaceChildren();
    const sorted = entries.slice().sort(function (a, b) {
      const left = a[sortKey];
      const right = b[sortKey];
      if (left === null || right === null) {
        if (left === right) return a.city.localeCompare(b.city);
        return left === null ? 1 : -1;
      }
      const comparison = typeof left === "string" ? left.localeCompare(right) : left - right;
      return (sortDirection === "asc" ? comparison : -comparison) || a.city.localeCompare(b.city);
    });

    sorted.forEach(function (item) {
      const row = document.createElement("tr");
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = item.city;
      row.appendChild(heading);
      [
        new Intl.NumberFormat("en-US").format(item.sales),
        new Intl.NumberFormat("en-US").format(item.validSales),
        item.medianPrice === null ? "—" : new Intl.NumberFormat("en-US", {
          style: "currency", currency: "USD", maximumFractionDigits: 0
        }).format(item.medianPrice),
        item.medianDays === null ? "—" : new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(item.medianDays)
      ].forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  }

  function render(rows) {
    const data = window.HomeSales.data;
    const grouped = new Map();
    rows.forEach(function (row) {
      const name = cityState(row);
      if (!grouped.has(name)) grouped.set(name, { sales: 0, prices: [], days: [] });
      const group = grouped.get(name);
      group.sales += 1;
      const days = data.calculateDaysOnMarket(row);
      if (days !== null) group.days.push(days);
    });
    data.getValidPriceRows(rows).forEach(function (row) {
      const group = grouped.get(cityState(row));
      group.prices.push(row.salePrice);
    });
    entries = Array.from(grouped.entries()).map(function (entry) {
      return {
        city: entry[0],
        sales: entry[1].sales,
        validSales: entry[1].prices.length,
        medianPrice: data.median(entry[1].prices),
        medianDays: data.median(entry[1].days)
      };
    });
    renderBody();
  }

  function initialize() {
    document.querySelectorAll(".sort-button").forEach(function (button) {
      button.addEventListener("click", function () {
        const nextKey = button.dataset.sort;
        if (sortKey === nextKey) {
          sortDirection = sortDirection === "asc" ? "desc" : "asc";
        } else {
          sortKey = nextKey;
          sortDirection = nextKey === "city" ? "asc" : "desc";
        }
        document.querySelectorAll(".sort-button").forEach(function (item) {
          const heading = item.closest("th");
          const active = item.dataset.sort === sortKey;
          heading.setAttribute("aria-sort", active ? (sortDirection === "asc" ? "ascending" : "descending") : "none");
          item.querySelector(".sort-icon").dataset.direction = active
            ? (sortDirection === "asc" ? "ascending" : "descending")
            : "none";
        });
        renderBody();
        window.HomeSales.responsiveTables.update();
      });
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.resultsTable = { initialize: initialize, render: render };
})();
