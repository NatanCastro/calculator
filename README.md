# Calculator

A calculator built with Vue 3, TypeScript and Vite. Expressions are evaluated by a small
hand-written tokenizer, recursive descent parser and evaluator in [`src/math`](src/math).

## Features

- `+ - * /`, `mod` (floored), `%` (`a % b` = a/100 × b), `^` (right associative) and parentheses
- `√`: `√16` is the square root; `3√27` is the cube root of 27 (index on the left, as in ∛27)
- Negative numbers (`-5`, `2 * -3`), `π`, and implicit multiplication (`2π`, `2(3+1)`)
- After `enter`, typing an operator keeps calculating from the result; typing a digit starts over
- Clear errors in the display (division by zero, missing parenthesis, …)
- Keyboard: digits, `, .`, `+ - * / ^ % ( )`, `Enter`/`=`, `Backspace`, `Esc` (clear),
  `p` (π), `r` (√), `m` (mod)

## Scripts

```bash
pnpm install
pnpm dev      # development server
pnpm test     # unit tests (Vitest)
pnpm lint     # ESLint
pnpm build    # type check and production build
```
