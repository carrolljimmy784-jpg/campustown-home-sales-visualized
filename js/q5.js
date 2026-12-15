(function () {
  "use strict";

  function formatDays(value) {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
      maximumFractionDigits: 1
    }).format(value);
  }

  function appendTable(campuses) {
    const body = document.getElementById("q5-campus-table");
    body.replaceChildren();
    campuses.forEach(function (campus) {
      const row = document.createElement("tr");
      if (campus.slowest || campus.fastest) row.className = "question-highlight-row";
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = campus.name;
      row.appendChild(heading);
      [
        new Intl.NumberFormat("en-US").format(campus.sales),
        campus.medianDays === null ? "—" : formatDays(campus.medianDays)
      ].forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  }

  async function render() {
    const chartStatus = document.getElementById("q5-chart-status");
    chartStatus.textContent = "";
    chartStatus.classList.remove("is-error");

    const data = window.HomeSales.data;
    const allRows = data.getAllRows();
    const grouped = new Map();
    allRows.forEach(function (row) {
      if (!row.university) return;
      const days = data.calculateDaysOnMarket(row);
      if (days === null) return;
      if (!grouped.has(row.university)) grouped.set(row.university, []);
      grouped.get(row.university).push(days);
    });

    const campuses = Array.from(grouped.entries()).map(function (entry) {
      return {
        name: entry[0],
        sales: entry[1].length,
        days: entry[1],
        medianDays: data.median(entry[1])
      };
    }).sort(function (a, b) {
      return b.medianDays - a.medianDays || a.name.localeCompare(b.name);
    });
    const slowestValue = campuses.length ? campuses[0].medianDays : null;
    const fastestValue = campuses.length ? campuses[campuses.length - 1].medianDays : null;
    const slowest = campuses.filter(function (campus) { return campus.medianDays === slowestValue; });
    const fastest = campuses.filter(function (campus) { return campus.medianDays === fastestValue; });
    campuses.forEach(function (campus) {
      campus.slowest = campus.medianDays === slowestValue;
      campus.fastest = campus.medianDays === fastestValue;
    });

    const answer = document.getElementById("q5-answer");
    if (!campuses.length) {
      answer.textContent = "No campus areas have sales with both listing and contract dates.";
    } else {
      answer.textContent = "Slowest: " + slowest.map(function (campus) { return campus.name; }).join("; ") +
        " at " + formatDays(slowestValue) + " days. Fastest: " +
        fastest.map(function (campus) { return campus.name; }).join("; ") +
        " at " + formatDays(fastestValue) + " days.";
    }
    appendTable(campuses);

    if (!window.Plotly) throw new Error("Plotly did not load, so the Q5 campus-area chart cannot be displayed.");
    const styles = getComputedStyle(document.documentElement);
    const chartCampuses = campuses.slice().reverse();
    const chart = document.getElementById("q5-dom-chart");
    const chartWidth = chart.clientWidth;
    const traces = chartCampuses.map(function (campus) {
      const color = campus.slowest ? styles.getPropertyValue("--chart-highlight").trim() :
        (campus.fastest ? styles.getPropertyValue("--chart-warning").trim() :
          styles.getPropertyValue("--chart-muted").trim());
      const label = window.HomeSales.charts.campusChartLabel(campus.name, chartWidth);
      return {
        type: "box",
        orientation: "h",
        name: label,
        x: campus.days,
        y: campus.days.map(function () { return label; }),
        boxpoints: "outliers",
        marker: { color: color, opacity: 0.65 },
        line: { color: color },
        fillcolor: color,
        opacity: 0.7,
        hovertemplate: campus.name + "<br>Median: %{median:.1f} days<br>Middle 50%: %{q1:.1f}–%{q3:.1f} days<br>Sales: %{n:,}<extra></extra>"
      };
    });
    await window.Plotly.react("q5-dom-chart", traces, {
      autosize: true,
      height: 500,
      margin: {
        l: chartWidth < 480 ? 110 : Math.min(270, Math.max(150, chartWidth * 0.42)),
        r: 30,
        t: 48,
        b: 65
      },
      title: {
        text: "Days-on-market distribution by campus area",
        x: 0.03,
        xanchor: "left",
        font: { family: styles.getPropertyValue("--font-display").trim(), size: 15, color: styles.getPropertyValue("--text").trim() }
      },
      paper_bgcolor: styles.getPropertyValue("--surface").trim(),
      plot_bgcolor: styles.getPropertyValue("--surface").trim(),
      font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--muted").trim(), size: 12 },
      xaxis: { title: "Days on market", rangemode: "tozero", gridcolor: styles.getPropertyValue("--chart-grid").trim() },
      yaxis: {
        title: "Campus area",
        automargin: true,
        categoryorder: "array",
        categoryarray: chartCampuses.map(function (campus) {
          return window.HomeSales.charts.campusChartLabel(campus.name, chartWidth);
        }),
        tickfont: { size: chartWidth < 480 ? 10 : 12 }
      },
      showlegend: false,
      hoverlabel: {
        bgcolor: styles.getPropertyValue("--surface").trim(),
        bordercolor: styles.getPropertyValue("--chart-grid").trim(),
        font: { family: styles.getPropertyValue("--font-body").trim(), color: styles.getPropertyValue("--text").trim() }
      }
    }, { responsive: true, displaylogo: false });
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.q5 = { render: render };
})();
