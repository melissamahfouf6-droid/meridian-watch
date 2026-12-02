import { create } from 'zustand'

export type CaseFinish = 'titanium' | 'rose-gold' | 'ceramic'
export type DialTone = 'ivory' | 'obsidian' | 'navy' | 'forest'
export type StrapKind = 'alligator' | 'rubber' | 'bracelet'

type ConfiguratorState = {
  caseFinish: CaseFinish
  dial: DialTone
  strap: StrapKind
  section: number
  studio: boolean
  mobile: boolean
  debug: boolean
  fps: number
  calls: number
  setCase: (finish: CaseFinish) => void
  setDial: (dial: DialTone) => void
  setStrap: (strap: StrapKind) => void
  setScrollState: (section: number, studio: boolean) => void
  setMobile: (mobile: boolean) => void
  toggleDebug: () => void
  setStats: (fps: number, calls: number) => void
}

export const useConfigurator = create<ConfiguratorState>((set) => ({
  caseFinish: 'titanium',
  dial: 'ivory',
  strap: 'alligator',
  section: 0,
  studio: false,
  mobile: false,
  debug: false,
  fps: 0,
  calls: 0,
  setCase: (caseFinish) => set({ caseFinish }),
  setDial: (dial) => set({ dial }),
  setStrap: (strap) => set({ strap }),
  setScrollState: (section, studio) =>
    set((state) => (state.section === section && state.studio === studio ? state : { section, studio })),
  setMobile: (mobile) => set((state) => (state.mobile === mobile ? state : { mobile })),
  toggleDebug: () => set((state) => ({ debug: !state.debug })),
  setStats: (fps, calls) => set({ fps, calls }),
}))
