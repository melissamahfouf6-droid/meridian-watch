import { ScrollTrigger } from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { isStudio } from '../scene/cameraPath.ts'
import { CASE_FINISHES, DIAL_TONES, STRAPS } from '../scene/materials.ts'
import { scrollProgress } from '../store/scroll.ts'
import {
  useConfigurator,
  type CaseFinish,
  type DialTone,
  type StrapKind,
} from '../store/useConfigurator.ts'

gsap.registerPlugin(ScrollTrigger)

const CHAPTERS = [
  {
    kicker: '01  —  Reveal',
    title: 'A case, before it is worn.',
    body: 'Meridian opens on the full piece. Brushed metal, a sapphire face, and a strap that has not been decided yet.',
  },
  {
    kicker: '02  —  Calibre',
    title: 'Close enough to read the minute.',
    body: 'The camera settles on the dial. The hands keep civil time while the tone underneath them changes.',
  },
  {
    kicker: '03  —  Profile',
    title: 'Thickness, seen from the side.',
    body: 'Bezel, crown, and lug read as one contour. The case is nine millimetres of a decision.',
  },
  {
    kicker: '04  —  Studio',
    title: 'Turn it in the light.',
    body: 'Drag to orbit. Case, dial, and strap stay live while you move around the piece.',
  },
]

export function Interface({ ready }: { ready: boolean }) {
  const storyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const context = gsap.context(() => {
      ScrollTrigger.create({
        trigger: storyRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduced ? true : 0.65,
        onUpdate: (self) => {
          scrollProgress.current = self.progress
          const section = Math.min(3, Math.floor(self.progress * 3.999))
          useConfigurator.getState().setScrollState(section, isStudio(self.progress))
        },
      })
    }, storyRef)
    return () => context.revert()
  }, [])

  return (
    <>
      <Header />
      <div ref={storyRef} className="pointer-events-none relative z-10">
        {CHAPTERS.map((chapter) => (
          <section
            key={chapter.kicker}
            className="flex h-screen items-start px-5 pt-24 md:w-[min(34vw,28rem)] md:items-center md:px-10 md:pt-0"
          >
            <div className="max-w-sm max-sm:rounded-2xl max-sm:bg-[#100e0c]/72 max-sm:p-3 max-sm:backdrop-blur-sm">
              <p className="text-[11px] tracking-[0.28em] text-ivory/55 uppercase">{chapter.kicker}</p>
              <h2 className="mt-3 font-serif text-4xl leading-none text-ivory md:text-5xl">{chapter.title}</h2>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">{chapter.body}</p>
            </div>
          </section>
        ))}
      </div>
      <Configurator />
      <DebugReadout />
      <Loader ready={ready} />
    </>
  )
}

function Header() {
  const debug = useConfigurator((state) => state.debug)
  const toggleDebug = useConfigurator((state) => state.toggleDebug)
  const section = useConfigurator((state) => state.section)

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between px-5 py-5 md:px-8">
      <div>
        <p className="font-serif text-[1.7rem] leading-none tracking-wide">Meridian</p>
        <p className="mt-1 text-[11px] tracking-[0.32em] text-ivory/50 uppercase">Atelier 07</p>
      </div>
      <div className="flex items-center gap-4">
        <p className="hidden text-[11px] tracking-[0.22em] text-ivory/45 uppercase sm:block">
          {String(section + 1).padStart(2, '0')} / 04
        </p>
        <button
          type="button"
          onClick={toggleDebug}
          className="pointer-events-auto rounded-full border border-ivory/20 px-3 py-1.5 text-[11px] tracking-[0.16em] text-ivory/80 uppercase hover:border-ivory/50"
        >
          {debug ? 'Hide budget' : 'Frame budget'}
        </button>
      </div>
    </header>
  )
}

function Configurator() {
  const caseFinish = useConfigurator((state) => state.caseFinish)
  const dial = useConfigurator((state) => state.dial)
  const strap = useConfigurator((state) => state.strap)
  const setCase = useConfigurator((state) => state.setCase)
  const setDial = useConfigurator((state) => state.setDial)
  const setStrap = useConfigurator((state) => state.setStrap)

  return (
    <aside className="pointer-events-auto fixed inset-x-0 bottom-0 z-20 px-3 pb-3 md:px-6 md:pb-5">
      <div className="mx-auto grid max-w-5xl grid-cols-3 gap-3 rounded-2xl border border-ivory/15 bg-[#141210]/78 p-3 backdrop-blur-md md:gap-4 md:p-5">
        <Swatches
          label="Case"
          value={caseFinish}
          options={(Object.keys(CASE_FINISHES) as CaseFinish[]).map((id) => ({
            id,
            label: CASE_FINISHES[id].label,
            swatch: CASE_FINISHES[id].swatch,
          }))}
          onChange={setCase}
        />
        <Swatches
          label="Dial"
          value={dial}
          options={(Object.keys(DIAL_TONES) as DialTone[]).map((id) => ({
            id,
            label: DIAL_TONES[id].label,
            swatch: DIAL_TONES[id].swatch,
          }))}
          onChange={setDial}
        />
        <Swatches
          label="Strap"
          value={strap}
          options={(Object.keys(STRAPS) as StrapKind[]).map((id) => ({
            id,
            label: STRAPS[id].label,
            swatch: STRAPS[id].swatch,
          }))}
          onChange={setStrap}
        />
      </div>
    </aside>
  )
}

function Swatches<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string; swatch: string }[]
  onChange: (id: T) => void
}) {
  return (
    <div>
      <p className="text-[11px] tracking-[0.22em] text-ivory/45 uppercase">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              aria-label={option.label}
              onClick={() => onChange(option.id)}
              className={`flex items-center gap-2 rounded-full border px-2 py-1.5 text-left text-xs sm:px-2.5 ${
                selected ? 'border-ivory/70 text-ivory' : 'border-ivory/15 text-ivory/70 hover:border-ivory/40'
              }`}
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/30"
                style={{ background: option.swatch }}
              />
              <span className="hidden sm:inline">{option.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DebugReadout() {
  const debug = useConfigurator((state) => state.debug)
  const fps = useConfigurator((state) => state.fps)
  const calls = useConfigurator((state) => state.calls)
  if (!debug) return null
  return (
    <p className="pointer-events-none fixed top-16 right-5 z-20 font-mono text-xs text-ivory/80 md:right-8">
      {fps > 0 ? `${fps} fps · ${calls} draws` : 'sampling'}
    </p>
  )
}

function Loader({ ready }: { ready: boolean }) {
  const [hold, setHold] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setHold(false), 700)
    return () => window.clearTimeout(id)
  }, [])
  const visible = !ready || hold
  return (
    <div
      className={`fixed inset-0 z-30 flex items-end bg-[#100e0c] px-8 pb-16 transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!visible}
    >
      <div>
        <p className="font-serif text-5xl">Meridian</p>
        <p className="mt-3 text-[11px] tracking-[0.32em] text-ivory/55 uppercase">Setting the case</p>
      </div>
    </div>
  )
}
