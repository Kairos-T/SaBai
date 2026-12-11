import { calculateAge } from './patient'

export interface GradedScreenings {
  pallor: boolean
  scoliosis: boolean
  puberty: boolean
}

/** Registration screening schedule: grade = age − 6; K1/K2 are ages 5/6. */
export function gradedScreenings(age: number | null, gender: string): GradedScreenings {
  const valid = age !== null && Number.isInteger(age) && age >= 0
  const knownGender = gender === 'male' || gender === 'female'
  return {
    pallor: valid && knownGender && (
      age === 5 || age === 6 || age === 7 || age === 8
      || (age >= 11 && age <= (gender === 'female' ? 16 : 12))
    ),
    scoliosis: valid && age >= 13 && age <= 16,
    puberty: valid && knownGender && age >= 13 && age <= 18,
  }
}

export function gradedScreeningsForDob(dateOfBirth: string | undefined, gender: string): GradedScreenings {
  const born = dateOfBirth ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ? `${dateOfBirth}T00:00:00` : dateOfBirth) : null
  return gradedScreenings(born && Number.isFinite(born.getTime()) ? calculateAge(born) : null, gender)
}
