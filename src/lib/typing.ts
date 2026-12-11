/** Extra pause after a character, so it reads like someone writing by hand. */
export function pauseAfter(ch: string): number {
  if (ch === '\n') return 420
  if ('.!?…'.includes(ch)) return 360
  if (',;:—'.includes(ch)) return 170
  return 0
}
