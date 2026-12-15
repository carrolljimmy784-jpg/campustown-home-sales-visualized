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

  function appendTable(campuses) {
    const body = document.getElementById("q4-campus-table");
    body.replaceChildren();
    campuses.forEach(function (campus) {
      const row = document.createElement("tr");
      if (campus.change < 0) row.className = "question-decrease-row";
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = campus.name;
      row.appendChild(heading);
      [
        new Intl.NumberFormat("en-US").format(campus.sales2024),
        campus.median2024 === null ? "—" : formatCurrency(campus.median2024),
        new Intl.NumberFormat("en-US").format(campus.sales2025),
        campus.median2025 === null ? "—" : formatCurrency(campus.median2025),
        campus.change === null ? "—" : formatPercent(campus.change)
      ].forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  }

  async function render() {
    const chartStatus = document.getElementById("q4-chart-status");
    chartStatus.textContent = "";
    chartStatus.classList.remove("is-error");

    const data = window.HomeSales.data;
    const allRows = data.getAllRows();
    const universities = Array.from(new Set(allRows.map(function (row) { return row.university; }).filter(Boolean))).sort();
    const grouped = new Map();
    data.getValidPriceRows(allRows).forEach(function (row) {
      const year = data.getYear(row);
      if (year !== 2024 && year !== 2025) return;
      if (!grouped.has(row.university)) grouped.set(row.university, { 2024: [], 2025: [] });
      grouped.get(row.university)[year].push(row.salePrice);
    });

    const campuses = universities.map(function (name) {
      const group = grouped.get(name) || { 2024: [], 2025: [] };
      const median2024 = data.median(group[2024]);
      const median2025 = data.median(group[2025]);
      return {
        name: name,
        sales2024: group[2024].length,
        sales2025: group[2025].length,
        median2024: median2024,
        median2025: median2025,
        change: median2024 !== null && median2025 !== null
          ? (median2025 - median2024) / median2024
          : null
      };
    }).sort(function (a, b) {
      if (a.change === null && b.change === null) return a.name.localeCompare(b.name);
      if (a.change === null) return 1;
      if (b.change === null) return -1;
      return b.change - a.change || a.name.localeCompare(b.name);
    });
    const comparable = campuses.filter(function (campus) { return campus.change !== null; });
    const largestChange = comparable.length ? comparable[0].change : null;
    const largestIncrease = largestChange !== null && largestChange > 0
      ? comparable.filter(function (campus) { return campus.change === largestChange; })
      : [];
    const decreases = comparable.filter(function (campus) { return campus.change < 0; });
    const answer = document.getElementById("q4-answer");
    if (!comparable.length) {
      answer.textContent = "No campus areas have valid-price medians for both years.";
    } else {
      answer.textContent = (largestIncrease.length
        ? "Largest increase: " + largestIncrease.map(function (campus) { return campus.name; }).join("; ") +
          " (" + formatPercent(largestChange) + "). "
        : "No campus areas increased. ") +
        "Decreases: " + (decreases.length ? decreases.map(function (campus) {
          return campus.name + " (" + formatPercent(campus.change) + ")";
        }).join("; ") : "none") + ".";
    }
    appendTable(campuses);

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q4 campus-area chart cannot be displayed.");
    const styles = getComputedStyle(document.documentElement);
    const chartCampuses = comparable.slice().reverse();
    const chart = document.getElementById("q4-change-chart");
    const chartWidth = chart.clientWidth;
    const campusLabels = chartCampuses.map(function (campus) {
      return window.HomeSales.charts.campusChartLabel(campus.name, chartWidth);
    });
    await window.Plotly.react("q4-change-chart", [{
      type: "bar",
      orientation: "h",
      x: chartCampuses.map(function (campus) { return campus.change * 100; }),
      y: campusLabels,
      text: chartCampuses.map(function (campus) { return formatPercent(campus.change); }),
      textposition: "outside",
      cliponaxis: false,
      customdata: chartCampuses.map(function (campus) { return campus.name; }),
      marker: {
        color: chartCampuses.map(function (campus) {
          if (campus.change < 0) return styles.getPropertyValue("--chart-warning").trim();
          if (largestChange > 0 && campus.change === largestChange) return styles.getPropertyValue("--chart-highlight").trim();
          return styles.getPropertyValue("--chart-muted").trim();
        })
      },
      hovertemplate: "%{customdata}<br>Median-price change: %{text}<extra></extra>"
    }], {
      autosize: true,
      height: 500,
      margin: {
        l: chartWidth < 480 ? 110 : Math.min(270, Math.max(150, chartWidth * 0.42)),
        r: chartWidth < 480 ? 70 : 100,
        t: 48,
        b: 65
      },
      title: {
        text: "Median sale-price change, 2024 to 2025",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: { title: "Change in median sale price", ticksuffix: "%", tickformat: ".1f", zeroline: true, gridcolor: styles.getPropertyValue("--chart-grid").trim() },
      yaxis: {
        title: "Campus area",
        automargin: true,
        categoryorder: "array",
        categoryarray: campusLabels,
        tickfont: { size: chartWidth < 480 ? 10 : 12 }
      },
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    }, { responsive: true, displaylogo: false });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q4 = { render: render };
})();
