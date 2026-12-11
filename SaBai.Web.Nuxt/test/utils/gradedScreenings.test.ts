import { afterEach, describe, expect, it, vi } from 'vitest'
import { gradedScreenings, gradedScreeningsForDob } from '~/utils/gradedScreenings'
import { blankRegistration, isPediatric, registrationChanges } from '~/utils/patientRegistration'
import { blankRegistrationFormValues, toRegistrationPatch } from '~/classic/lib/mappers/patient.mapper'

afterEach(() => vi.useRealTimers())

describe('registration graded screening schedule', () => {
  it.each(['male', 'female'])('matches every age boundary for %s', gender => {
    for (let age = 0; age <= 20; age++) {
      expect(gradedScreenings(age, gender), `age ${age}, grade ${age - 6}`).toEqual({
        pallor: (gender === 'female' ? [5, 6, 7, 8, 11, 12, 13, 14, 15, 16] : [5, 6, 7, 8, 11, 12]).includes(age),
        scoliosis: age >= 13 && age <= 16,
        puberty: age >= 13 && age <= 18,
      })
    }
  })

  it('does not infer sex-dependent screenings or an unknown age', () => {
    expect(gradedScreenings(14, '')).toEqual({ pallor: false, scoliosis: true, puberty: false })
    for (const age of [null, -1, NaN, 13.5])
      expect(gradedScreenings(age, 'female')).toEqual({ pallor: false, scoliosis: false, puberty: false })
    expect(gradedScreeningsForDob('', 'female')).toEqual(gradedScreenings(null, 'female'))
    expect(gradedScreeningsForDob('invalid', 'male')).toEqual(gradedScreenings(null, 'male'))
  })

  it('includes the entire eighteenth year and excludes the nineteenth birthday', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-11T12:00:00Z'))
    expect(gradedScreeningsForDob('2008-12-11', 'male').puberty).toBe(true)
    expect(gradedScreeningsForDob('2007-12-12', 'female').puberty).toBe(true)
    expect(gradedScreeningsForDob('2007-12-11', 'female').puberty).toBe(false)
  })

  it('changes eligibility on the local birthday, not the UTC date', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-11T23:30:00'))
    expect(gradedScreeningsForDob('2013-12-12', 'female').puberty).toBe(false)
    expect(gradedScreeningsForDob('2007-12-12', 'male').puberty).toBe(true)
    expect(isPediatric('2007-12-12')).toBe(true)
    vi.setSystemTime(new Date('2026-12-12T00:00:00'))
    expect(gradedScreeningsForDob('2013-12-12', 'female').puberty).toBe(true)
    expect(gradedScreeningsForDob('2007-12-12', 'male').puberty).toBe(false)
    expect(isPediatric('2007-12-12')).toBe(false)
  })

  it('omits disabled draft changes and keeps existing answers untouched in Nuxt edits', () => {
    const saved = { ...blankRegistration(), pallor: 'true', scoliosis: 'Historical', menarche: 'true', menarcheAge: '12' }
    const values = { ...saved, pallor: 'false', scoliosis: 'Changed', menarcheAge: '999', registrationRemarks: 'Updated' }
    expect(registrationChanges(values, saved, 'female', true, gradedScreenings(10, 'female'))).toEqual({ registrationRemarks: 'Updated' })
    expect(saved).toMatchObject({ pallor: 'true', scoliosis: 'Historical', menarcheAge: '12' })
    expect(registrationChanges(values, saved, 'female', true, gradedScreenings(14, 'female'))).toMatchObject({ pallor: false, scoliosis: 'Changed' })
    expect(registrationChanges(values, saved, 'male', true, gradedScreenings(14, 'male'))).not.toHaveProperty('pallor')
  })

  it('applies the same omission rules to classic registration and edits', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-11T12:00:00Z'))
    const saved = { ...blankRegistrationFormValues(), pallor: true, scoliosis: 'abnormal', menarche: true, menarcheAge: '12' }
    const changed = { ...saved, pallor: false, scoliosis: 'normal', menarcheAge: '999' }
    expect(toRegistrationPatch(changed, saved, { gender: 'female', pediatric: true, screenings: gradedScreeningsForDob('2016-12-11', 'female') })).toEqual({})
    expect(toRegistrationPatch(changed, saved, { gender: 'male', pediatric: true, screenings: gradedScreeningsForDob('2012-12-11', 'male') })).toEqual({ scoliosis: 'normal' })
    expect(toRegistrationPatch({ ...changed, menarcheAge: '13' }, saved, { gender: 'female', pediatric: true, screenings: gradedScreeningsForDob('2008-12-11', 'female') })).toEqual({ menarche: true, menarcheAge: 13 })
  })
})
