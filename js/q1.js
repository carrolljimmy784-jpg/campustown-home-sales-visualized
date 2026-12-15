(function () {
  "use strict";

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function calculateCityMedians() {
    const data = window.HomeSales.data;
    const allRows = data.getAllRows();
    const validPriceRows = data.getValidPriceRows(allRows);
    const pricesByCity = new Map();

    validPriceRows.forEach(function (row) {
      const city = row.city || "Unknown city";
      const cityState = row.state ? city + ", " + row.state : city;
      if (!pricesByCity.has(cityState)) pricesByCity.set(cityState, []);
      pricesByCity.get(cityState).push(row.salePrice);
    });

    const cities = Array.from(pricesByCity.entries()).map(function (entry) {
      return {
        cityState: entry[0],
        validSales: entry[1].length,
        medianPrice: data.median(entry[1])
      };
    }).sort(function (a, b) {
      return a.medianPrice - b.medianPrice || a.cityState.localeCompare(b.cityState);
    });

    if (!cities.length) return { cities: cities, winners: [], validSales: validPriceRows.length };
    const highestMedian = cities[cities.length - 1].medianPrice;
    return {
      cities: cities,
      winners: cities.filter(function (city) { return city.medianPrice === highestMedian; }),
      validSales: validPriceRows.length
    };
  }

  async function render() {
    const summary = calculateCityMedians();
    const answer = document.getElementById("q1-answer");
    const chartStatus = document.getElementById("q1-chart-status");
    chartStatus.textContent = "";
    chartStatus.classList.remove("is-error");

    if (!summary.winners.length) {
      answer.textContent = "No sales fall within the valid-price range.";
      return;
    }

    if (summary.winners.length === 1) {
      const winner = summary.winners[0];
      answer.textContent = winner.cityState + " has the highest median sale price: " +
        formatCurrency(winner.medianPrice) + " (based on " +
        new Intl.NumberFormat("en-US").format(winner.validSales) + " valid-price sales).";
    } else {
      const winners = summary.winners.map(function (winner) {
        return winner.cityState + " (" + formatCurrency(winner.medianPrice) + "; " +
          new Intl.NumberFormat("en-US").format(winner.validSales) + " valid-price sales)";
      });
      answer.textContent = "Tie for the highest median sale price: " + winners.join("; ") + ".";
    }

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q1 city chart cannot be displayed.");

    const colors = getComputedStyle(document.documentElement);
    const accent = colors.getPropertyValue("--chart-highlight").trim();
    const otherColor = colors.getPropertyValue("--chart-muted").trim();
    const winningCities = new Set(summary.winners.map(function (winner) { return winner.cityState; }));
    const chart = document.getElementById("q1-city-chart");
    const compact = chart.clientWidth < 480;
    const highestMedian = summary.cities[summary.cities.length - 1].medianPrice;
    const trace = {
      type: "bar",
      orientation: "h",
      x: summary.cities.map(function (city) { return city.medianPrice; }),
      y: summary.cities.map(function (city) { return city.cityState; }),
      text: summary.cities.map(function (city) { return formatCurrency(city.medianPrice); }),
      textposition: "outside",
      cliponaxis: false,
      customdata: summary.cities.map(function (city) { return [formatCurrency(city.medianPrice), city.validSales]; }),
      marker: {
        color: summary.cities.map(function (city) {
          return winningCities.has(city.cityState) ? accent : otherColor;
        })
      },
      hovertemplate: "%{y}<br>Median sale price: %{customdata[0]}<br>Valid-price sales: %{customdata[1]:,}<extra></extra>"
    };
    const layout = {
      autosize: true,
      height: Math.max(chart.clientHeight || 600, summary.cities.length * 32),
      margin: { l: compact ? 100 : 155, r: compact ? 75 : 135, t: 48, b: 65 },
      title: {
        text: "Median valid sale price by city",
        x: 0.03,
        xanchor: "left",
        font: { family: colors.getPropertyValue("--font-display").trim(), size: 15, color: colors.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: colors.getPropertyValue("--surface").trim(),
      plot_bgcolor: colors.getPropertyValue("--surface").trim(),
      font: { family: colors.getPropertyValue("--font-body").trim(), color: colors.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: {
        title: "Median sale price",
        range: [0, highestMedian * 1.15],
        tickprefix: "$",
        tickformat: ",.0f",
        rangemode: "tozero",
        gridcolor: colors.getPropertyValue("--chart-grid").trim(),
        zerolinecolor: colors.getPropertyValue("--chart-grid").trim()
      },
      yaxis: {
        title: "City",
        automargin: true,
        categoryorder: "array",
        categoryarray: summary.cities.map(function (city) { return city.cityState; }),
        tickfont: { size: compact ? 10 : 12 },
        gridcolor: colors.getPropertyValue("--chart-grid").trim(),
        zerolinecolor: colors.getPropertyValue("--chart-grid").trim()
      },
      hoverlabel: {
        bgcolor: colors.getPropertyValue("--surface").trim(),
        bordercolor: colors.getPropertyValue("--chart-grid").trim(),
        font: { family: colors.getPropertyValue("--font-body").trim(), color: colors.getPropertyValue("--text").trim() }
      }
    };

    await window.Plotly.react("q1-city-chart", [trace], layout, {
      responsive: true,
      displaylogo: false,
      displayModeBar: true
    });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q1 = { render: render };
})();
