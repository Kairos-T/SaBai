<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { saBaiAPIEndpointsPatientsListGetEndpointQueryOptions } from '#classic/sdk-hooks'
import { apiConfig } from '~/classic/lib/api/config'
import { FaTooth } from '~/classic/icons'

definePageMeta({ layout: 'classic' })
const { data } = useQuery(saBaiAPIEndpointsPatientsListGetEndpointQueryOptions({}, apiConfig))
</script>

<template>
  <div class="p-4 bg-neutral-75 text-sm">
    <FaTooth class="h-5 w-5 text-gray-500" />
    <button class="rounded-md bg-primary border p-2 font-mono">smoke</button>
    <label>Label</label><input type="checkbox" class="h-4 w-4">
    {{ data?.patients.length }}
  </div>
</template>
