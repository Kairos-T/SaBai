/** Advisory entry checks only; never use these messages as validation errors. */
export function measurementWarnings(height: number | null, weight: number | null, age: number): string[] {
  const warnings: string[] = [];
  if (height !== null && Number.isFinite(height) && height > 0) {
    if (Number.isFinite(age) && age >= 18 && height < 70)
      warnings.push("Height is below 70 cm for an adult. Please double-check the measurement and units.");
    if (weight !== null && Number.isFinite(weight) && weight > 0 && weight / ((height / 100) ** 2) > 60)
      warnings.push("BMI is over 60. Please double-check the height and weight, including cm and kg units.");
  }
  return warnings;
}
