import { vitalsFormSchema } from "~/classic/lib/validation/vitals"
import { describe, expect, it } from 'vitest'
import { bmiError, measurementWarnings } from '~/classic/lib/utils/measurement-warnings'
import { bmiError as nextBmiError, measurementWarnings as nextWarnings } from '../../../SaBai.Web/src/lib/utils/measurement-warnings'

for (const [name, warnings] of [['Nuxt', measurementWarnings], ['Next', nextWarnings]] as const) {
  describe(`${name} height warnings`, () => {
    it('uses a strict, unrounded BMI threshold regardless of age', () => {
      expect(warnings(100, 60, 30)).toEqual([])
      expect(warnings(100, 60.001, 12)).toEqual([])
      expect(warnings(170, 70, 30)).toEqual([])
    })
    it('warns below 70 cm only from age 18, independently of weight', () => {
      expect(warnings(69.9, null, 18)).toHaveLength(1)
      expect(warnings(70, null, 18)).toEqual([])
      expect(warnings(60, null, 17)).toEqual([])
      expect(warnings(60, 80, 18)).toHaveLength(1)
      expect(warnings(60, null, NaN)).toEqual([])
    })
    it.each([null, 0, -1, NaN, Infinity])('ignores missing/invalid height %s', height => {
      expect(warnings(height, 80, 30)).toEqual([])
    })
    it.each([null, 0, -1, NaN, Infinity])('does not calculate BMI from invalid weight %s', weight => {
      expect(warnings(170, weight, 30)).toEqual([])
    })
  })
}

for (const error of [bmiError, nextBmiError]) {
  it('blocks BMI strictly above 60 without rounding, allowing the exact boundary', () => {
    expect(error(100, 60)).toBeNull()
    expect(error(100, 60.001)).toContain('BMI must be 60 or below')
    expect(error(180, 194.4)).toBeNull()
    expect(error(null, 80)).toBeNull()
    expect(error(0, 80)).toBeNull()
  })
}

it('rejects high BMI in classic form validation and accepts the exact limit', () => {
  expect(vitalsFormSchema.safeParse({ height: '100', weight: '60' }).success).toBe(true)
  const invalid = vitalsFormSchema.safeParse({ height: '100', weight: '60.001' })
  expect(invalid.success).toBe(false)
  if (!invalid.success) expect(invalid.error.issues[0]?.path).toEqual(['weight'])
})
