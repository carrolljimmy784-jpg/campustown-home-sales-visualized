(function () {
  "use strict";

  function headerLabels(table) {
    return Array.from(table.querySelectorAll("thead th")).map(function (header) {
      const copy = header.cloneNode(true);
      copy.querySelectorAll("[aria-hidden='true']").forEach(function (item) { item.remove(); });
      return copy.textContent.trim();
    });
  }

  function update() {
    document.querySelectorAll("table").forEach(function (table) {
      const labels = headerLabels(table);
      table.querySelectorAll("tbody tr").forEach(function (row) {
        Array.from(row.cells).forEach(function (cell) {
          if (cell.tagName !== "TD") return;
          const label = labels[cell.cellIndex];
          if (label) cell.dataset.label = label;
        });
      });
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.responsiveTables = { update: update };
})();
