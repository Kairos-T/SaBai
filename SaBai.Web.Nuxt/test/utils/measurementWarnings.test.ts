import { describe, expect, it } from 'vitest'
import { measurementWarnings } from '~/classic/lib/utils/measurement-warnings'
import { measurementWarnings as nextWarnings } from '../../../SaBai.Web/src/lib/utils/measurement-warnings'

for (const [name, warnings] of [['Nuxt', measurementWarnings], ['Next', nextWarnings]] as const) {
  describe(`${name} non-blocking measurement warnings`, () => {
    it('uses a strict, unrounded BMI threshold regardless of age', () => {
      expect(warnings(100, 60, 30)).toEqual([])
      expect(warnings(100, 60.001, 12)).toHaveLength(1)
      expect(warnings(170, 70, 30)).toEqual([])
    })
    it('warns below 70 cm only from age 18, independently of weight', () => {
      expect(warnings(69.9, null, 18)).toHaveLength(1)
      expect(warnings(70, null, 18)).toEqual([])
      expect(warnings(60, null, 17)).toEqual([])
      expect(warnings(60, 80, 18)).toHaveLength(2)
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
