'use strict';

// Reference specifications for Canada Post Prepaid Flat Rate Boxes (domestic Canada, <= 5 kg)
// and Canada Post volumetric equivalent divisors (6,000 Regular Parcel, 5,000 Expedited/Xpresspost/Priority).
const CANADA_POST_BOXES = Object.freeze([
  {
    id: 'xs',
    code: 'XS',
    dims: [22.5, 15.5, 7.62],
    maxWeightKg: 5,
    refPriceCad: 18.99,
    dropoff: 'letterbox_or_po'
  },
  {
    id: 's',
    code: 'S',
    dims: [32.0, 24.0, 8.0],
    maxWeightKg: 5,
    refPriceCad: 21.99,
    dropoff: 'letterbox_or_po'
  },
  {
    id: 'm',
    code: 'M',
    dims: [37.9, 26.0, 12.0],
    maxWeightKg: 5,
    refPriceCad: 24.99,
    dropoff: 'post_office'
  },
  {
    id: 'l',
    code: 'L',
    dims: [40.3, 29.8, 18.7],
    maxWeightKg: 5,
    refPriceCad: 32.99,
    dropoff: 'post_office'
  }
]);

const REGULAR_DIVISOR = 6000;
const EXPEDITED_DIVISOR = 5000;
const FLAT_RATE_MAX_KG = 5;
const PARCEL_MAX_SIDE_CM = 200;
const PARCEL_MAX_LENGTH_GIRTH_CM = 300;
const PARCEL_MAX_WEIGHT_KG = 30;
const TIGHT_MARGIN_CM = 0.5;

function roundUpHalfKg(kg) {
  if (!Number.isFinite(kg) || kg <= 0) return 0;
  return Math.ceil((kg - 1e-9) * 2) / 2;
}

function parsePositive(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return NaN;
  return num;
}

function evaluateParcel(rawLength, rawWidth, rawHeight, rawWeight) {
  const length = parsePositive(rawLength);
  const width = parsePositive(rawWidth);
  const height = parsePositive(rawHeight);
  const weight = parsePositive(rawWeight);

  const hasDims = length !== null && width !== null && height !== null &&
    !Number.isNaN(length) && !Number.isNaN(width) && !Number.isNaN(height);
  const hasInvalid = [length, width, height, weight].some(v => Number.isNaN(v));
  const hasWeight = weight !== null && !Number.isNaN(weight);

  if (!hasDims || hasInvalid) {
    return {
      ready: false,
      invalid: hasInvalid,
      hasDims,
      hasWeight,
      length,
      width,
      height,
      weight,
      volumeCm3: 0,
      regularVolKg: 0,
      expeditedVolKg: 0,
      regularBillableKg: 0,
      expeditedBillableKg: 0,
      volumetricPenaltyKg: 0,
      oversizeWarning: false,
      maxSideCm: 0,
      lengthPlusGirthCm: 0,
      bestBox: null,
      dimensionFitBox: null,
      overFlatWeight: Boolean(hasWeight && weight > FLAT_RATE_MAX_KG + 1e-9),
      boxes: CANADA_POST_BOXES.map(box => ({
        ...box,
        fitsDims: false,
        fitsWeight: hasWeight ? weight <= box.maxWeightKg + 1e-9 : true,
        fits: false,
        tightFit: false,
        minClearanceCm: null,
        clearances: null,
        isBest: false
      }))
    };
  }

  const itemSorted = [length, width, height].sort((a, b) => b - a);
  const volumeCm3 = length * width * height;
  const regularVolKg = volumeCm3 / REGULAR_DIVISOR;
  const expeditedVolKg = volumeCm3 / EXPEDITED_DIVISOR;
  const actualKg = hasWeight ? weight : 0;
  const regularBillableKg = roundUpHalfKg(Math.max(actualKg, regularVolKg));
  const expeditedBillableKg = roundUpHalfKg(Math.max(actualKg, expeditedVolKg));
  const volumetricPenaltyKg = hasWeight ? Math.max(0, regularBillableKg - roundUpHalfKg(actualKg)) : regularBillableKg;

  const maxSideCm = itemSorted[0];
  const lengthPlusGirthCm = itemSorted[0] + 2 * (itemSorted[1] + itemSorted[2]);
  const oversizeWarning = maxSideCm > PARCEL_MAX_SIDE_CM ||
    lengthPlusGirthCm > PARCEL_MAX_LENGTH_GIRTH_CM ||
    (hasWeight && actualKg > PARCEL_MAX_WEIGHT_KG);

  const overFlatWeight = hasWeight && actualKg > FLAT_RATE_MAX_KG + 1e-9;

  let bestBox = null;
  let dimensionFitBox = null;

  const boxes = CANADA_POST_BOXES.map(box => {
    const boxSorted = [...box.dims].sort((a, b) => b - a);
    const clearances = [
      Number((boxSorted[0] - itemSorted[0]).toFixed(2)),
      Number((boxSorted[1] - itemSorted[1]).toFixed(2)),
      Number((boxSorted[2] - itemSorted[2]).toFixed(2))
    ];
    const fitsDims = clearances.every(c => c >= -1e-9);
    const minClearanceCm = Math.min(...clearances);
    const tightFit = fitsDims && minClearanceCm < TIGHT_MARGIN_CM;
    const fitsWeight = hasWeight ? actualKg <= box.maxWeightKg + 1e-9 : true;
    const fits = fitsDims && fitsWeight;

    if (fitsDims && !dimensionFitBox) dimensionFitBox = box.id;
    if (fits && !bestBox) bestBox = box.id;

    return {
      ...box,
      fitsDims,
      fitsWeight,
      fits,
      tightFit,
      minClearanceCm,
      clearances,
      isBest: false
    };
  });

  for (const box of boxes) {
    if (box.id === bestBox) box.isBest = true;
  }

  return {
    ready: true,
    invalid: false,
    hasDims,
    hasWeight,
    length,
    width,
    height,
    weight: actualKg,
    volumeCm3,
    regularVolKg,
    expeditedVolKg,
    regularBillableKg,
    expeditedBillableKg,
    volumetricPenaltyKg,
    oversizeWarning,
    maxSideCm,
    lengthPlusGirthCm,
    bestBox,
    dimensionFitBox,
    overFlatWeight,
    boxes
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CANADA_POST_BOXES,
    REGULAR_DIVISOR,
    EXPEDITED_DIVISOR,
    FLAT_RATE_MAX_KG,
    PARCEL_MAX_SIDE_CM,
    PARCEL_MAX_LENGTH_GIRTH_CM,
    PARCEL_MAX_WEIGHT_KG,
    TIGHT_MARGIN_CM,
    roundUpHalfKg,
    evaluateParcel
  };
}
