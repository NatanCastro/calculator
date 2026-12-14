import { Err, Ok, type Result } from "ts-results"
import { ActionType, type Actions } from "../action/types"
import { mathError, type MathError } from "./error"

export enum MathOperatorType {
  Sum = "Sum",
  Subtract = "Subtract",
  Multiply = "Multiply",
  Divide = "Divide",
  Percent = "Percent",
  Mod = "Mod",
  Exponent = "Exponent",
  Root = "Root",
}

/** `position` is the character offset of the token in the expression text. */
export type MathNumber = { id: "number"; value: number; text: string; position: number }
export type MathOperator = { id: "operator"; type: MathOperatorType; text: string; position: number }
export type MathBlock = { id: "open" | "close"; text: string; position: number }

export type MathToken = MathNumber | MathOperator | MathBlock

const operatorTypes: Partial<Record<ActionType, MathOperatorType>> = {
  [ActionType.Sum]: MathOperatorType.Sum,
  [ActionType.Subtract]: MathOperatorType.Subtract,
  [ActionType.Multiply]: MathOperatorType.Multiply,
  [ActionType.Divide]: MathOperatorType.Divide,
  [ActionType.Percent]: MathOperatorType.Percent,
  [ActionType.Mod]: MathOperatorType.Mod,
  [ActionType.Exponent]: MathOperatorType.Exponent,
  [ActionType.Root]: MathOperatorType.Root,
}

/** Turns calculator actions into tokens, joining consecutive digits into one number. */
export function tokenize(actions: Actions): Result<MathToken[], MathError> {
  const tokens: MathToken[] = []
  let position = 0
  let i = 0

  while (i < actions.length) {
    const action = actions[i]
    const start = position

    if (action.type === ActionType.Number) {
      let text = ""
      while (i < actions.length && actions[i].type === ActionType.Number) {
        text += actions[i].value
        position += actions[i].value.length
        i++
      }
      const normalized = text.replace(/,/g, ".")
      const value = Number(normalized.startsWith(".") ? `0${normalized}` : normalized)
      if ((normalized.match(/\./g) ?? []).length > 1 || Number.isNaN(value)) {
        return Err(mathError("Número inválido", start))
      }
      tokens.push({ id: "number", value, text, position: start })
      continue
    }

    position += action.value.length
    i++

    const operatorType = operatorTypes[action.type]
    if (operatorType) {
      tokens.push({ id: "operator", type: operatorType, text: action.value, position: start })
    } else if (action.type === ActionType.Pi) {
      tokens.push({ id: "number", value: Math.PI, text: action.value, position: start })
    } else if (action.type === ActionType.OpenBlock) {
      tokens.push({ id: "open", text: action.value, position: start })
    } else if (action.type === ActionType.CloseBlock) {
      tokens.push({ id: "close", text: action.value, position: start })
    }
  }

  return Ok(tokens)
}
