import { run } from "../math"
import { ActionType, type Action, type Actions } from "./types"
export * from "./types"

/** What the big line of the display shows. */
export type Output =
  | { kind: "expression" }
  | { kind: "result"; value: number }
  | { kind: "error"; message: string }

export type CalculatorState = {
  actions: Actions
  output: Output
}

export function initialState(): CalculatorState {
  return { actions: [], output: { kind: "expression" } }
}

const keyActions: Record<string, ActionType> = {
  "+": ActionType.Sum,
  "-": ActionType.Subtract,
  "*": ActionType.Multiply,
  "/": ActionType.Divide,
  "%": ActionType.Percent,
  mod: ActionType.Mod,
  "π": ActionType.Pi,
  "^": ActionType.Exponent,
  "√": ActionType.Root,
  "(": ActionType.OpenBlock,
  ")": ActionType.CloseBlock,
}

/** Keys that keep working on a result instead of starting a new expression. */
const continuesResult = new Set([
  ActionType.Sum,
  ActionType.Subtract,
  ActionType.Multiply,
  ActionType.Divide,
  ActionType.Percent,
  ActionType.Mod,
  ActionType.Exponent,
  ActionType.Root,
])

/** Rounds away floating point noise (0.1 + 0.2) and uses a decimal comma. */
export function formatNumber(value: number): string {
  return String(Number(value.toPrecision(12))).replace(".", ",")
}

export function expressionToString(actions: Actions): string {
  return actions.map((action) => action.value).join("")
}

function actionsFromResult(value: number): Actions {
  const digits: Action = { type: ActionType.Number, value: formatNumber(Math.abs(value)) }
  return value < 0 ? [{ type: ActionType.Subtract, value: "-" }, digits] : [digits]
}

function actionForKey(key: string): Action | undefined {
  if (/^[0-9,]$/.test(key)) {
    return { type: ActionType.Number, value: key }
  }
  const type = keyActions[key]
  return type ? { type, value: key } : undefined
}

/** Returns the calculator state after pressing `key`. Does not change `state`. */
export function press(state: CalculatorState, key: string): CalculatorState {
  const editing: CalculatorState = { actions: state.actions, output: { kind: "expression" } }

  switch (key) {
    case "C":
      return initialState()
    case "del":
      return { ...editing, actions: state.actions.slice(0, -1) }
    case "enter": {
      if (state.actions.length === 0) {
        return state
      }
      const result = run(state.actions)
      return {
        actions: state.actions,
        output: result.ok
          ? { kind: "result", value: result.val }
          : { kind: "error", message: result.val.message },
      }
    }
  }

  const action = actionForKey(key)
  if (!action) {
    return state
  }

  const { output } = state
  if (output.kind === "result") {
    const start = continuesResult.has(action.type) ? actionsFromResult(output.value) : []
    return { ...editing, actions: [...start, action] }
  }
  return { ...editing, actions: [...state.actions, action] }
}
