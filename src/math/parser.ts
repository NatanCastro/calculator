import { MathException, mathError } from "./error"
import { MathOperatorType, type MathOperator, type MathToken } from "./tokenizer"

export type UnaryOperatorType = MathOperatorType.Sum | MathOperatorType.Subtract | MathOperatorType.Root

export type ASTNode =
  | { kind: "number"; value: number; position: number }
  | { kind: "unary"; type: UnaryOperatorType; operand: ASTNode; position: number }
  | { kind: "binary"; type: MathOperatorType; left: ASTNode; right: ASTNode; position: number }

/*
 * Recursive descent parser. From lowest to highest precedence:
 *
 *   expression := term (("+" | "-") term)*
 *   term       := percent (("*" | "/" | "mod") percent | percent)*   (juxtaposition multiplies: 2π, 2(3))
 *   percent    := unary ("%" unary)*                                  (a % b = a/100 * b)
 *   unary      := ("-" | "+" | "√") unary | power                     (prefix √ = square root)
 *   power      := primary (("^" | "√") unary)?                        (right associative; n √ x = n-th root of x)
 *   primary    := number | "(" expression ")"
 */
export function parse(tokens: MathToken[]): ASTNode {
  let index = 0
  const last = tokens[tokens.length - 1]
  const endPosition = last ? last.position + last.text.length : 0

  const peek = (): MathToken | undefined => tokens[index]

  function matchOperator(...types: MathOperatorType[]): MathOperator | undefined {
    const token = peek()
    if (token?.id === "operator" && types.includes(token.type)) {
      index++
      return token
    }
    return undefined
  }

  function binaryLevel(next: () => ASTNode, ...types: MathOperatorType[]): ASTNode {
    let left = next()
    for (let operator = matchOperator(...types); operator; operator = matchOperator(...types)) {
      left = { kind: "binary", type: operator.type, left, right: next(), position: operator.position }
    }
    return left
  }

  const expression = (): ASTNode =>
    binaryLevel(term, MathOperatorType.Sum, MathOperatorType.Subtract)

  function term(): ASTNode {
    let left = percent()
    for (;;) {
      const operator = matchOperator(MathOperatorType.Multiply, MathOperatorType.Divide, MathOperatorType.Mod)
      const token = peek()
      if (operator) {
        left = { kind: "binary", type: operator.type, left, right: percent(), position: operator.position }
      } else if (token && (token.id === "number" || token.id === "open")) {
        left = { kind: "binary", type: MathOperatorType.Multiply, left, right: percent(), position: token.position }
      } else {
        return left
      }
    }
  }

  const percent = (): ASTNode => binaryLevel(unary, MathOperatorType.Percent)

  function unary(): ASTNode {
    const operator = matchOperator(MathOperatorType.Subtract, MathOperatorType.Sum, MathOperatorType.Root)
    if (operator) {
      const type = operator.type as UnaryOperatorType
      return { kind: "unary", type, operand: unary(), position: operator.position }
    }
    return power()
  }

  function power(): ASTNode {
    const base = primary()
    const operator = matchOperator(MathOperatorType.Exponent, MathOperatorType.Root)
    if (!operator) {
      return base
    }
    return { kind: "binary", type: operator.type, left: base, right: unary(), position: operator.position }
  }

  function primary(): ASTNode {
    const token = peek()
    if (token?.id === "number") {
      index++
      return { kind: "number", value: token.value, position: token.position }
    }
    if (token?.id === "open") {
      index++
      const inner = expression()
      if (peek()?.id !== "close") {
        throw new MathException(mathError("Faltou fechar o parêntese", token.position))
      }
      index++
      return inner
    }
    throw new MathException(mathError("Faltou um número", token?.position ?? endPosition))
  }

  if (tokens.length === 0) {
    throw new MathException(mathError("Expressão vazia", 0))
  }
  const ast = expression()
  const leftover = peek()
  if (leftover) {
    throw new MathException(mathError(`Símbolo inesperado: ${leftover.text}`, leftover.position))
  }
  return ast
}
