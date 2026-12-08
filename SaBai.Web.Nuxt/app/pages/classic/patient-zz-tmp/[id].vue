<script setup lang="ts">
definePageMeta({ layout: 'classic' })
const stamp = Math.random().toString(36).slice(2)
const route = useRoute()
</script>
<template><div id="tmp-page" :data-stamp="stamp">tmp {{ route.fullPath }} <NuxtLink id="q2" :to="{ query: { a: '2' } }">q2</NuxtLink> <NuxtLink id="other" to="/classic/patient-zz-tmp/9">other</NuxtLink></div></template>
