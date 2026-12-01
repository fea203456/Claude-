const FIGURINES: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' }

/** SAN с фигурками: Nf3 → ♘f3. */
export function figurine(san: string): string {
  return san.replace(/^[KQRBN]/, (p) => FIGURINES[p]).replace(/=([QRBN])/, (_, p: string) => '=' + FIGURINES[p])
}
