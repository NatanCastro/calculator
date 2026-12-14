/** An error found while reading or evaluating an expression. */
export type MathError = {
  message: string
  /** Character offset in the expression text where the problem is. */
  position: number
}

export function mathError(message: string, position: number): MathError {
  return { message, position }
}

/** Thrown inside the parser and evaluator; `run` turns it back into a `Result`. */
export class MathException extends Error {
  constructor(readonly error: MathError) {
    super(error.message)
  }
}
