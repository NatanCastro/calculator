import { describe, expect, it } from "vitest"
import { initialState, press } from "../action"
import { run } from "."

/** Builds the action list the calculator would hold after pressing `keys`. */
function actionsFor(keys: string[]) {
  return keys.reduce(press, initialState()).actions
}

function evaluate(...keys: string[]) {
  return run(actionsFor(keys))
}

describe("run", () => {
  it.each([
    [["2", "+", "3"], 5],
    [["2", "+", "3", "*", "4"], 14],
    [["2", "*", "3", "+", "4"], 10],
    [["1", "0", "-", "2", "-", "3"], 5],
    [["2", "-", "3", "*", "4"], -10],
    [["1", "+", "2", "^", "2", "*", "3"], 13],
    [["2", "*", "3", "-", "4", "*", "5"], -14],
    [["1", "0", "/", "2", "/", "5"], 1],
    [["2", "^", "3", "^", "2"], 512],
    [["(", "1", "+", "2", ")", "*", "3"], 9],
    [["3", "*", "(", "1", "+", "2", ")"], 9],
    [["(", "1", "+", "2", ")"], 3],
    [["(", "8", "-", "2", ")", "/", "3"], 2],
    [["2", "*", "(", "3", "+", "4", ")", "*", "5"], 70],
    [["(", "1", "+", "2", ")", "*", "(", "3", "+", "4", ")"], 21],
    [["2", "*", "(", "3", "*", "(", "1", "+", "1", ")", ")"], 12],
    [["2", "√", "9"], 3],
    [["3", "√", "8"], 2],
    [["3", "√", "2", "7"], 3],
    [["3", "√", "-", "8"], -2],
    [["-", "3", "√", "8"], -2],
    [["2", "*", "3", "√", "8"], 4],
    [["3", "√", "8", "+", "1"], 3],
    [["√", "1", "6"], 4],
    [["5", "0", "%", "2", "0", "0"], 100],
    [["7", "mod", "3"], 1],
    [["-", "7", "mod", "3"], 2],
    [[",", "5", "+", "1"], 1.5],
    [["-", "5"], -5],
    [["2", "*", "-", "3"], -6],
    [["-", "2", "^", "2"], -4],
    [["2", "^", "-", "1"], 0.5],
    [["-", "(", "2", "+", "3", ")"], -5],
    [["2", "π"], 2 * Math.PI],
    [["2", "(", "3", ")"], 6],
    [["(", "1", "+", "1", ")", "(", "2", "+", "2", ")"], 8],
  ])("%j = %d", (keys, expected) => {
    const result = evaluate(...keys)
    expect(result.ok).toBe(true)
    expect(result.val).toBeCloseTo(expected, 10)
  })

  it.each([
    [[], "Expressão vazia"],
    [["2", "+"], "Faltou um número"],
    [["+"], "Faltou um número"],
    [["(", "2"], "Faltou fechar o parêntese"],
    [["2", ")"], "Símbolo inesperado: )"],
    [["(", ")"], "Faltou um número"],
    [["1", ",", "2", ",", "3"], "Número inválido"],
    [["1", "/", "0"], "Não é possível dividir por zero"],
    [["1", "/", "(", "1", "-", "1", ")"], "Não é possível dividir por zero"],
    [["5", "mod", "0"], "Não é possível dividir por zero"],
    [["2", "√", "-", "4"], "Raiz par de número negativo"],
    [["0", "√", "4"], "O índice da raiz não pode ser zero"],
    [["1", "0", "^", "4", "0", "0"], "Resultado grande demais"],
  ])("%j fails with %s", (keys, message) => {
    const result = evaluate(...keys)
    expect(result.err).toBe(true)
    expect(result.err && result.val.message).toBe(message)
  })
})
