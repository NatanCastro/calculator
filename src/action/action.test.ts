import { describe, expect, it } from "vitest"
import { expressionToString, formatNumber, initialState, press, type CalculatorState } from "."

function pressAll(keys: string[], state: CalculatorState = initialState()) {
  return keys.reduce(press, state)
}

describe("press", () => {
  it("shows the result after enter", () => {
    const state = pressAll(["2", "+", "3", "enter"])
    expect(state.output).toEqual({ kind: "result", value: 5 })
    expect(expressionToString(state.actions)).toBe("2+3")
  })

  it("shows the error message instead of throwing", () => {
    const state = pressAll(["2", "+", "enter"])
    expect(state.output).toEqual({ kind: "error", message: "Expected a number" })
  })

  it("does nothing on enter with an empty expression", () => {
    expect(pressAll(["enter"])).toEqual(initialState())
  })

  it("starts a new expression when a digit follows a result", () => {
    const state = pressAll(["2", "+", "3", "enter", "7"])
    expect(state.output).toEqual({ kind: "expression" })
    expect(expressionToString(state.actions)).toBe("7")
  })

  it("continues from the result when an operator follows it", () => {
    const state = pressAll(["2", "+", "3", "enter", "*", "2", "enter"])
    expect(state.output).toEqual({ kind: "result", value: 10 })
    expect(expressionToString(state.actions)).toBe("5*2")
  })

  it("continues from a negative decimal result", () => {
    const state = pressAll(["1", "-", "3", ",", "5", "enter", "*", "2", "enter"])
    expect(state.output).toEqual({ kind: "result", value: -5 })
  })

  it("keeps the expression editable after an error", () => {
    const state = pressAll(["2", "+", "enter", "del"])
    expect(state.output).toEqual({ kind: "expression" })
    expect(expressionToString(state.actions)).toBe("2")
  })

  it("clears everything with C", () => {
    expect(pressAll(["2", "+", "3", "enter", "C"])).toEqual(initialState())
  })

  it("does not mutate the previous state", () => {
    const before = pressAll(["2"])
    press(before, "3")
    expect(expressionToString(before.actions)).toBe("2")
  })
})

describe("formatNumber", () => {
  it.each([
    [0.1 + 0.2, "0,3"],
    [-1.5, "-1,5"],
    [1e21, "1e+21"],
    [Math.PI, "3,14159265359"],
  ])("%d → %s", (value, text) => {
    expect(formatNumber(value)).toBe(text)
  })
})
