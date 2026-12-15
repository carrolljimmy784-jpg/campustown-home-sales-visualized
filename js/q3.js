(function () {
  "use strict";

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function rankCities(rows, data) {
    const pricesByCity = new Map();
    rows.forEach(function (row) {
      if (!Number.isFinite(row.salePrice)) return;
      const cityState = (row.city || "Unknown city") + (row.state ? ", " + row.state : "");
      if (!pricesByCity.has(cityState)) pricesByCity.set(cityState, []);
      pricesByCity.get(cityState).push(row.salePrice);
    });

    return Array.from(pricesByCity.entries()).map(function (entry) {
      return {
        cityState: entry[0],
        meanPrice: data.mean(entry[1])
      };
    }).sort(function (a, b) {
      return b.meanPrice - a.meanPrice || a.cityState.localeCompare(b.cityState);
    }).map(function (city, index) {
      return Object.assign(city, { rank: index + 1 });
    });
  }

  function appendTable(cities) {
    const body = document.getElementById("q3-city-table");
    body.replaceChildren();
    cities.forEach(function (city) {
      const row = document.createElement("tr");
      if (city.rankChange !== 0) row.className = "question-changed-row";
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = city.cityState;
      row.appendChild(heading);
      [
        formatCurrency(city.allMean),
        String(city.allRank),
        formatCurrency(city.validMean),
        String(city.validRank),
        (city.rankChange > 0 ? "+" : "") + city.rankChange
      ].forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  }

  async function render() {
    const chartStatus = document.getElementById("q3-chart-status");
    chartStatus.textContent = "";
    chartStatus.classList.remove("is-error");

    const data = window.HomeSales.data;
    const allRows = data.getAllRows();
    const allRanks = rankCities(allRows, data);
    const validRanks = rankCities(data.getValidPriceRows(allRows), data);
    const validByCity = new Map(validRanks.map(function (city) { return [city.cityState, city]; }));
    const cities = allRanks.map(function (city) {
      const valid = validByCity.get(city.cityState);
      return {
        cityState: city.cityState,
        allMean: city.meanPrice,
        allRank: city.rank,
        validMean: valid.meanPrice,
        validRank: valid.rank,
        rankChange: valid.rank - city.rank
      };
    });
    const changed = cities.filter(function (city) { return city.rankChange !== 0; });
    const answer = document.getElementById("q3-answer");
    if (!changed.length) {
      answer.textContent = "No cities change rank between the two price scopes.";
    } else {
      answer.textContent = changed.length + " of " + cities.length +
        " cities change rank. Positive shifts are drops in rank; negative shifts are rises: " +
        changed.map(function (city) {
          return city.cityState + " " + (city.rankChange > 0 ? "drops" : "rises") + " " +
            Math.abs(city.rankChange) + (Math.abs(city.rankChange) === 1 ? " place" : " places") +
            " (" + city.allRank + " to " + city.validRank + ")";
        }).join("; ") + ".";
    }

    appendTable(cities);

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q3 city-rank chart cannot be displayed.");
    const styles = getComputedStyle(document.documentElement);
    const changedColor = styles.getPropertyValue("--chart-highlight").trim();
    const sameColor = styles.getPropertyValue("--chart-muted").trim();
    const traces = cities.map(function (city) {
      return {
        type: "scatter",
        mode: "lines+markers",
        name: city.cityState,
        x: ["All rows", "Valid-price rows"],
        y: [city.allRank, city.validRank],
        line: { color: city.rankChange ? changedColor : sameColor, width: city.rankChange ? 3 : 1.5 },
        marker: { color: city.rankChange ? changedColor : sameColor, size: 7 },
        customdata: [[city.allMean, city.allRank], [city.validMean, city.validRank]],
        hovertemplate: city.cityState + "<br>Mean: $%{customdata[0]:,.0f}<br>Rank: %{y}<extra></extra>"
      };
    });
    await window.Plotly.react("q3-rank-chart", traces, {
      autosize: true,
      height: 560,
      margin: { l: 78, r: 25, t: 48, b: 65 },
      title: {
        text: "City mean-price ranks across price scopes",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: { type: "category", title: "Price scope", gridcolor: styles.getPropertyValue("--chart-grid").trim() },
      yaxis: {
        title: "Mean price rank (1 = highest)",
        autorange: "reversed",
        tickmode: "array",
        tickvals: cities.map(function (city) { return city.allRank; }),
        ticktext: cities.map(function (city) { return String(city.allRank); }),
        gridcolor: styles.getPropertyValue("--chart-grid").trim()
      },
      showlegend: false,
      hovermode: "closest",
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    }, { responsive: true, displaylogo: false });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q3 = { render: render };
})();
