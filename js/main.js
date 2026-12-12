(function () {
  "use strict";

  const elements = {
    university: document.getElementById("university-filter"),
    city: document.getElementById("city-filter"),
    from: document.getElementById("date-from-filter"),
    to: document.getElementById("date-to-filter"),
    bedrooms: document.getElementById("bedrooms-filter"),
    miles: document.getElementById("miles-filter"),
    garage: document.getElementById("garage-filter"),
    basement: document.getElementById("basement-filter"),
    fireplace: document.getElementById("fireplace-filter"),
    status: document.getElementById("status-message")
  };

  let sales = [];
  let currentState;
  let renderSequence = 0;

  function setStatus(message, isError) {
    elements.status.textContent = message;
    elements.status.classList.toggle("is-error", Boolean(isError));
  }

  function setOptions(select, values, placeholder, selected) {
    select.replaceChildren(new Option(placeholder, ""));
    values.forEach(function (value) {
      select.add(new Option(value, value));
    });
    select.value = values.includes(selected) ? selected : "";
  }

  function updateCityOptions(university, selectedCity) {
    const cities = Array.from(new Set(sales.filter(function (row) {
      return !university || row.university === university;
    }).map(function (row) {
      return row.city;
    }).filter(Boolean))).sort();
    setOptions(elements.city, cities, "All cities", selectedCity);
  }

  function validState(input) {
    const state = window.HomeSales.state.normalize(input);
    const universities = new Set(sales.map(function (row) { return row.university; }));
    if (state.university && !universities.has(state.university)) state.university = "";
    updateCityOptions(state.university, state.city);
    if (state.city && elements.city.value !== state.city) state.city = "";
    return state;
  }

  function writeControls(state) {
    elements.university.value = state.university;
    updateCityOptions(state.university, state.city);
    elements.city.value = state.city;
    elements.from.value = state.from;
    elements.to.value = state.to;
    elements.bedrooms.value = state.bedrooms;
    elements.miles.value = state.miles;
    elements.garage.checked = state.garage;
    elements.basement.checked = state.basement;
    elements.fireplace.checked = state.fireplace;
  }

  function readControls() {
    return window.HomeSales.state.normalize({
      university: elements.university.value,
      city: elements.city.value,
      from: elements.from.value,
      to: elements.to.value,
      bedrooms: elements.bedrooms.value,
      miles: elements.miles.value,
      garage: elements.garage.checked,
      basement: elements.basement.checked,
      fireplace: elements.fireplace.checked
    });
  }

  function money(value) {
    return value === null ? "—" : new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function updateSummary(rows) {
    const summary = window.HomeSales.metrics.summarize(rows);
    document.getElementById("sales-count").textContent = new Intl.NumberFormat("en-US").format(summary.sales);
    document.getElementById("median-price").textContent = money(summary.medianPrice);
    document.getElementById("price-count").textContent = new Intl.NumberFormat("en-US").format(summary.priceEligible) + " of " + new Intl.NumberFormat("en-US").format(summary.sales) + " sales in price range";
    document.getElementById("median-dom").textContent = summary.medianDaysOnMarket === null ? "—" : new Intl.NumberFormat("en-US").format(summary.medianDaysOnMarket) + " days";
    document.getElementById("dom-count").textContent = new Intl.NumberFormat("en-US").format(summary.daysOnMarketCount) + " sales with both dates";
    document.getElementById("median-pps").textContent = summary.medianPricePerSqft === null ? "—" : money(summary.medianPricePerSqft) + "/sq ft";
    document.getElementById("pps-count").textContent = new Intl.NumberFormat("en-US").format(summary.pricePerSqftCount) + " sales with usable area";
    document.getElementById("result-summary").textContent = new Intl.NumberFormat("en-US").format(summary.sales) + " matching sales";
    return summary;
  }

  function renderQuestionOne() {
    window.HomeSales.q1.render().catch(function (error) {
      console.error("Could not render the Q1 result chart.", error);
      document.getElementById("q1-chart-status").textContent = error.message;
      document.getElementById("q1-chart-status").classList.add("is-error");
    });
  }

  function renderQuestionTwo() {
    window.HomeSales.q2.render().catch(function (error) {
      console.error("Could not render the Q2 result chart.", error);
      document.getElementById("q2-chart-status").textContent = error.message;
      document.getElementById("q2-chart-status").classList.add("is-error");
    });
  }

  async function renderDashboard() {
    const sequence = ++renderSequence;
    const filteredRows = window.HomeSales.filters.apply(sales, currentState);
    window.HomeSales.data.setFilteredRows(filteredRows);
    const priceRows = window.HomeSales.data.getValidPriceRows();
    updateSummary(filteredRows);
    try {
      await Promise.all([
        window.HomeSales.charts.render(filteredRows, priceRows),
        window.HomeSales.map.render(filteredRows)
      ]);
      if (sequence === renderSequence) setStatus("", false);
    } catch (error) {
      console.error("Could not update the dashboard visualizations.", error);
      if (sequence === renderSequence) setStatus("The data loaded, but a chart or map could not be displayed: " + error.message, true);
    }
  }

  function initializeFilters() {
    const universities = Array.from(new Set(sales.map(function (row) { return row.university; }).filter(Boolean))).sort();
    setOptions(elements.university, universities, "All universities", "");
    const dates = sales.map(function (row) { return row.saleDate; }).filter(Boolean).sort();
    const distances = sales.map(function (row) { return row.milesToCampus; }).filter(Number.isFinite);
    elements.from.min = dates[0] || "";
    elements.to.min = dates[0] || "";
    elements.from.max = dates[dates.length - 1] || "";
    elements.to.max = dates[dates.length - 1] || "";
    elements.miles.max = distances.length ? String(Math.max.apply(null, distances)) : "";
    document.getElementById("dataset-count").textContent = new Intl.NumberFormat("en-US").format(sales.length);
    document.getElementById("city-count").textContent = new Intl.NumberFormat("en-US").format(new Set(sales.map(function (row) { return row.city; }).filter(Boolean)).size);

    currentState = validState(window.HomeSales.state.readUrl());
    writeControls(currentState);
    window.HomeSales.state.writeUrl(currentState, true);

    [elements.university, elements.city, elements.from, elements.to, elements.bedrooms, elements.miles,
      elements.garage, elements.basement, elements.fireplace].forEach(function (control) {
      control.addEventListener("change", function () {
        const nextState = readControls();
        if (control === elements.university && nextState.city) {
          updateCityOptions(nextState.university, "");
          nextState.city = "";
        }
        currentState = validState(nextState);
        writeControls(currentState);
        window.HomeSales.state.writeUrl(currentState, false);
        renderDashboard();
      });
    });

    document.getElementById("clear-filters").addEventListener("click", function () {
      currentState = Object.assign({}, window.HomeSales.state.defaults);
      writeControls(currentState);
      window.HomeSales.state.writeUrl(currentState, false);
      renderDashboard();
    });

    document.getElementById("share-link").addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(window.location.href);
        setStatus("Share link copied to clipboard.", false);
      } catch (error) {
        console.error("Could not copy the share link.", error);
        setStatus("Could not copy automatically. Copy the page URL from your browser address bar.", true);
      }
    });

    window.addEventListener("popstate", function () {
      currentState = validState(window.HomeSales.state.readUrl());
      writeControls(currentState);
      renderDashboard();
    });
  }

  async function start() {
    window.HomeSales.theme.initialize(function () {
      if (sales.length) {
        renderQuestionOne();
        renderQuestionTwo();
        renderDashboard();
      }
    });

    try {
      await window.HomeSales.data.load();
      sales = window.HomeSales.data.getAllRows();
      renderQuestionOne();
      renderQuestionTwo();
      initializeFilters();
      setStatus("", false);
      await renderDashboard();
    } catch (error) {
      console.error("Could not start the home sales explorer.", error);
      setStatus("Could not load the sales data: " + error.message, true);
      document.getElementById("result-summary").textContent = "Data unavailable";
    }
  }

  start();
})();
