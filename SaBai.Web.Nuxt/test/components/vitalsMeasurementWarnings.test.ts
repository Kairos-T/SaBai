import { expect, it, vi } from 'vitest'
import { ref } from 'vue'
import VitalsForm from '~/components/vitals/VitalsForm.vue'
import { mountWithApp, settle, waitFor } from './support'

const { save } = vi.hoisted(() => ({ save: vi.fn(async () => ({ queued: false })) }))
vi.mock('~/composables/useOfflineMutation', () => ({ useOfflineMutation: () => ({ mutateAsync: save, isPending: ref(false) }) }))
vi.mock('~/composables/useVisitRecords', () => ({ useVisitVitals: () => ({ data: ref(null), isLoading: ref(false) }) }))

it('blocks high BMI while leaving the short-height warning advisory', async () => {
  const { wrapper } = mountWithApp(VitalsForm, {
    visitId: 'visit-1', visitDate: '2026-12-12',
    patient: { id: 'patient-1', name: 'Test', dateOfBirth: '2008-12-12', gender: 'female' },
  })
  await waitFor(() => wrapper.find('input[aria-label="Height (cm)"]').exists(), 'height input')
  await wrapper.get('input[aria-label="Height (cm)"]').setValue('60')
  await wrapper.get('input[aria-label="Weight (kg)"]').setValue('80')
  await settle()
  expect(wrapper.text()).toContain('Height is below 70 cm for an adult')
  expect(wrapper.text()).toContain('BMI must be 60 or below')
  const submit = wrapper.get('button[type="submit"]')
  expect(submit.attributes('disabled')).toBeDefined()
  await wrapper.get('form').trigger('submit')
  expect(save).not.toHaveBeenCalled()
  await wrapper.get('input[aria-label="Weight (kg)"]').setValue('20')
  await settle()
  expect(wrapper.text()).toContain('Height is below 70 cm for an adult')
  expect(submit.attributes('disabled')).toBeUndefined()
  await wrapper.get('form').trigger('submit')
  await settle()
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ fields: expect.objectContaining({ height: 60, weight: 20 }) }))
  await wrapper.get('input[aria-label="Height (cm)"]').setValue('170')
  await settle()
  expect(wrapper.text()).not.toContain('Please double-check')
})
