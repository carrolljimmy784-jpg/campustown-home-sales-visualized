(function () {
  "use strict";

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function formatPercent(value) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }).format(value * 100) + "%";
  }

  function calculateCityMeansAndMedians() {
    const data = window.HomeSales.data;
    const allRows = data.getAllRows();
    const pricesByCity = new Map();

    allRows.forEach(function (row) {
      if (!Number.isFinite(row.salePrice)) return;
      const city = row.city || "Unknown city";
      const cityState = row.state ? city + ", " + row.state : city;
      if (!pricesByCity.has(cityState)) pricesByCity.set(cityState, []);
      pricesByCity.get(cityState).push(row.salePrice);
    });

    const cities = Array.from(pricesByCity.entries()).map(function (entry) {
      const meanPrice = data.mean(entry[1]);
      const medianPrice = data.median(entry[1]);
      return {
        cityState: entry[0],
        sales: entry[1].length,
        meanPrice: meanPrice,
        medianPrice: medianPrice,
        gap: (meanPrice - medianPrice) / medianPrice
      };
    }).sort(function (a, b) {
      return b.gap - a.gap || a.cityState.localeCompare(b.cityState);
    });

    return {
      cities: cities,
      winner: cities[0] || null
    };
  }

  function renderTable(cities) {
    const tableBody = document.getElementById("q2-city-table");
    tableBody.replaceChildren();
    cities.forEach(function (city) {
      const row = document.createElement("tr");
      if (city === cities[0]) row.className = "q2-winner-row";

      const cityCell = document.createElement("th");
      cityCell.scope = "row";
      cityCell.textContent = city.cityState;
      row.appendChild(cityCell);

      [formatCurrency(city.meanPrice), formatCurrency(city.medianPrice), formatPercent(city.gap)].forEach(function (text) {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.appendChild(cell);
      });
      tableBody.appendChild(row);
    });
  }

  async function render() {
    const summary = calculateCityMeansAndMedians();
    const answer = document.getElementById("q2-answer");
    const explanation = document.getElementById("q2-explanation");
    const chartStatus = document.getElementById("q2-chart-status");
    chartStatus.textContent = "";
    chartStatus.classList.remove("is-error");

    if (!summary.winner) {
      answer.textContent = "No cities have usable sale prices.";
      explanation.textContent = "";
      return;
    }

    const winner = summary.winner;
    answer.textContent = winner.cityState + " has the largest mean-minus-median gap: " +
      formatPercent(winner.gap) +
      " (" + formatCurrency(winner.meanPrice) + " mean vs " +
      formatCurrency(winner.medianPrice) + " median).";
    explanation.textContent = "Athens's upper-tail sales raise the mean. Athens has four sales above $5 million, including one at $81.51 million.";

    renderTable(summary.cities);

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q2 city chart cannot be displayed.");

    const styles = getComputedStyle(document.documentElement);
    const chartCities = summary.cities.slice().sort(function (a, b) {
      return a.gap - b.gap || a.cityState.localeCompare(b.cityState);
    });
    const trace = {
      type: "bar",
      orientation: "h",
      x: chartCities.map(function (city) { return city.gap * 100; }),
      y: chartCities.map(function (city) { return city.cityState; }),
      text: chartCities.map(function (city) { return formatPercent(city.gap); }),
      textposition: "outside",
      cliponaxis: false,
      marker: {
        color: chartCities.map(function (city) {
          return city === winner ? styles.getPropertyValue("--accent").trim() : styles.getPropertyValue("--muted").trim();
        })
      },
      hovertemplate: "%{y}<br>Mean-minus-median gap: %{text}<extra></extra>"
    };
    const layout = {
      autosize: true,
      height: Math.max(document.getElementById("q2-gap-chart").clientHeight || 600, chartCities.length * 32),
      margin: { l: 150, r: 90, t: 12, b: 55 },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: "Inter, system-ui, sans-serif", color: styles.getPropertyValue("--muted").trim(), size: 11 },
      xaxis: {
        title: "Gap as percent of median",
        ticksuffix: "%",
        range: [0, Math.max.apply(null, chartCities.map(function (city) { return city.gap * 100; })) * 1.18],
        rangemode: "tozero",
        gridcolor: styles.getPropertyValue("--chart-grid").trim(),
        zerolinecolor: styles.getPropertyValue("--chart-grid").trim()
      },
      yaxis: {
        automargin: true,
        categoryorder: "array",
        categoryarray: chartCities.map(function (city) { return city.cityState; })
      },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { color: styles.getPropertyValue("--text").trim() }
      }
    };

    await window.Plotly.react("q2-gap-chart", [trace], layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: true
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q2 = { render: render };
})();
