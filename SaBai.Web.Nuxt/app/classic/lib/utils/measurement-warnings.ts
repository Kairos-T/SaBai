/** A BMI above 60 must be corrected before saving; use unrounded measurements. */
export function bmiError(height: number | null, weight: number | null): string | null {
  return height !== null && Number.isFinite(height) && height > 0
    && weight !== null && Number.isFinite(weight) && weight > 0
    && weight / ((height / 100) ** 2) > 60
    ? "BMI must be 60 or below. Please check the height and weight, including cm and kg units."
    : null;
}

/** Adult height remains an advisory entry check, not a validation error. */
export function measurementWarnings(height: number | null, weight: number | null, age: number): string[] {
  const warnings: string[] = [];
  if (height !== null && Number.isFinite(height) && height > 0) {
    if (Number.isFinite(age) && age >= 18 && height < 70)
      warnings.push("Height is below 70 cm for an adult. Please double-check the measurement and units.");
  }
  return warnings;
}
