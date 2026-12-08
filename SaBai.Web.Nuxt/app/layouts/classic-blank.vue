<script setup lang="ts">
/** Old design, no sidebar (the sign-in page). */
import { useClassicDesign } from '~/classic/composables/useClassicDesign'

useClassicDesign()
</script>

<template>
  <slot />
</template>
