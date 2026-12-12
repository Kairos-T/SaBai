import { describe, expect, it } from 'vitest'
import { defineComponent, ref } from 'vue'
import PatientFields from '~/components/patient/PatientFields.vue'
import RHFInput from '~/classic/components/interactive/RHF/RHFInput.vue'
import { FormProvider, useForm } from '~/classic/lib/form'
import { blankPatientForm, validatePatientForm } from '~/utils/patientForm'
import { mountWithApp, settle, waitFor } from './support'

const ClassicHarness = defineComponent({
  components: { FormProvider, RHFInput },
  setup() { const form = useForm({ defaultValues: { identificationNumber: '' } }); return { form } },
  template: '<FormProvider v-bind="form"><RHFInput name="identificationNumber" label="Identification number" type="text" digits-only placeholder="100123456" /></FormProvider>',
})
const NewHarness = defineComponent({
  components: { PatientFields },
  setup() { return { form: ref(blankPatientForm()) } },
  template: '<PatientFields v-model="form" :errors="{}" />',
})

for (const [name, component, selector] of [['current', NewHarness, '[data-field="identificationNumber"]'], ['classic', ClassicHarness, '#identificationNumber']] as const) {
  describe(`${name} identification number`, () => {
    it('rejects letters and pasted non-digits, warns, and preserves leading zeros', async () => {
      const { wrapper } = mountWithApp(component, {})
      await waitFor(() => wrapper.find(selector).exists(), 'identification number field')
      const input = wrapper.get(selector)
      expect(input.attributes('placeholder')).toBe('100123456')
      expect(input.attributes('inputmode')).toBe('numeric')
      await input.setValue('NA')
      await settle()
      expect((input.element as HTMLInputElement).value).toBe('')
      expect(wrapper.text()).toContain('Use numbers only')
      await input.setValue('0012NIL-34')
      await settle()
      expect((input.element as HTMLInputElement).value).toBe('001234')
      await input.setValue('0012345')
      await settle()
      expect((input.element as HTMLInputElement).value).toBe('0012345')
      expect(wrapper.text()).not.toContain('Use numbers only')
      const form = (wrapper.vm as unknown as { form: any }).form
      expect(name === 'current' ? form.identificationNumber : form.getValues('identificationNumber')).toBe('0012345')
    })
  })
}

it('rejects invalid draft values on save but allows blank and leading zeros', () => {
  for (const identificationNumber of ['NA', 'NIL', '123-45', '1e5'])
    expect(validatePatientForm({ ...blankPatientForm(), identificationNumber })).toHaveProperty('identificationNumber')
  for (const identificationNumber of ['', '001234'])
    expect(validatePatientForm({ ...blankPatientForm(), identificationNumber })).not.toHaveProperty('identificationNumber')
})
