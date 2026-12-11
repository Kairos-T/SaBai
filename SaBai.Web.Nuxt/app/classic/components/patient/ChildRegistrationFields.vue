<script setup lang="ts">
import { gradedScreeningsForDob } from '~/utils/gradedScreenings'
import { computed, onMounted, watch as vueWatch } from 'vue'
import { useFormContext } from '~/classic/lib/form'
import RHFDropdown from '~/classic/components/interactive/RHF/RHFDropdown.vue'
import RHFInput from '~/classic/components/interactive/RHF/RHFInput.vue'
import RHFRadio from '~/classic/components/interactive/RHF/RHFRadio.vue'
import {
  ALL_PUBERTY_ITEMS,
  PUBERTY_ITEMS_BY_GENDER,
  SCOLIOSIS_OPTIONS,
  type Gender,
} from '~/classic/lib/constants/puberty'
import { isPediatricDob, yesNoOptions } from '~/classic/components/patient/patientRegistrationFields'

/**
 * The child assessment (scoliosis, pallor) and the puberty milestones of the
 * patient's gender, shown only while the date of birth makes them 18 or under.
 * Used by the registration page and the edit patient form; needs a
 * `FormProvider` holding `dateOfBirth` and `gender`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const form = useFormContext<any>()
const dateOfBirth = computed(() => form.watch('dateOfBirth') as string | undefined)
const gender = computed(() => form.watch('gender') as Gender | undefined)
const flagKey = computed(() =>
  (form.watch(ALL_PUBERTY_ITEMS.map(item => item.flag)) as unknown[]).join('|'),
)

const screenings = computed(() => gradedScreeningsForDob(dateOfBirth.value, gender.value ?? ''))
const pediatric = computed(() => isPediatricDob(dateOfBirth.value))
const items = computed(() => (gender.value ? PUBERTY_ITEMS_BY_GENDER[gender.value] : []))

// An age only makes sense while its milestone is Yes.
function clearAgesOfUnsetMilestones() {
  for (const { flag, age } of ALL_PUBERTY_ITEMS) {
    if (form.getValues(flag) !== true && form.getValues(age) !== '') {
      form.setValue(age, '')
    }
  }
}
onMounted(clearAgesOfUnsetMilestones)
vueWatch(flagKey, clearAgesOfUnsetMilestones, { flush: 'post' })
</script>

<template>
  <div v-if="pediatric" class="space-y-4 rounded-lg border border-gray-500 p-4">
    <p class="text-sm font-semibold">Child Vitals</p>
    <fieldset :disabled="!screenings.scoliosis" :class="!screenings.scoliosis && 'opacity-50'">
      <RHFDropdown
        name="scoliosis"
        label="Scoliosis"
        :dropdownOptions="[...SCOLIOSIS_OPTIONS]"
      />
      <p v-if="!screenings.scoliosis" class="mt-1 text-xs text-slate-600">Scoliosis: ages 13–16 (G7–10).</p>
    </fieldset>
    <fieldset :disabled="!screenings.pallor" :class="!screenings.pallor && 'opacity-50'">
      <RHFRadio
        name="pallor"
        label="Pallor"
        :radioOptions="yesNoOptions"
        inline
      />
      <p v-if="!screenings.pallor" class="mt-1 text-xs text-slate-600">Pallor: K1–2, G1–2, G5–6; girls also G7–10.</p>
    </fieldset>
    <fieldset :disabled="!screenings.puberty" :class="!screenings.puberty && 'opacity-50'" class="space-y-4">
      <p class="text-sm font-semibold">Puberty</p>
      <p v-if="!screenings.puberty" class="text-xs text-slate-600">Puberty screening: ages 13–18 (G7–12).</p>
      <div v-for="{ flag, age, label, ageLabel } in items" :key="flag" class="space-y-4">
        <RHFRadio
          :name="flag"
          :label="label"
          :radioOptions="yesNoOptions"
          inline
        />
        <RHFInput v-if="form.watch(flag) === true" :name="age" :label="ageLabel" type="number" :min="1" />
      </div>
    </fieldset>
  </div>
</template>
