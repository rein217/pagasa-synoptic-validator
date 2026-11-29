/*
 * PAGASA SYNOP VALIDATOR — EDITABLE RULESET SETTINGS
 * --------------------------------------------------
 * This is the first file to review when an operational rule changes.
 * Most routine changes should only require editing a value or table below.
 *
 * IMPORTANT:
 * 1. Keep commas between items.
 * 2. Keep text inside quotation marks.
 * 3. Run the regression test after every change.
 * 4. Do not rename a setting unless ruleset.js is updated too.
 */

window.SYNOP_RULESET_CONFIG = Object.freeze({
  // Displayed in the page header and successful validation message.
  version: "v0.16.6-QA2-review",

  temperature: {
    // Flag an absolute change greater than 5.0°C over the previous 3 hours.
    threeHourChangeWarningTenths: 50,
    // Maximum-temperature cross-check at 12 UTC covers the UTC day since 00 UTC.
    maximumCheckStartHourUTC: 0,
    // At 00 UTC, minimum-temperature cross-check covers previous 00 to current 00 UTC.
    minimumCheckWindowHours: 24
  },

  // Operational pressure limits in hectopascals.
  pressure: {
    minimumMslp: 870.0,
    minimumStationPressure: 500.0,
    maximumStationPressure: 1100.0,
    // Practices supplied by the station reviewer. Both differences use this basis.
    stationBasis: {"98427": "stationPressure", "98433": "stationPressure"},
    stationNames: {"98427": "Tayabas", "98433": "Tanay"},
    // Broad elevation-aware review ranges, not instrument calibration limits.
    stationReviewRanges: {"98427": [850,1085], "98433": [800,1020]},
    maximumMslp: 1085.0,
    exactComparisonTenths: true
  },

  // PAGASA observation schedule in UTC.
  schedule: {
    mainHours: [0, 6, 12, 18],
    intermediateHours: [3, 9, 15, 21],
    minimumTemperatureHour: 0,
    maximumTemperatureHour: 12,
    pressure24Hours: [0, 12],
    monthlyRainDay: 1,
    monthlyRainHour: 0,

    // Expected tR by observation hour. The key is the UTC hour.
    rainfallDurationCodeByHour: {
      0: 4,
      3: 7,
      6: 1,
      9: 7,
      12: 1,
      15: 7,
      18: 1,
      21: 7
    }
  },

  // Cloud-level boundaries used for reportable-cloud checks.
  cloudLevelsMetres: {
    lowUpperExclusive: 2000,
    middleLowerInclusive: 2000,
    middleUpperInclusive: 6000,
    highLowerExclusive: 6000
  },

  // Reportable-layer selection. The first, second and third selected
  // layers require at least 1, 3 and 5 oktas respectively.
  cloudLayerMinimumOktas: [1, 3, 5],
  maximumReportableCloudGroups: 4,

  // A visibility at or below this value needs supporting weather.
  unexplainedVisibilityWarningKm: 5,

  // Cumulonimbus supplementary group 949CD.
  cbNatureCodes: {
    isolatedCb: "4",
    numerousCb: "5",
    isolatedCuCb: "6",
    numerousCuCb: "7"
  },

  // The extended monthly rainfall form 6//// RRRRR is intended when
  // the previous month's rainfall exceeds this number of millimetres.
  extendedMonthlyRainThresholdMm: 1000
});
