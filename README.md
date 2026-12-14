# Calculadora

Uma calculadora feita com Vue 3, TypeScript e Vite. As expressões são avaliadas por um
tokenizador, um parser de descida recursiva e um avaliador escritos à mão, em [`src/math`](src/math).

## Funcionalidades

- `+ - * /`, `mod` (resto com divisão arredondada para baixo), `%` (`a % b` = a/100 × b),
  `^` (associativo à direita) e parênteses
- `√`: `√16` é a raiz quadrada; `3√27` é a raiz cúbica de 27 (índice à esquerda, como em ∛27)
- Números negativos (`-5`, `2 * -3`), `π` e multiplicação implícita (`2π`, `2(3+1)`)
- Depois do `enter`, um operador continua a conta a partir do resultado; um dígito começa outra
- Mensagens de erro claras no visor (divisão por zero, parêntese sem fechar, …)
- Teclado: dígitos, `, .`, `+ - * / ^ % ( )`, `Enter`/`=`, `Backspace`, `Esc` (limpar),
  `p` (π), `r` (√), `m` (mod)

## Scripts

```bash
pnpm install
pnpm dev      # servidor de desenvolvimento
pnpm test     # testes unitários (Vitest)
pnpm lint     # ESLint
pnpm build    # checagem de tipos e build de produção
```
