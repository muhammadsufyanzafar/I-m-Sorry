export const SCREENS = ['scratch', 'hey', 'hurt', 'littleThings', 'forgive', 'letter'] as const
export type Screen = (typeof SCREENS)[number]

export interface FlowState {
  screen: Screen
  /** Increments on every replay so screens remount fresh. */
  round: number
  /** True while the "rewind" transition back to the start is playing. */
  replaying: boolean
}

export type FlowAction = { type: 'next' } | { type: 'goto'; screen: Screen } | { type: 'replay' }

export const initialFlow: FlowState = { screen: 'scratch', round: 0, replaying: false }

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case 'next': {
      const i = SCREENS.indexOf(state.screen)
      if (i >= SCREENS.length - 1) return state
      return { ...state, screen: SCREENS[i + 1], replaying: false }
    }
    case 'goto':
      return { ...state, screen: action.screen, replaying: false }
    case 'replay':
      return { screen: 'scratch', round: state.round + 1, replaying: true }
    default:
      return state
  }
}
