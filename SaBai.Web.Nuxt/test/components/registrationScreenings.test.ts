import { describe, expect, it } from 'vitest'
import PatientRegistrationFields from '~/components/patient/PatientRegistrationFields.vue'
import { blankRegistration } from '~/utils/patientRegistration'
import { gradedScreenings } from '~/utils/gradedScreenings'
import { mountWithApp, settle, waitFor } from './support'

describe('registration screening controls', () => {
  it('disables irrelevant tests by age and sex without clearing existing answers', async () => {
    const values = { ...blankRegistration(), pallor: 'true', scoliosis: 'Historical finding', menarche: 'true', menarcheAge: '12' }
    const { wrapper } = mountWithApp(PatientRegistrationFields, {
      modelValue: values, gender: 'female', pediatric: true, screenings: gradedScreenings(12, 'female'),
    })
    await waitFor(() => wrapper.findAll('button').length > 0 && wrapper.find('input').exists(), 'registration screening inputs')
    const groups = () => wrapper.findAll('fieldset')
    expect(groups()).toHaveLength(3)
    expect(groups().map(g => g.attributes('disabled') !== undefined)).toEqual([false, true, true])
    const disabledInput = groups()[1]!.get('input').element as HTMLInputElement
    expect(disabledInput.matches(':disabled')).toBe(true)
    expect(disabledInput.value).toBe('Historical finding')

    await wrapper.setProps({ gender: 'male', screenings: gradedScreenings(13, 'male') })
    await settle()
    expect(groups().map(g => g.attributes('disabled') !== undefined)).toEqual([true, false, false])
    expect(groups()[0]!.get('button').element.matches(':disabled')).toBe(true)
    expect(wrapper.props('modelValue')).toEqual(values)

    await wrapper.setProps({ gender: 'female', screenings: gradedScreenings(13, 'female') })
    await settle()
    expect(groups().map(g => g.attributes('disabled') !== undefined)).toEqual([false, false, false])

    await wrapper.setProps({ screenings: gradedScreenings(18, 'female') })
    await settle()
    expect(groups().map(g => g.attributes('disabled') !== undefined)).toEqual([true, true, false])
    expect(wrapper.props('modelValue')).toEqual(values)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
