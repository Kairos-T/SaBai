<script setup lang="ts">
/** Old design: SaBai.Web's default layout (sidebar, village and patient providers). */
import { useClassicDesign } from '~/classic/composables/useClassicDesign'

useClassicDesign()
</script>

<template>
  <slot />
</template>
