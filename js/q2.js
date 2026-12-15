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
      winners: cities.length ? cities.filter(function (city) {
        return city.gap === cities[0].gap;
      }) : []
    };
  }

  function renderTable(cities, winners) {
    const tableBody = document.getElementById("q2-city-table");
    const winningCities = new Set(winners.map(function (city) { return city.cityState; }));
    tableBody.replaceChildren();
    cities.forEach(function (city) {
      const row = document.createElement("tr");
      if (winningCities.has(city.cityState)) row.className = "q2-winner-row";

      const cityCell = document.createElement("th");
      cityCell.scope = "row";
      cityCell.textContent = city.cityState;
      row.appendChild(cityCell);

      [
        new Intl.NumberFormat("en-US").format(city.sales),
        formatCurrency(city.meanPrice),
        formatCurrency(city.medianPrice),
        formatPercent(city.gap)
      ].forEach(function (text) {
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

    if (!summary.winners.length) {
      answer.textContent = "No cities have usable sale prices.";
      explanation.textContent = "";
      return;
    }

    const winner = summary.winners[0];
    if (summary.winners.length === 1) {
      answer.textContent = winner.cityState + " has the largest mean-minus-median gap: ";
    } else {
      answer.textContent = "Tie for the largest mean-minus-median gap: " +
        summary.winners.map(function (city) { return city.cityState; }).join("; ") + " — ";
    }
    answer.textContent += formatPercent(winner.gap) +
      " (" + formatCurrency(winner.meanPrice) + " mean vs " +
      formatCurrency(winner.medianPrice) + " median).";

    const allRows = window.HomeSales.data.getAllRows();
    const winningCityRows = allRows.filter(function (row) {
      return row.city && row.state && summary.winners.some(function (city) {
        return city.cityState === row.city + ", " + row.state;
      }) && Number.isFinite(row.salePrice);
    });
    const upperTailRows = winningCityRows.filter(function (row) {
      return row.salePrice > 5000000;
    });
    const highestSale = Math.max.apply(null, winningCityRows.map(function (row) { return row.salePrice; }));
    explanation.textContent = "The largest gap reflects a long upper tail: " +
      new Intl.NumberFormat("en-US").format(upperTailRows.length) +
      " sales in " + summary.winners.map(function (city) { return city.cityState; }).join(", ") +
      " exceed $5 million, and the highest price is " + formatCurrency(highestSale) +
      ". Those unusually high prices pull the mean upward more than the median.";

    renderTable(summary.cities, summary.winners);

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q2 city chart cannot be displayed.");

    const styles = getComputedStyle(document.documentElement);
    const chart = document.getElementById("q2-gap-chart");
    const compact = chart.clientWidth < 480;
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
          return summary.winners.some(function (winningCity) {
            return winningCity.cityState === city.cityState;
          }) ? styles.getPropertyValue("--chart-highlight").trim() : styles.getPropertyValue("--chart-muted").trim();
        })
      },
      hovertemplate: "%{y}<br>Mean-minus-median gap: %{text}<extra></extra>"
    };
    const layout = {
      autosize: true,
      height: Math.max(chart.clientHeight || 600, chartCities.length * 32),
      margin: { l: compact ? 100 : 150, r: compact ? 70 : 95, t: 48, b: 65 },
      title: {
        text: "Mean-minus-median price gap by city",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: {
        title: "Gap as percent of median",
        ticksuffix: "%",
        tickformat: ".1f",
        range: [0, Math.max.apply(null, chartCities.map(function (city) { return city.gap * 100; })) * 1.18],
        rangemode: "tozero",
        gridcolor: styles.getPropertyValue("--chart-grid").trim(),
        zerolinecolor: styles.getPropertyValue("--chart-grid").trim()
      },
      yaxis: {
        title: "City",
        automargin: true,
        categoryorder: "array",
        categoryarray: chartCities.map(function (city) { return city.cityState; }),
        tickfont: { size: compact ? 10 : 12 }
      },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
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
