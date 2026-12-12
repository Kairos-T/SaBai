import { expect, it, vi } from 'vitest'
import { ref } from 'vue'
import VitalsForm from '~/components/vitals/VitalsForm.vue'
import { mountWithApp, settle, waitFor } from './support'

const { save } = vi.hoisted(() => ({ save: vi.fn(async () => ({ queued: false })) }))
vi.mock('~/composables/useOfflineMutation', () => ({ useOfflineMutation: () => ({ mutateAsync: save, isPending: ref(false) }) }))
vi.mock('~/composables/useVisitRecords', () => ({ useVisitVitals: () => ({ data: ref(null), isLoading: ref(false) }) }))

it('shows measurement warnings but still submits the exact entered values', async () => {
  const { wrapper } = mountWithApp(VitalsForm, {
    visitId: 'visit-1', visitDate: '2026-12-12',
    patient: { id: 'patient-1', name: 'Test', dateOfBirth: '2008-12-12', gender: 'female' },
  })
  await waitFor(() => wrapper.find('input[aria-label="Height (cm)"]').exists(), 'height input')
  await wrapper.get('input[aria-label="Height (cm)"]').setValue('60')
  await wrapper.get('input[aria-label="Weight (kg)"]').setValue('80')
  await settle()
  expect(wrapper.text()).toContain('Height is below 70 cm for an adult')
  expect(wrapper.text()).toContain('BMI is over 60')
  const submit = wrapper.get('button[type="submit"]')
  expect(submit.attributes('disabled')).toBeUndefined()
  await wrapper.get('form').trigger('submit')
  await settle()
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ fields: expect.objectContaining({ height: 60, weight: 80 }) }))
  await wrapper.get('input[aria-label="Height (cm)"]').setValue('170')
  await settle()
  expect(wrapper.text()).not.toContain('Please double-check')
})
