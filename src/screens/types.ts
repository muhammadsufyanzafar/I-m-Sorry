export interface ScreenProps {
  /** Position in the story (0–5), used by the progress dots. */
  index: number
  onNext: () => void
}
