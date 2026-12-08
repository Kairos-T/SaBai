<script setup lang="ts">
import { computed, ref } from 'vue'
import SearchInput from '~/classic/components/interactive/inputs/SearchInput.vue'
import { usePatients } from '~/classic/lib/context/PatientsContext'
import PatientSearchResults from '~/classic/components/interactive/PatientSearchResults.vue'
import useDebounce from '~/classic/hooks/useDebounce'
import { createPatientSearch } from '~/classic/lib/utils/patient-search'

defineProps<{
  getPatientLink?: (patientId: string) => string
}>()

const searchText = ref('')
const setSearchText = (text: string) => {
  searchText.value = text
}
const debouncedSearchText = useDebounce(searchText, 300)
const { patientsById, isLoading, isRefetching } = usePatients()

const search = computed(() =>
  createPatientSearch(Object.values(patientsById.value)),
)
const filteredPatients = computed(() => search.value(debouncedSearchText.value))
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <!-- top menu -->
    <div class="sticky top-0 z-1">
      <div class="relative flex flex-row p-2 bg-neutral-75 shadow-lg">
        <!-- search input -->
        <SearchInput :search-text="searchText" :set-search-text="setSearchText" />
        <PatientSearchResults
          :search-text="debouncedSearchText"
          :filtered-patients="filteredPatients"
          :is-loading="isLoading"
          :is-refetching="isRefetching"
          :on-select="() => setSearchText('')"
          :get-patient-link="getPatientLink"
        />
      </div>
    </div>
    <div class="flex-1">
      <slot />
    </div>
  </div>
</template>
