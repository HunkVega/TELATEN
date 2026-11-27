export function calculateRowScore({ precision = 0, density = 0 } = {}) {
  const clampedPrecision = Math.max(0, Math.min(1, precision));
  const clampedDensity = Math.max(0, Math.min(1, density));
  const accuracy = Math.round(clampedPrecision * 100);
  const quality = Math.round((clampedPrecision * 0.6 + clampedDensity * 0.4) * 100);
  return { accuracy, quality, points: quality + Math.round(clampedDensity * 20) };
}

export function updateScore(previous, rowResult) {
  const calculated = calculateRowScore(rowResult);
  const newCount = (previous.evaluatedRows ?? 0) + 1;
  const qualitySum = (previous.qualitySum ?? 0) + calculated.quality;
  const accuracySum = (previous.accuracySum ?? 0) + calculated.accuracy;
  return {
    ...previous,
    total: (previous.total ?? 0) + calculated.points,
    qualitySum,
    accuracySum,
    evaluatedRows: newCount,
    quality: Math.round(qualitySum / newCount),
    accuracy: Math.round(accuracySum / newCount),
    lastQuality: calculated.quality,
    lastAccuracy: calculated.accuracy
  };
}
