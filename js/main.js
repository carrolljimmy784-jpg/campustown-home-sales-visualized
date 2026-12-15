(function () {
  "use strict";

  const elements = {
    university: document.getElementById("university-filter"),
    city: document.getElementById("city-filter"),
    year: document.getElementById("year-filter"),
    from: document.getElementById("date-from-filter"),
    to: document.getElementById("date-to-filter"),
    bedrooms: document.getElementById("bedrooms-filter"),
    priceMin: document.getElementById("price-min-filter"),
    priceMax: document.getElementById("price-max-filter"),
    milesMin: document.getElementById("miles-min-filter"),
    milesMax: document.getElementById("miles-max-filter"),
    milesMinSlider: document.getElementById("miles-min-slider"),
    milesMaxSlider: document.getElementById("miles-max-slider"),
    milesSelected: document.querySelector(".range-selected"),
    garage: document.getElementById("garage-filter"),
    basement: document.getElementById("basement-filter"),
    fireplace: document.getElementById("fireplace-filter"),
    status: document.getElementById("status-message")
  };

  let sales = [];
  let currentState;
  let renderSequence = 0;
  let distanceMax = 0;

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
    const years = new Set(sales.map(function (row) {
      return window.HomeSales.data.getYear(row);
    }).filter(function (year) { return year !== null; }).map(String));
    if (state.university && !universities.has(state.university)) state.university = "";
    if (state.year && !years.has(state.year)) state.year = "";
    updateCityOptions(state.university, state.city);
    if (state.city && elements.city.value !== state.city) state.city = "";
    return state;
  }

  function updateDistanceFill() {
    const sliderMin = Number(elements.milesMinSlider.min);
    const sliderMax = Number(elements.milesMinSlider.max);
    const span = sliderMax - sliderMin || 1;
    const start = (Number(elements.milesMinSlider.value) - sliderMin) / span * 100;
    const end = (Number(elements.milesMaxSlider.value) - sliderMin) / span * 100;
    elements.milesSelected.style.left = start + "%";
    elements.milesSelected.style.width = Math.max(0, end - start) + "%";
  }

  function updateDistanceControls(state) {
    const lower = state.milesMin === "" ? 0 : Number(state.milesMin);
    const upper = state.milesMax === "" ? distanceMax : Number(state.milesMax);
    const sliderMax = Math.max(distanceMax, lower, upper);
    [elements.milesMinSlider, elements.milesMaxSlider].forEach(function (slider) {
      slider.min = "0";
      slider.max = String(sliderMax);
    });
    elements.milesMinSlider.value = String(Math.min(lower, sliderMax));
    elements.milesMaxSlider.value = String(Math.max(lower, Math.min(upper, sliderMax)));
    updateDistanceFill();
  }

  function writeControls(state) {
    elements.university.value = state.university;
    updateCityOptions(state.university, state.city);
    elements.city.value = state.city;
    elements.year.value = state.year;
    elements.from.value = state.from;
    elements.to.value = state.to;
    elements.bedrooms.value = state.bedrooms;
    elements.priceMin.value = state.priceMin;
    elements.priceMax.value = state.priceMax;
    elements.milesMin.value = state.milesMin;
    elements.milesMax.value = state.milesMax;
    elements.garage.value = state.garage;
    elements.basement.value = state.basement;
    elements.fireplace.value = state.fireplace;
    updateDistanceControls(state);
  }

  function readControls() {
    return window.HomeSales.state.normalize({
      university: elements.university.value,
      city: elements.city.value,
      year: elements.year.value,
      from: elements.from.value,
      to: elements.to.value,
      bedrooms: elements.bedrooms.value,
      priceMin: elements.priceMin.value,
      priceMax: elements.priceMax.value,
      milesMin: elements.milesMin.value,
      milesMax: elements.milesMax.value,
      garage: elements.garage.value,
      basement: elements.basement.value,
      fireplace: elements.fireplace.value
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
    document.getElementById("empty-results").hidden = summary.sales !== 0;
    return summary;
  }

  function renderQuestion(number) {
    const question = "q" + number;
    return window.HomeSales[question].render().catch(function (error) {
      console.error("Could not render the " + question.toUpperCase() + " result.", error);
      const status = document.getElementById(question + "-chart-status");
      status.textContent = error.message;
      status.classList.add("is-error");
    });
  }

  function renderQuestions() {
    return Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(renderQuestion))
      .then(window.HomeSales.responsiveTables.update);
  }

  async function renderDashboard() {
    const sequence = ++renderSequence;
    const filteredRows = window.HomeSales.filters.apply(sales, currentState);
    window.HomeSales.data.setFilteredRows(filteredRows);
    const priceRows = window.HomeSales.data.getValidPriceRows();
    updateSummary(filteredRows);
    window.HomeSales.comparison.render(filteredRows);
    window.HomeSales.resultsTable.render(filteredRows);
    try {
      await Promise.all([
        window.HomeSales.charts.render(filteredRows, priceRows),
        window.HomeSales.map.render(filteredRows)
      ]);
      window.HomeSales.responsiveTables.update();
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
    const years = Array.from(new Set(sales.map(function (row) {
      return window.HomeSales.data.getYear(row);
    }).filter(function (year) { return year !== null; }))).sort(function (a, b) { return a - b; });
    setOptions(elements.year, years.map(String), "All years", "");
    elements.from.min = dates[0] || "";
    elements.to.min = dates[0] || "";
    elements.from.max = dates[dates.length - 1] || "";
    elements.to.max = dates[dates.length - 1] || "";
    distanceMax = distances.length ? Math.max.apply(null, distances) : 0;
    elements.milesMinSlider.max = String(distanceMax);
    elements.milesMaxSlider.max = String(distanceMax);
    elements.priceMin.min = "0";
    elements.priceMax.min = "0";
    document.getElementById("dataset-count").textContent = new Intl.NumberFormat("en-US").format(sales.length);
    document.getElementById("city-count").textContent = new Intl.NumberFormat("en-US").format(new Set(sales.map(function (row) { return row.city; }).filter(Boolean)).size);

    currentState = validState(window.HomeSales.state.readUrl());
    writeControls(currentState);
    window.HomeSales.state.writeUrl(currentState, true);

    [elements.university, elements.city, elements.year, elements.from, elements.to, elements.bedrooms,
      elements.priceMin, elements.priceMax, elements.milesMin, elements.milesMax,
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

    function handleDistanceSlider(event) {
      if (event.currentTarget === elements.milesMinSlider &&
          Number(elements.milesMinSlider.value) > Number(elements.milesMaxSlider.value)) {
        elements.milesMinSlider.value = elements.milesMaxSlider.value;
      }
      if (event.currentTarget === elements.milesMaxSlider &&
          Number(elements.milesMaxSlider.value) < Number(elements.milesMinSlider.value)) {
        elements.milesMaxSlider.value = elements.milesMinSlider.value;
      }
      elements.milesMin.value = elements.milesMinSlider.value;
      elements.milesMax.value = elements.milesMaxSlider.value;
      updateDistanceFill();
      currentState = validState(readControls());
      window.HomeSales.state.writeUrl(currentState, false);
      renderDashboard();
    }

    elements.milesMinSlider.addEventListener("input", handleDistanceSlider);
    elements.milesMaxSlider.addEventListener("input", handleDistanceSlider);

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

    window.addEventListener("homesales:select-city", function (event) {
      const city = event.detail && event.detail.city;
      if (!city) return;
      updateCityOptions(elements.university.value, city);
      if (elements.city.value !== city) {
        elements.university.value = "";
        updateCityOptions("", city);
      }
      currentState = validState(readControls());
      writeControls(currentState);
      window.HomeSales.state.writeUrl(currentState, false);
      renderDashboard();
    });
  }

  async function start() {
    window.HomeSales.theme.initialize(function () {
      if (sales.length) {
        renderQuestions();
        renderDashboard();
      }
    });

    try {
      await window.HomeSales.data.load();
      sales = window.HomeSales.data.getAllRows();
      window.HomeSales.q7.initialize(sales);
      window.HomeSales.insights.render(sales);
      window.HomeSales.comparison.initialize(sales);
      window.HomeSales.resultsTable.initialize();
      renderQuestions();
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
