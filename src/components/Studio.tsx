import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DEFAULT_SPEC, PARTS, describeSpec, materialById, paletteById, partOf, vehicleOf, type PartChoice, type PartId, type Spec, type VehicleId } from '../data/configurator'
import { useEnquiry } from '../lib/enquiry-context'
import { gsap, ScrollTrigger, scrollToY } from '../lib/motion'
import { hotspotOf } from '../data/rlwHotspots'
import { CarShowcase } from './CarShowcase'
import { PartPanel } from './PartPanel'

export function Studio() {
  const [spec, setSpec] = useState<Spec>(DEFAULT_SPEC)
  const [focus, setFocus] = useState<PartId | null>(null)
  const [detail, setDetail] = useState<PartId | null>(null)
  const { openEnquiry } = useEnquiry()

  const section = useRef<HTMLElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const focusRef = useRef<PartId | null>(null)
  const lock = useRef(false)
  const detailRef = useRef<PartId | null>(null)
  focusRef.current = focus
  detailRef.current = detail

  // Desktop: the section pins and scroll scrubs through the five zones. Elsewhere the zones are click or tap only.
  useLayoutEffect(() => {
    const el = section.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (min-height: 760px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 0.8 * PARTS.length)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (lock.current || detailRef.current) return
          const idx = Math.min(PARTS.length, Math.floor(self.progress * (PARTS.length + 1))) - 1
          const next = idx < 0 ? null : PARTS[idx].id
          if (next !== focusRef.current) setFocus(next)
        },
      })
      trigger.current = st
      return () => {
        st.kill()
        trigger.current = null
      }
    })
    return () => mm.revert()
  }, [])

  const choose = useCallback((id: PartId | null) => {
    setFocus(id)
    setDetail((d) => (d === id ? d : null))
    const st = trigger.current
    if (!st) return
    const idx = id ? PARTS.findIndex((p) => p.id === id) : -1
    const span = st.end - st.start
    lock.current = true
    scrollToY(st.start + ((idx + 1.5) / (PARTS.length + 1)) * span)
    window.setTimeout(() => { lock.current = false }, 1500)
  }, [])

  // Escape steps back one level: the detail view first, then the zone focus.
  useEffect(() => {
    if (!focus && !detail) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (detailRef.current) setDetail(null)
      else choose(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focus, detail, choose])

  const openDetail = (id: PartId) => {
    setFocus(id)
    setDetail(id)
  }
  const enquireWork = (id: PartId) => {
    const choice = spec.parts[id]
    const how = choice.on ? ` (${materialById(choice.material).label}, ${paletteById(choice.palette).label})` : ''
    openEnquiry(`Work enquiry: ${hotspotOf(id).title}${how} | Vehicle: ${vehicleOf(spec).label} | Zone: ${partOf(id).short}`, vehicleOf(spec).label)
  }

  const setVehicle = (vehicle: VehicleId) => setSpec((s) => ({ ...s, vehicle }))
  const setPart = (id: PartId, patch: Partial<PartChoice>) => setSpec((s) => ({ ...s, parts: { ...s.parts, [id]: { ...s.parts[id], ...patch } } }))

  const idx = focus ? PARTS.findIndex((p) => p.id === focus) + 1 : 0

  return (
    <section ref={section} id="studio" className="on-dark relative bg-obsidian">
      <div className="mx-auto flex max-w-[1500px] flex-col justify-center px-5 py-10 sm:px-8 md:py-14 lg:min-h-[100svh] lg:pb-6 lg:pt-16">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 lg:mb-4">
          <div className="max-w-2xl">
            <p className="eyebrow">The part explorer</p>
            <h2 className="mt-2 text-[clamp(1.5rem,3vw,2.25rem)] font-bold leading-[1.02] tracking-[-0.03em]">Full car, exploded by work.</h2>
          </div>
          <p className="max-w-sm text-sm text-chrome/80">
            Hover a number to preview the work, click it to see the job up close. The full car stays on the stage while you choose the material, colour and stitch.
            <span className="ml-2 hidden font-display text-[0.65rem] uppercase tracking-[0.28em] text-white lg:inline" aria-live="polite">
              {idx ? `Zone 0${idx} / 0${PARTS.length}` : 'Overview'}
            </span>
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(340px,1fr)] lg:items-center">
          <CarShowcase spec={spec} focus={focus} detail={detail} onOpen={openDetail} onClose={() => setDetail(null)} onEnquire={enquireWork} />
          <PartPanel spec={spec} focus={focus} onFocus={choose} onVehicle={setVehicle} onPart={setPart} onLock={() => openEnquiry(describeSpec(spec), vehicleOf(spec).label)} />
        </div>
      </div>
    </section>
  )
}
