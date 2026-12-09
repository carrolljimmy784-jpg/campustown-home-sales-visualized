(function () {
  "use strict";

  const csvPath = "data/college_town_home_sales.csv";
  let loadPromise;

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
    return {
      listingId: String(row.listing_id),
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
    };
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
            resolve(result.data.map(normalizeRow));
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
  window.HomeSales.data = { load: load };
})();
