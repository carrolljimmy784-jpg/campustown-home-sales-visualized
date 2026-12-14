(function () {
  "use strict";

  let places = [];
  let defaultFirst = "";
  let defaultSecond = "";

  function cityState(row) {
    return (row.city || "Unknown city") + (row.state ? ", " + row.state : "");
  }

  function addPlaceOptions(select, options) {
    select.replaceChildren(new Option("Select a place", ""));
    ["campus", "city"].forEach(function (type) {
      const groupOptions = options.filter(function (option) { return option.type === type; });
      if (!groupOptions.length) return;
      const group = document.createElement("optgroup");
      group.label = type === "campus" ? "Campus areas" : "Cities";
      groupOptions.forEach(function (option) {
        group.appendChild(new Option(option.label, option.value));
      });
      select.appendChild(group);
    });
  }

  function restoreSelection(select, parameter) {
    const value = new URLSearchParams(window.location.search).get(parameter);
    if (value && places.some(function (place) { return place.value === value; })) {
      select.value = value;
    }
  }

  function writeSelectionUrl() {
    const params = new URLSearchParams(window.location.search);
    [
      ["compareA", document.getElementById("compare-first").value],
      ["compareB", document.getElementById("compare-second").value]
    ].forEach(function (entry) {
      params.delete(entry[0]);
      if (entry[1]) params.set(entry[0], entry[1]);
    });
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.pushState({}, "", url);
  }

  function selectedPlace(value) {
    return places.find(function (place) { return place.value === value; }) || null;
  }

  function formatCurrency(value) {
    return value === null ? "—" : new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function appendRows(rows) {
    const body = document.getElementById("comparison-table");
    body.replaceChildren();
    rows.forEach(function (rowData) {
      const row = document.createElement("tr");
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = rowData.name;
      row.appendChild(heading);
      [new Intl.NumberFormat("en-US").format(rowData.sales), formatCurrency(rowData.medianPrice)].forEach(function (text) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
    window.HomeSales.responsiveTables.update();
  }

  function render(rows) {
    const first = selectedPlace(document.getElementById("compare-first").value);
    const second = selectedPlace(document.getElementById("compare-second").value);
    const status = document.getElementById("comparison-status");
    status.textContent = "";
    status.classList.remove("is-error");

    if (!first || !second) {
      appendRows([]);
      status.textContent = "Choose two places to compare.";
      return;
    }
    if (first.value === second.value) {
      appendRows([]);
      status.textContent = "Choose two different places to compare.";
      return;
    }

    const data = window.HomeSales.data;
    const summaries = [first, second].map(function (place) {
      const matching = rows.filter(function (row) {
        return place.type === "campus" ? row.university === place.name : cityState(row) === place.name;
      });
      const validRows = data.getValidPriceRows(matching);
      return {
        name: place.label,
        sales: validRows.length,
        medianPrice: data.median(validRows.map(function (row) { return row.salePrice; }))
      };
    });
    appendRows(summaries);
  }

  function initialize(rows) {
    const campuses = Array.from(new Set(rows.map(function (row) { return row.university; }).filter(Boolean)))
      .sort(function (a, b) { return a.localeCompare(b); })
      .map(function (name) {
        return { type: "campus", name: name, value: "campus::" + name, label: "Campus — " + name };
      });
    const cities = Array.from(new Set(rows.map(cityState))).sort(function (a, b) {
      return a.localeCompare(b);
    }).map(function (name) {
      return { type: "city", name: name, value: "city::" + name, label: "City — " + name };
    });
    places = campuses.concat(cities);

    const first = document.getElementById("compare-first");
    const second = document.getElementById("compare-second");
    addPlaceOptions(first, places);
    addPlaceOptions(second, places);
    if (places.length > 1) {
      defaultFirst = places[0].value;
      defaultSecond = places[1].value;
      first.value = defaultFirst;
      second.value = defaultSecond;
    }
    restoreSelection(first, "compareA");
    restoreSelection(second, "compareB");

    [first, second].forEach(function (select) {
      select.addEventListener("change", function () {
        writeSelectionUrl();
        render(window.HomeSales.data.getFilteredRows());
      });
    });
    window.addEventListener("popstate", function () {
      const params = new URLSearchParams(window.location.search);
      const firstValue = params.get("compareA");
      const secondValue = params.get("compareB");
      first.value = places.some(function (place) { return place.value === firstValue; }) ? firstValue : defaultFirst;
      second.value = places.some(function (place) { return place.value === secondValue; }) ? secondValue : defaultSecond;
      render(window.HomeSales.data.getFilteredRows());
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.comparison = { initialize: initialize, render: render };
})();
