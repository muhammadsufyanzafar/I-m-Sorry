import { createContext, useContext } from 'react'
import { story, type Story } from '../config/story'

export const StoryContext = createContext<Story>(story)

export const useStory = () => useContext(StoryContext)
