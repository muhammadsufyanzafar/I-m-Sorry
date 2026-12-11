import { AnimatePresence, MotionConfig, motion, type Variants } from 'framer-motion'
import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { Background } from './components/Background'
import { FloatingHearts } from './components/FloatingHearts'
import { HeartCursor } from './components/HeartCursor'
import { SoundToggle } from './components/SoundToggle'
import { resolveStory } from './config/story'
import { usePointerField } from './hooks/usePointerField'
import { initAudio } from './lib/audio'
import { setHeartIntensity } from './lib/hearts'
import { StoryContext } from './lib/storyContext'
import { Screen1Scratch } from './screens/Screen1Scratch'
import { Screen2Hey } from './screens/Screen2Hey'
import { Screen3Hurt } from './screens/Screen3Hurt'
import { Screen4LittleThings } from './screens/Screen4LittleThings'
import { Screen5Forgive } from './screens/Screen5Forgive'
import { Screen6Letter } from './screens/Screen6Letter'
import { SCREENS, flowReducer, initialFlow } from './state'

/** Soft dissolve: blur + fade + slight scale; "replay" gets a little rewind spin. */
const screenVariants: Variants = {
  initial: (replay: boolean) =>
    replay
      ? { opacity: 0, rotate: 10, scale: 0.85, filter: 'blur(8px)', y: 0 }
      : { opacity: 0, y: 16, scale: 1, filter: 'blur(6px)' },
  enter: {
    opacity: 1,
    y: 0,
    rotate: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 220, damping: 24, opacity: { duration: 0.25 }, filter: { duration: 0.25 } },
  },
  exit: (replay: boolean) =>
    replay
      ? { opacity: 0, rotate: -10, scale: 0.85, filter: 'blur(8px)', transition: { duration: 0.35, ease: 'easeIn' } }
      : { opacity: 0, scale: 0.96, filter: 'blur(6px)', transition: { duration: 0.2, ease: 'easeIn' } },
}

export default function App() {
  const story = useMemo(() => resolveStory(window.location.search), [])
  const [state, dispatch] = useReducer(flowReducer, initialFlow)
  usePointerField()

  useEffect(
    () => initAudio(story.soundOnByDefault, { enabled: story.music, src: story.musicSrc, volume: story.musicVolume }),
    [story],
  )

  useEffect(() => {
    document.title = story.meta.title
    const root = document.documentElement.style
    const c = story.colors
    root.setProperty('--paper', c.paper)
    root.setProperty('--card', c.card)
    root.setProperty('--ink', c.ink)
    root.setProperty('--pink', c.pink)
    root.setProperty('--pink-deep', c.pinkDeep)
    root.setProperty('--peach', c.peach)
    root.setProperty('--lavender', c.lavender)
    root.setProperty('--lavender-deep', c.lavenderDeep)
    root.setProperty('--rose-tape', c.roseTape)
  }, [story])

  useEffect(() => {
    setHeartIntensity(state.screen === 'letter' ? 'high' : 'low')
  }, [state.screen])

  const next = useCallback(() => dispatch({ type: 'next' }), [])
  const replay = useCallback(() => dispatch({ type: 'replay' }), [])
  const index = SCREENS.indexOf(state.screen)

  let content
  switch (state.screen) {
    case 'scratch':
      content = <Screen1Scratch index={index} onNext={next} />
      break
    case 'hey':
      content = <Screen2Hey index={index} onNext={next} />
      break
    case 'hurt':
      content = <Screen3Hurt index={index} onNext={next} />
      break
    case 'littleThings':
      content = <Screen4LittleThings index={index} onNext={next} />
      break
    case 'forgive':
      content = <Screen5Forgive index={index} onNext={next} />
      break
    case 'letter':
      content = <Screen6Letter onReplay={replay} />
      break
  }

  return (
    <MotionConfig reducedMotion="user">
      <StoryContext value={story}>
        <Background />
        <SoundToggle />
        <main className="stage">
          <AnimatePresence mode="wait" custom={state.replaying}>
            <motion.section
              key={`${state.screen}-${state.round}`}
              className="screen"
              data-screen={state.screen}
              aria-label={`Part ${index + 1} of ${SCREENS.length}`}
              custom={state.replaying}
              variants={screenVariants}
              initial="initial"
              animate="enter"
              exit="exit"
            >
              {content}
            </motion.section>
          </AnimatePresence>
        </main>
        <FloatingHearts />
        <HeartCursor />
      </StoryContext>
    </MotionConfig>
  )
}
