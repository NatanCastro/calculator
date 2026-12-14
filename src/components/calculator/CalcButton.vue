<script setup lang="ts">
defineProps<{ value: string; label?: string }>()
defineEmits<{ press: [value: string] }>()
</script>

<template>
  <button type="button" class="button" :aria-label="label" @click="$emit('press', value)">
    {{ value }}
  </button>
</template>
