<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue"
import CalcDisplay from "./CalcDisplay.vue"
import CalcButton from "./CalcButton.vue"
import { initialState, press } from "../../action"

const buttons: { value: string; label?: string }[] = [
  { value: "C", label: "Limpar" },
  { value: "del", label: "Apagar" },
  { value: "(", label: "Abre parêntese" },
  { value: ")", label: "Fecha parêntese" },
  { value: "π", label: "Pi" },
  { value: "7" },
  { value: "8" },
  { value: "9" },
  { value: "/", label: "Dividir" },
  { value: "√", label: "Raiz" },
  { value: "4" },
  { value: "5" },
  { value: "6" },
  { value: "*", label: "Multiplicar" },
  { value: "^", label: "Potência" },
  { value: "1" },
  { value: "2" },
  { value: "3" },
  { value: "-", label: "Subtrair" },
  { value: "mod", label: "Resto da divisão" },
  { value: "0" },
  { value: ",", label: "Vírgula decimal" },
  { value: "%", label: "Porcentagem" },
  { value: "+", label: "Somar" },
  { value: "enter", label: "Igual" },
]

const state = ref(initialState())

function handlePress(key: string) {
  state.value = press(state.value, key)
}

const keyboard: Record<string, string> = {
  ".": ",",
  x: "*",
  "=": "enter",
  Enter: "enter",
  Backspace: "del",
  Escape: "C",
  Delete: "C",
  p: "π",
  r: "√",
  m: "mod",
}

function handleKeydown(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return
  }
  const key = keyboard[event.key] ?? event.key
  if (/^[0-9,+\-*/%^()]$/.test(key) || Object.values(keyboard).includes(key)) {
    event.preventDefault()
    handlePress(key)
  }
}

onMounted(() => window.addEventListener("keydown", handleKeydown))
onUnmounted(() => window.removeEventListener("keydown", handleKeydown))
</script>

<template>
  <section id="calculator">
    <div id="display">
      <CalcDisplay :actions="state.actions" :output="state.output" />
    </div>
    <section id="buttons">
      <CalcButton
        v-for="button of buttons"
        :key="button.value"
        :class="{ enter: button.value === 'enter', clear: button.value === 'C' }"
        :value="button.value"
        :label="button.label"
        @press="handlePress"
      />
    </section>
  </section>
</template>

<style scoped lang="scss">
#calculator {
  width: 350px;
  gap: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #242424;
  padding: 1.5rem;
}

#display {
  width: 100%;
  min-height: 2rem;
  flex-grow: 1;
}

#buttons {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.5rem;

  .button {
    background-color: #332255;
    border-radius: 8px;
    padding: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .enter {
    background-color: #5533aa;
  }

  .clear {
    background-color: #772244;
  }
}

@media (max-width: 600px) {
  #calculator {
    padding: 1rem;
    width: 100vw;
    height: 100vh;
  }

  #buttons .button {
    padding: 1rem 0.5rem;
  }
}
</style>
