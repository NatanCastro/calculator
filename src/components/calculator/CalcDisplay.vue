<script setup lang="ts">
import { computed } from "vue"
import { expressionToString, formatNumber, type Actions, type Output } from "../../action"

const props = defineProps<{
  actions: Actions
  output: Output
}>()

const symbols: Record<string, string> = { "*": "×", "/": "÷", mod: " mod " }

const expressionText = computed(() =>
  expressionToString(props.actions.map((action) => ({ ...action, value: symbols[action.value] ?? action.value })))
)

const outputText = computed(() => {
  switch (props.output.kind) {
    case "result":
      return formatNumber(props.output.value)
    case "error":
      return props.output.message
    default:
      return ""
  }
})
</script>

<template>
  <div id="display" aria-live="polite">
    <span class="expression">{{ expressionText || "0" }}</span>
    <span class="output" :class="{ error: output.kind === 'error' }">{{ outputText }}</span>
  </div>
</template>

<style scoped lang="scss">
#display {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 0.25rem;
  width: 100%;
  height: 100%;
  min-height: 5rem;
  background-color: #332255;
  border-radius: 8px;
  padding: 8px 12px;

  span {
    word-break: break-all;
    text-align: right;
  }

  .expression {
    font-size: 1.1rem;
  }

  .output {
    font-size: 1.75rem;
    font-weight: 600;
    min-height: 2.6rem;
  }

  .error {
    font-size: 1rem;
    color: #ff8a8a;
  }
}
</style>
