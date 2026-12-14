import { MathException, mathError } from "./error"
import type { ASTNode } from "./parser"
import { MathOperatorType } from "./tokenizer"

function fail(message: string, position: number): never {
  throw new MathException(mathError(message, position))
}

/** n-th root of x; odd roots of negative numbers stay real (∛-8 = -2). */
function nthRoot(x: number, n: number, position: number): number {
  if (n === 0) {
    fail("O índice da raiz não pode ser zero", position)
  }
  if (x >= 0) {
    return Math.pow(x, 1 / n)
  }
  if (Number.isInteger(n) && Math.abs(n) % 2 === 1) {
    return -Math.pow(-x, 1 / n)
  }
  return fail("Raiz par de número negativo", position)
}

function apply(node: ASTNode): number {
  switch (node.kind) {
    case "number":
      return node.value
    case "unary": {
      const operand = evaluate(node.operand)
      switch (node.type) {
        case MathOperatorType.Sum:
          return operand
        case MathOperatorType.Subtract:
          return -operand
        case MathOperatorType.Root:
          return nthRoot(operand, 2, node.position)
      }
      break
    }
    case "binary": {
      const left = evaluate(node.left)
      const right = evaluate(node.right)
      switch (node.type) {
        case MathOperatorType.Sum:
          return left + right
        case MathOperatorType.Subtract:
          return left - right
        case MathOperatorType.Multiply:
          return left * right
        case MathOperatorType.Divide:
          return right === 0 ? fail("Não é possível dividir por zero", node.position) : left / right
        case MathOperatorType.Mod:
          // Floored modulo: the result has the sign of the divisor.
          return right === 0
            ? fail("Não é possível dividir por zero", node.position)
            : left - Math.floor(left / right) * right
        case MathOperatorType.Percent:
          return (left / 100) * right
        case MathOperatorType.Exponent:
          return Math.pow(left, right)
        case MathOperatorType.Root:
          // The index comes first: 3 √ 27 is the cube root of 27.
          return nthRoot(right, left, node.position)
      }
    }
  }
  throw new Error("Unknown operation")
}

export function evaluate(node: ASTNode): number {
  const value = apply(node)
  if (Number.isNaN(value)) {
    fail("Resultado indefinido", node.position)
  }
  if (!Number.isFinite(value)) {
    fail("Resultado grande demais", node.position)
  }
  return value
}
