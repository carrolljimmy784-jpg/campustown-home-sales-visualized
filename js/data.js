(function () {
  "use strict";

  const csvPath = "data/college_town_home_sales.csv";
  const MIN_VALID_PRICE = 10000;
  const MAX_VALID_PRICE = 5000000;
  const MILLISECONDS_PER_DAY = 86400000;
  let loadPromise;
  let allRows = [];
  let filteredRows = [];

  function numberOrNull(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function textOrNull(value) {
    return value === null || value === undefined || String(value).trim() === "" ? null : String(value);
  }

  function flagOrNull(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    return String(value) === "1";
  }

  function normalizeRow(row) {
    return Object.assign({}, row, {
      listingId: textOrNull(row.listing_id),
      address: textOrNull(row.address_street),
      city: textOrNull(row.city),
      state: textOrNull(row.state),
      zipcode: textOrNull(row.zipcode),
      county: textOrNull(row.county),
      countyFips: textOrNull(row.county_fips),
      parcelNumber: textOrNull(row.parcel_number),
      latitude: numberOrNull(row.latitude),
      longitude: numberOrNull(row.longitude),
      university: textOrNull(row.university),
      milesToCampus: numberOrNull(row.miles_to_campus),
      listDate: textOrNull(row.list_date),
      contractDate: textOrNull(row.contract_date),
      saleDate: textOrNull(row.sale_date),
      salePrice: numberOrNull(row.sale_price),
      bedrooms: numberOrNull(row.beds),
      bathrooms: numberOrNull(row.baths),
      livingArea: numberOrNull(row.living_area_sqft),
      yearBuilt: numberOrNull(row.year_built),
      taxAnnualAmount: numberOrNull(row.tax_annual_amount),
      garage: flagOrNull(row.has_garage),
      basement: flagOrNull(row.has_basement),
      fireplace: flagOrNull(row.has_fireplace)
    });
  }

  function getAllRows() {
    return allRows.slice();
  }

  function getFilteredRows() {
    return filteredRows.slice();
  }

  function sourceRowsOrFiltered(rows) {
    if (rows === undefined) return filteredRows;
    if (!Array.isArray(rows)) throw new TypeError("Sales data must be an array of rows.");
    return rows;
  }

  function setFilteredRows(rows) {
    if (!Array.isArray(rows)) throw new TypeError("Filtered data must be an array of sales.");
    filteredRows = rows.slice();
    return getFilteredRows();
  }

  function getValidPriceRows(rows) {
    const sourceRows = sourceRowsOrFiltered(rows);
    return sourceRows.filter(function (row) {
      return Number.isFinite(row.salePrice) && row.salePrice >= MIN_VALID_PRICE && row.salePrice <= MAX_VALID_PRICE;
    });
  }

  function finiteNumbers(values) {
    return values.filter(Number.isFinite);
  }

  function median(values) {
    const sorted = finiteNumbers(values).sort(function (a, b) { return a - b; });
    if (!sorted.length) return null;
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  function mean(values) {
    const numbers = finiteNumbers(values);
    if (!numbers.length) return null;
    return numbers.reduce(function (total, value) { return total + value; }, 0) / numbers.length;
  }

  function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const timestamp = Date.parse(value + "T00:00:00Z");
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return null;
    return timestamp;
  }

  function calculateDaysOnMarket(row) {
    const listTimestamp = parseDate(row.listDate);
    const contractTimestamp = parseDate(row.contractDate);
    if (listTimestamp === null || contractTimestamp === null) return null;
    return (contractTimestamp - listTimestamp) / MILLISECONDS_PER_DAY;
  }

  function getYear(row) {
    const timestamp = parseDate(row.saleDate);
    return timestamp === null ? null : Number(row.saleDate.slice(0, 4));
  }

  function getMonth(row) {
    const timestamp = parseDate(row.saleDate);
    return timestamp === null ? null : Number(row.saleDate.slice(5, 7));
  }

  function groupBy(rows, key) {
    const sourceRows = sourceRowsOrFiltered(rows);
    const groups = new Map();
    sourceRows.forEach(function (row) {
      const value = row[key];
      if (!groups.has(value)) groups.set(value, []);
      groups.get(value).push(row);
    });
    return groups;
  }

  function groupByCity(rows) {
    return groupBy(rows, "city");
  }

  function groupByCampus(rows) {
    return groupBy(rows, "university");
  }

  function load() {
    if (!loadPromise) {
      loadPromise = new Promise(function (resolve, reject) {
        if (!window.Papa || typeof window.Papa.parse !== "function") {
          reject(new Error("CSV parser did not load. Check the connection to the library CDN and reload."));
          return;
        }

        window.Papa.parse(csvPath, {
          download: true,
          header: true,
          dynamicTyping: false,
          skipEmptyLines: true,
          complete: function (result) {
            if (result.errors.length) {
              const firstError = result.errors[0];
              reject(new Error("The sales CSV could not be parsed: " + firstError.message));
              return;
            }
            const parsedRows = result.data.map(normalizeRow);
            const listingIds = new Set();
            for (const row of parsedRows) {
              if (!row.listingId) {
                reject(new Error("The sales CSV contains a row without a listing_id."));
                return;
              }
              if (listingIds.has(row.listingId)) {
                reject(new Error("The sales CSV contains a duplicate listing_id: " + row.listingId));
                return;
              }
              listingIds.add(row.listingId);
            }
            allRows = parsedRows.map(function (row) { return Object.freeze(row); });
            filteredRows = allRows.slice();
            resolve(getAllRows());
          },
          error: function (error) {
            reject(new Error("Could not load the sales CSV: " + error.message));
          }
        });
      });
    }
    return loadPromise;
  }

  window.HomeSales = window.HomeSales || {};
  window.HomeSales.data = {
    load: load,
    getAllRows: getAllRows,
    getFilteredRows: getFilteredRows,
    setFilteredRows: setFilteredRows,
    getValidPriceRows: getValidPriceRows,
    median: median,
    mean: mean,
    calculateDaysOnMarket: calculateDaysOnMarket,
    getYear: getYear,
    getMonth: getMonth,
    groupByCity: groupByCity,
    groupByCampus: groupByCampus
  };
})();
