(function () {
  "use strict";

  const MIN_VALID_PRICE = 10000;
  const MAX_VALID_PRICE = 5000000;
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  let allRows = [];

  function numberFormat(value, maximumFractionDigits) {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: maximumFractionDigits === undefined ? 0 : maximumFractionDigits
    }).format(value);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function formatDays(value) {
    return numberFormat(value, 1);
  }

  function cityName(row) {
    const city = row.city || "Unknown city";
    return row.state ? city + ", " + row.state : city;
  }

  function cityNames(rows) {
    return Array.from(new Set(rows.map(cityName))).sort(function (a, b) {
      return a.localeCompare(b);
    });
  }

  function addOptions(select, values) {
    select.replaceChildren();
    values.forEach(function (value) {
      select.add(new Option(value.label || value, value.value || value));
    });
  }

  function bindInput(id, eventName, render) {
    document.getElementById(id).addEventListener(eventName, function () {
      writeQuestionSettings(eventName === "input");
      render().then(window.HomeSales.responsiveTables.update).catch(function (error) {
        const status = document.getElementById(id.slice(0, 3) + "-chart-status");
        console.error("Could not update " + id + ".", error);
        status.textContent = error.message;
        status.classList.add("is-error");
      });
    });
  }

  function writeQuestionSettings(replace) {
    const params = new URLSearchParams(window.location.search);
    const controls = {
      q7beds: document.getElementById("q7-bedrooms").value,
      q8min: document.getElementById("q8-price-min").value,
      q8max: document.getElementById("q8-price-max").value,
      q9city: document.getElementById("q9-city").value,
      q9year: document.getElementById("q9-year").value,
      q10campus: document.getElementById("q10-campus").value,
      q10budget: document.getElementById("q10-budget").value,
      q10beds: document.getElementById("q10-bedrooms").value
    };
    Object.keys(controls).forEach(function (key) {
      params.delete(key);
      if (controls[key] !== "") params.set(key, controls[key]);
    });
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history[replace ? "replaceState" : "pushState"]({}, "", url);
  }

  function restoreQuestionSettings() {
    const params = new URLSearchParams(window.location.search);
    const q7Raw = params.get("q7beds");
    const q7Bedrooms = Number(q7Raw);
    if (q7Raw !== null && Number.isInteger(q7Bedrooms) && q7Bedrooms >= 0) {
      document.getElementById("q7-bedrooms").value = String(q7Bedrooms);
    }

    [
      ["q8min", "q8-price-min"],
      ["q8max", "q8-price-max"],
      ["q10budget", "q10-budget"]
    ].forEach(function (setting) {
      const value = params.get(setting[0]);
      if (value !== null && value.trim() !== "" && Number.isFinite(Number(value))) {
        document.getElementById(setting[1]).value = value;
      }
    });

    const q9City = params.get("q9city");
    const q9Year = params.get("q9year");
    const q10Campus = params.get("q10campus");
    if (q9City && Array.from(document.getElementById("q9-city").options).some(function (option) {
      return option.value === q9City;
    })) document.getElementById("q9-city").value = q9City;
    if (q9Year && Array.from(document.getElementById("q9-year").options).some(function (option) {
      return option.value === q9Year;
    })) document.getElementById("q9-year").value = q9Year;
    if (q10Campus && Array.from(document.getElementById("q10-campus").options).some(function (option) {
      return option.value === q10Campus;
    })) document.getElementById("q10-campus").value = q10Campus;

    const q10Raw = params.get("q10beds");
    const q10Bedrooms = Number(q10Raw);
    if (q10Raw !== null && Number.isInteger(q10Bedrooms) && q10Bedrooms >= 0) {
      document.getElementById("q10-bedrooms").value = String(q10Bedrooms);
    }
  }

  function appendTable(bodyId, rows, cells, highlight) {
    const body = document.getElementById(bodyId);
    body.replaceChildren();
    rows.forEach(function (item) {
      const row = document.createElement("tr");
      if (highlight && highlight(item)) row.className = "question-highlight-row";
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = item.name;
      row.appendChild(heading);
      cells(item).forEach(function (text) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  }

  function startChart(chartId) {
    const status = document.getElementById(chartId.replace(/-(price|dom|month|distance)-chart$/, "-chart-status"));
    status.textContent = "";
    status.classList.remove("is-error");
    if (!window.Plotly) {
      throw new Error("Plotly did not load, so this question's chart cannot be displayed.");
    }
    return {
      element: document.getElementById(chartId),
      styles: getComputedStyle(document.documentElement)
    };
  }

  function chartLayout(chart, title, xaxis, height) {
    const styles = chart.styles;
    const compact = chart.element.clientWidth < 480;
    return {
      autosize: true,
      height: height,
      margin: {
        l: compact ? 105 : Math.min(190, Math.max(125, chart.element.clientWidth * 0.34)),
        r: compact ? 75 : 100,
        t: 48,
        b: 65
      },
      title: {
        text: title + " by city",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: Object.assign({
        title: title,
        rangemode: "tozero",
        gridcolor: styles.getPropertyValue("--chart-grid").trim(),
        zerolinecolor: styles.getPropertyValue("--chart-grid").trim()
      }, xaxis),
      yaxis: {
        title: "City",
        automargin: true,
        categoryorder: "array",
        categoryarray: [],
        tickfont: { size: compact ? 10 : 12 },
        gridcolor: styles.getPropertyValue("--chart-grid").trim(),
        zerolinecolor: styles.getPropertyValue("--chart-grid").trim()
      },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    };
  }

  function renderCityChart(chartId, cities, metricKey, formatMetric, metricTitle, countTitle, winnerKey, axisOptions) {
    const chart = startChart(chartId);
    const visibleCities = cities.filter(function (city) {
      return city[metricKey] !== null;
    }).sort(function (a, b) {
      return a[metricKey] - b[metricKey] || a.name.localeCompare(b.name);
    });
    const colors = chart.styles;
    const winnerNames = new Set(cities.filter(function (city) {
      return city[winnerKey];
    }).map(function (city) { return city.name; }));
    const trace = {
      type: "bar",
      orientation: "h",
      x: visibleCities.map(function (city) { return city[metricKey]; }),
      y: visibleCities.map(function (city) { return city.name; }),
      text: visibleCities.map(function (city) { return formatMetric(city[metricKey]); }),
      textposition: "outside",
      cliponaxis: false,
      customdata: visibleCities.map(function (city) {
        return [city.sales, formatMetric(city[metricKey])];
      }),
      marker: {
        color: visibleCities.map(function (city) {
          return winnerNames.has(city.name) ?
            colors.getPropertyValue("--chart-highlight").trim() :
            colors.getPropertyValue("--chart-muted").trim();
        })
      },
      hovertemplate: "%{y}<br>" + metricTitle + ": %{customdata[1]}<br>" +
        countTitle + ": %{customdata[0]:,}<extra></extra>"
    };
    const layout = chartLayout(
      chart,
      metricTitle,
      axisOptions,
      Math.max(chart.element.clientHeight || 500, Math.max(visibleCities.length, 1) * 32)
    );
    layout.yaxis.categoryarray = visibleCities.map(function (city) { return city.name; });
    if (!visibleCities.length) {
      layout.annotations = [{
        text: "No cities have sales matching these settings.",
        showarrow: false,
        x: 0.5,
        y: 0.5,
        xref: "paper",
        yref: "paper",
        font: { family: colors.getPropertyValue("--font-body").trim(), color: colors.getPropertyValue("--muted").trim() }
      }];
    }
    return window.Plotly.react(chartId, [trace], layout, { responsive: true, displaylogo: false });
  }

  function exactBedroomCount() {
    const raw = document.getElementById("q7-bedrooms").value.trim();
    if (!raw) return null;
    const value = Number(raw);
    return Number.isInteger(value) && value >= 0 ? value : null;
  }

  async function renderQ7() {
    const data = window.HomeSales.data;
    const bedrooms = exactBedroomCount();
    const cities = cityNames(allRows).map(function (name) {
      return { name: name, prices: [] };
    });
    const byName = new Map(cities.map(function (city) { return [city.name, city]; }));
    if (bedrooms !== null) {
      data.getValidPriceRows(allRows).forEach(function (row) {
        if (row.bedrooms === bedrooms) byName.get(cityName(row)).prices.push(row.salePrice);
      });
    }
    cities.forEach(function (city) {
      city.sales = city.prices.length;
      city.medianPrice = data.median(city.prices);
    });
    const available = cities.filter(function (city) { return city.medianPrice !== null; });
    const lowest = available.length ? Math.min.apply(null, available.map(function (city) {
      return city.medianPrice;
    })) : null;
    cities.forEach(function (city) {
      city.lowest = city.medianPrice !== null && city.medianPrice === lowest;
    });

    const answer = document.getElementById("q7-answer");
    if (bedrooms === null) {
      answer.textContent = "Enter a whole number of bedrooms to compare cities.";
    } else if (available.length) {
      const winners = available.filter(function (city) { return city.lowest; });
      answer.textContent = (winners.length > 1 ? "Tie for the lowest median sale price: " : "Lowest median sale price: ") +
        winners.map(function (city) { return city.name; }).join("; ") + " at " +
        formatCurrency(lowest) + " for exactly " + bedrooms + " bedrooms.";
    } else {
      answer.textContent = "No valid-price sales have exactly " + bedrooms + " bedrooms.";
    }
    appendTable("q7-city-table", cities, function (city) {
      return [numberFormat(city.sales), city.medianPrice === null ? "—" : formatCurrency(city.medianPrice)];
    }, function (city) { return city.lowest; });
    return renderCityChart(
      "q7-price-chart", cities, "medianPrice", formatCurrency, "Median sale price",
      "Valid-price sales", "lowest", { tickprefix: "$", tickformat: ",.0f" }
    );
  }

  function inputAmount(id, fallback) {
    const raw = document.getElementById(id).value.trim();
    if (!raw) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  }

  async function renderQ8() {
    const data = window.HomeSales.data;
    const requestedMin = inputAmount("q8-price-min", MIN_VALID_PRICE);
    const requestedMax = inputAmount("q8-price-max", MAX_VALID_PRICE);
    const cities = cityNames(allRows).map(function (name) {
      return { name: name, days: [] };
    });
    const byName = new Map(cities.map(function (city) { return [city.name, city]; }));
    const validRange = requestedMin !== null && requestedMax !== null;
    if (validRange && requestedMin <= requestedMax) {
      data.getValidPriceRows(allRows).forEach(function (row) {
        if (row.salePrice < requestedMin || row.salePrice > requestedMax) return;
        const days = data.calculateDaysOnMarket(row);
        if (days !== null) byName.get(cityName(row)).days.push(days);
      });
    }
    cities.forEach(function (city) {
      city.sales = city.days.length;
      city.medianDays = data.median(city.days);
    });
    const available = cities.filter(function (city) { return city.medianDays !== null; });
    const shortest = available.length ? Math.min.apply(null, available.map(function (city) {
      return city.medianDays;
    })) : null;
    cities.forEach(function (city) {
      city.shortest = city.medianDays !== null && city.medianDays === shortest;
    });

    const answer = document.getElementById("q8-answer");
    if (!validRange) {
      answer.textContent = "Enter valid numeric price bounds to compare cities.";
    } else if (requestedMin > requestedMax) {
      answer.textContent = "The minimum price must not exceed the maximum price.";
    } else if (available.length) {
      const winners = available.filter(function (city) { return city.shortest; });
      answer.textContent = (winners.length > 1 ? "Tie for the shortest median days on market: " : "Shortest median days on market: ") +
        winners.map(function (city) { return city.name; }).join("; ") + " at " +
        formatDays(shortest) + " days.";
    } else {
      answer.textContent = "No sales with both dates fall within this valid-price range.";
    }
    appendTable("q8-city-table", cities, function (city) {
      return [numberFormat(city.sales), city.medianDays === null ? "—" : formatDays(city.medianDays)];
    }, function (city) { return city.shortest; });
    return renderCityChart(
      "q8-dom-chart", cities, "medianDays", formatDays, "Median days on market",
      "Sales used", "shortest", { ticksuffix: " days", tickformat: ".1f" }
    );
  }

  async function renderQ9() {
    const data = window.HomeSales.data;
    const selectedCity = document.getElementById("q9-city").value;
    const selectedYear = Number(document.getElementById("q9-year").value);
    const counts = MONTHS.map(function () { return 0; });
    allRows.forEach(function (row) {
      if (cityName(row) !== selectedCity || data.getYear(row) !== selectedYear) return;
      const month = data.getMonth(row);
      if (month !== null && month >= 1 && month <= 12) counts[month - 1] += 1;
    });
    const total = counts.reduce(function (sum, count) { return sum + count; }, 0);
    const peak = total ? Math.max.apply(null, counts) : null;
    const peakMonths = peak === null ? [] : MONTHS.filter(function (_, index) {
      return counts[index] === peak;
    });

    document.getElementById("q9-answer").textContent = total ?
      (peakMonths.length > 1 ? "Most sales were recorded in a tie across " : "Most sales were recorded in ") +
        peakMonths.join("; ") + " (" + numberFormat(peak) + " sales) for " + selectedCity + " in " + selectedYear + "." :
      "No sales with a sale date were recorded for " + selectedCity + " in " + selectedYear + ".";
    appendTable("q9-month-table", MONTHS.map(function (name, index) {
      return { name: name, sales: counts[index] };
    }), function (month) {
      return [numberFormat(month.sales)];
    }, function (month) { return total > 0 && month.sales === peak; });

    const chart = startChart("q9-month-chart");
    const styles = chart.styles;
    const trace = {
      type: "bar",
      x: MONTHS,
      y: counts,
      marker: {
        color: counts.map(function (count) {
          return total > 0 && count === peak ?
            styles.getPropertyValue("--chart-highlight").trim() :
            styles.getPropertyValue("--chart-muted").trim();
        })
      },
      hovertemplate: "%{x}<br>Sales: %{y:,}<extra></extra>"
    };
    const layout = {
      autosize: true,
      height: chart.element.clientHeight || 360,
      margin: { l: 65, r: 25, t: 48, b: 75 },
      title: {
        text: "Monthly sales for " + selectedCity + " (" + selectedYear + ")",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: { title: "Sale month", gridcolor: styles.getPropertyValue("--chart-grid").trim(), tickangle: -25 },
      yaxis: { title: "Sales", rangemode: "tozero", nticks: 6, tickformat: ",d", gridcolor: styles.getPropertyValue("--chart-grid").trim() },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    };
    return window.Plotly.react("q9-month-chart", [trace], layout, { responsive: true, displaylogo: false });
  }

  async function renderQ10() {
    const data = window.HomeSales.data;
    const campus = document.getElementById("q10-campus").value;
    const budget = inputAmount("q10-budget", MAX_VALID_PRICE);
    const bedroomInput = document.getElementById("q10-bedrooms").value.trim();
    const bedrooms = Number(bedroomInput);
    const validBedrooms = bedroomInput !== "" && Number.isInteger(bedrooms) && bedrooms >= 0;
    const matches = [];
    if (budget !== null && validBedrooms) {
      data.getValidPriceRows(allRows).forEach(function (row) {
        if (row.university === campus && row.salePrice <= budget &&
            Number.isFinite(row.bedrooms) && row.bedrooms >= bedrooms) {
          matches.push(row);
        }
      });
    }
    const medianDistance = data.median(matches.map(function (row) { return row.milesToCampus; }));
    const answer = document.getElementById("q10-answer");
    if (budget === null) {
      answer.textContent = "Enter a valid maximum budget.";
    } else if (!validBedrooms) {
      answer.textContent = "Enter a whole-number minimum bedroom count.";
    } else if (!matches.length) {
      answer.textContent = "No valid-price sales meet these campus, budget, and bedroom conditions.";
    } else if (medianDistance === null) {
      answer.textContent = numberFormat(matches.length) +
        " sales meet these conditions, but none have a usable campus distance.";
    } else {
      answer.textContent = "Median distance to " + campus + ": " + formatDays(medianDistance) +
        " miles, based on " + numberFormat(matches.length) + " sales.";
    }

    const chart = startChart("q10-distance-chart");
    const styles = chart.styles;
    const chartWidth = chart.element.clientWidth;
    const compact = chartWidth < 480;
    const displayCampus = window.HomeSales.charts.campusChartLabel(campus, chartWidth);
    const trace = {
      type: "bar",
      orientation: "h",
      x: medianDistance === null ? [] : [medianDistance],
      y: medianDistance === null ? [] : [displayCampus],
      text: medianDistance === null ? [] : [formatDays(medianDistance) + " mi"],
      textposition: "outside",
      cliponaxis: false,
      customdata: medianDistance === null ? [] : [[campus, matches.length]],
      marker: { color: styles.getPropertyValue("--chart-highlight").trim() },
      hovertemplate: "%{customdata[0]}<br>Median distance: %{text}<br>Sales: %{customdata[1]:,}<extra></extra>"
    };
    const layout = {
      autosize: true,
      height: chart.element.clientHeight || 220,
      margin: {
        l: compact ? 110 : Math.min(230, Math.max(140, chartWidth * 0.34)),
        r: compact ? 60 : 85,
        t: 48,
        b: 65
      },
      title: {
        text: "Median campus distance at the selected budget",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: {
        title: "Median straight-line distance to campus (miles)",
        rangemode: "tozero",
        gridcolor: styles.getPropertyValue("--chart-grid").trim()
      },
      yaxis: {
        title: "Campus area",
        automargin: true,
        tickfont: { size: compact ? 10 : 12 },
        gridcolor: styles.getPropertyValue("--chart-grid").trim()
      },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    };
    if (medianDistance === null) {
      layout.annotations = [{
        text: matches.length ? "No campus distances available." : "No matching sales to chart.",
        showarrow: false,
        x: 0.5,
        y: 0.5,
        xref: "paper",
        yref: "paper",
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim() }
      }];
    }
    return window.Plotly.react("q10-distance-chart", [trace], layout, { responsive: true, displaylogo: false });
  }

  function initialize(rows) {
    allRows = rows.slice();
    const data = window.HomeSales.data;
    const citiesWithDates = new Set();
    const years = new Set();
    const campuses = new Set();
    allRows.forEach(function (row) {
      const year = data.getYear(row);
      if (year !== null) {
        citiesWithDates.add(cityName(row));
        years.add(year);
      }
      if (row.university) campuses.add(row.university);
    });
    const q9Cities = Array.from(citiesWithDates).sort(function (a, b) { return a.localeCompare(b); });
    const q9Years = Array.from(years).sort(function (a, b) { return a - b; });
    addOptions(document.getElementById("q9-city"), q9Cities);
    addOptions(document.getElementById("q9-year"), q9Years.map(function (year) { return String(year); }));
    addOptions(document.getElementById("q10-campus"), Array.from(campuses).sort(function (a, b) {
      return a.localeCompare(b);
    }));
    if (q9Cities.length) document.getElementById("q9-city").value = q9Cities[0];
    if (campuses.size) document.getElementById("q10-campus").value = Array.from(campuses).sort(function (a, b) {
      return a.localeCompare(b);
    })[0];
    const preferredYear = q9Years.includes(2025) ? 2025 : q9Years[q9Years.length - 1];
    if (preferredYear !== undefined) document.getElementById("q9-year").value = String(preferredYear);
    restoreQuestionSettings();
    window.addEventListener("popstate", function () {
      restoreQuestionSettings();
      Promise.all([renderQ7(), renderQ8(), renderQ9(), renderQ10()])
        .then(window.HomeSales.responsiveTables.update)
        .catch(function (error) {
          console.error("Could not restore a graded-question setting.", error);
        });
    });

    ["input"].forEach(function (eventName) {
      bindInput("q7-bedrooms", eventName, renderQ7);
      bindInput("q8-price-min", eventName, renderQ8);
      bindInput("q8-price-max", eventName, renderQ8);
      bindInput("q10-budget", eventName, renderQ10);
      bindInput("q10-bedrooms", eventName, renderQ10);
    });
    ["q9-city", "q9-year", "q10-campus"].forEach(function (id) {
      bindInput(id, "change", id.indexOf("q9-") === 0 ? renderQ9 : renderQ10);
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q7 = { initialize: initialize, render: renderQ7 };
  window.HomeSales.q8 = { render: renderQ8 };
  window.HomeSales.q9 = { render: renderQ9 };
  window.HomeSales.q10 = { render: renderQ10 };
})();
