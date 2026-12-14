import { Err, Ok, type Result } from "ts-results"
import type { Actions } from "../action/types"
import { MathException, type MathError } from "./error"
import { evaluate } from "./evaluate"
import { parse } from "./parser"
import { tokenize } from "./tokenizer"

export type { MathError } from "./error"

/** Evaluates the calculator's action list. Never throws for bad input. */
export function run(actions: Actions): Result<number, MathError> {
  const tokens = tokenize(actions)
  if (tokens.err) {
    return tokens
  }
  try {
    return Ok(evaluate(parse(tokens.val)))
  } catch (error) {
    if (error instanceof MathException) {
      return Err(error.error)
    }
    throw error
  }
}
