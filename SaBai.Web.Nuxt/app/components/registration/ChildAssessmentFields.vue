<script setup lang="ts">
import type { GradedScreenings } from '~/utils/gradedScreenings'
import { Input } from '@/components/ui/input'
import { YES_NO_TEXT_OPTIONS, type ChildVitalsValues } from '~/utils/childVitals'

/** The child health assessment (pallor, scoliosis and the examination findings), recorded at registration. */
const props = defineProps<{ screenings: GradedScreenings }>()
const model = defineModel<ChildVitalsValues>({ required: true })

const CHILD_FINDINGS = [
  { key: 'grossMotor', label: 'Gross motor' },
  { key: 'redReflex', label: 'Red reflex' },
  { key: 'oralCavity', label: 'Oral cavity' },
  { key: 'heart', label: 'Heart' },
  { key: 'abdomen', label: 'Abdomen' },
  { key: 'lungs', label: 'Lungs' },
  { key: 'hernialOrifices', label: 'Hernial orifices' },
] as const
</script>

<template>
  <div class="flex flex-col gap-3">
    <fieldset :disabled="!props.screenings.pallor" :class="!props.screenings.pallor && 'opacity-50'">
      <ChoiceField v-slot="{ labelledby }" label="Pallor present?">
        <ChoiceGroup v-model="model.pallor" :labelledby="labelledby" size="default" :options="YES_NO_TEXT_OPTIONS" />
      </ChoiceField>
      <p v-if="!props.screenings.pallor" class="mt-1 text-xs text-muted-foreground">Pallor: K1–2, G1–2, G5–6; girls also G7–10.</p>
    </fieldset>
    <div class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
      <fieldset :disabled="!props.screenings.scoliosis" :class="!props.screenings.scoliosis && 'opacity-50'">
        <FormField v-slot="{ id }" label="Scoliosis" hint="e.g. None, or the curve seen">
          <Input :id="id" v-model="model.scoliosis" />
        </FormField>
        <p v-if="!props.screenings.scoliosis" class="mt-1 text-xs text-muted-foreground">Scoliosis: ages 13–16 (G7–10).</p>
      </fieldset>
      <FormField v-for="finding in CHILD_FINDINGS" :key="finding.key" v-slot="{ id }" :label="finding.label">
        <Input :id="id" v-model="model[finding.key]" />
      </FormField>
    </div>
  </div>
</template>
