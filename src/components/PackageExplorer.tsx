import { useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { PACKAGES, PRICE_FOOTNOTE, formatINR, getPackage, type PackageId } from '../lib/brand'
import { EASE_OUT, fadeUp, inViewOnce, stagger } from '../lib/motion'
import { SceneStage } from './canvas/SceneStage'
import { CarBlueprint } from './CarBlueprint'
import { useDragYaw } from './useDragYaw'
import type { FinishId } from '../lib/brand'

export function PackageExplorer({
  finish,
  selected,
  onBook,
}: {
  finish: FinishId
  selected: PackageId | null
  onBook: (id: PackageId) => void
}) {
  const reduced = !!useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { margin: '150px 0px 150px 0px' })
  const drag = useDragYaw()
  const [activeId, setActiveId] = useState<PackageId>('seat-floor')
  const active = getPackage(activeId)!

  return (
    <section id="packages" className="relative bg-studio py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <motion.header
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={inViewOnce}
          className="grid gap-6 border-b border-[rgba(15,23,42,0.08)] pb-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <motion.p variants={fadeUp} className="hud text-copper-ink">
              04 — Studio Package Explorer
            </motion.p>
            <motion.h2 variants={fadeUp} className="display mt-5 text-[clamp(2.2rem,5vw,4.4rem)] text-ink">
              Six kits.
              <br />
              <span className="text-muted">One cabin, zone by zone.</span>
            </motion.h2>
          </div>
          <motion.p variants={fadeUp} className="self-end text-[15px] leading-relaxed text-muted lg:col-span-5">
            Pick a kit from the list and the cabin turns to show its zone, with the layers we replace pulled apart. Prices
            are transparent kit prices.
          </motion.p>
        </motion.header>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* ------- sticky 3D stage ------- */}
          <div className="sticky top-[72px] z-20 -mx-5 bg-studio px-5 pb-3 md:-mx-8 md:px-8 lg:top-24 lg:col-span-7 lg:mx-0 lg:self-start lg:bg-transparent lg:px-0 lg:pb-0">
            <div
              ref={stageRef}
              data-cursor="DRAG 3D"
              {...drag.handlers}
              className="relative h-[44svh] overflow-hidden rounded-[4px] border border-[rgba(15,23,42,0.1)] bg-obsidian lg:h-[calc(100svh-8rem)]"
            >
              <SceneStage
                mode="explorer"
                finish={finish}
                focus={active.zone}
                pinLabel={active.zoneLabel}
                dragYaw={drag.yaw}
                active={inView}
                reducedMotion={reduced}
                fallback={
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CarBlueprint finish={finish} className="h-auto w-[96%]" />
                  </div>
                }
              />

              {/* corner registration marks */}
              {['left-3 top-3 border-l border-t', 'right-3 top-3 border-r border-t', 'left-3 bottom-3 border-l border-b', 'right-3 bottom-3 border-r border-b'].map((c) => (
                <span key={c} aria-hidden className={`pointer-events-none absolute h-4 w-4 border-copper/60 ${c}`} />
              ))}

              {/* live spec overlay */}
              {/* Cross-fade (not "wait"): the new price must show at once, even on a busy main thread. */}
              <AnimatePresence initial={false}>
                <motion.div
                  key={active.id}
                  data-pkg={active.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: reduced ? 0 : 0.2 } }}
                  transition={{ duration: reduced ? 0 : 0.4, ease: EASE_OUT }}
                  className="pointer-events-none absolute inset-0"
                >
                  <div className="absolute left-5 top-5 flex items-center gap-2">
                    <span className="hud rounded-full bg-crimson px-2.5 py-1 text-[10px] font-semibold text-white">
                      Zone {active.index}
                    </span>
                    <span className="hud hidden text-[10px] text-ink sm:inline">{active.zoneLabel}</span>
                  </div>
                  <div className="glass absolute right-5 top-5 rounded-xl px-4 py-3 text-right">
                    <p className="hud text-[9.5px] text-muted">Kit price</p>
                    <p className="font-display text-[26px] font-bold leading-none tracking-[-0.03em] text-ink md:text-[30px]">
                      {formatINR(active.price)}
                    </p>
                  </div>
                  <div className="absolute bottom-5 left-5 right-5 hidden items-end justify-between gap-4 sm:flex">
                    <ul className="glass max-w-[340px] rounded-xl px-4 py-3">
                      <li className="hud mb-1.5 text-[9.5px] text-copper-ink">{active.items} Items in kit</li>
                      {active.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 py-0.5 text-[12.5px] leading-snug text-ink/90">
                          <span className="mt-[7px] h-px w-3 shrink-0 bg-copper" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <span className="hud shrink-0 text-[9.5px] text-muted">Drag to inspect</span>
                  </div>
                  <span className="hud absolute bottom-4 left-5 rounded-full bg-obsidian/80 px-2.5 py-1 text-[10px] text-copper-ink ring-1 ring-copper/40 sm:hidden">
                    {active.items} Items
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ------- package list ------- */}
          <div className="lg:col-span-5">
            <LayoutGroup>
              <ol className="border-t border-[rgba(15,23,42,0.1)]" aria-label="Studio packages">
                {PACKAGES.map((pkg) => {
                  const on = pkg.id === activeId
                  const booked = pkg.id === selected
                  return (
                    <li
                      key={pkg.id}
                      data-cursor="INSPECT KIT"
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setActiveId(pkg.id)}
                      className="relative border-b border-[rgba(15,23,42,0.1)]"
                    >
                      {on && (
                        <motion.span
                          layoutId="pkg-rail"
                          className="absolute inset-y-0 left-0 w-[2px] bg-copper"
                          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                        />
                      )}
                      <button
                        onClick={() => setActiveId(pkg.id)}
                        onFocus={() => setActiveId(pkg.id)}
                        aria-expanded={on}
                        className="grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 py-5 pl-5 pr-1 text-left"
                      >
                        <span className={`hud text-[11px] ${on ? 'text-copper-ink' : 'text-muted'}`}>{pkg.index}</span>
                        <span>
                          <span
                            className={`block font-display font-semibold leading-tight tracking-[-0.02em] transition-colors ${
                              on ? 'text-ink' : 'text-ink/70'
                            } ${pkg.flagship ? 'text-[21px] md:text-[23px]' : 'text-[17px] md:text-[18px]'}`}
                          >
                            {pkg.name}
                          </span>
                          <span className="hud mt-1.5 flex flex-wrap gap-x-3 text-[9.5px] text-muted">
                            <span>{pkg.zoneLabel}</span>
                            <span>{pkg.items} Items</span>
                            {pkg.flagship && <span className="text-copper-ink">Flagship</span>}
                            {booked && <span className="text-[#a50d26]">In your quote</span>}
                          </span>
                        </span>
                        <span
                          className={`font-display text-[18px] font-semibold tracking-[-0.02em] tabular-nums ${
                            on ? 'text-copper-ink' : 'text-ink/80'
                          }`}
                        >
                          {formatINR(pkg.price)}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reduced ? 0 : 0.4, ease: EASE_OUT }}
                            className="overflow-hidden"
                          >
                            <div className="pb-6 pl-[4.25rem] pr-1">
                              <ul className="space-y-1.5">
                                {pkg.highlights.map((h) => (
                                  <li key={h} className="flex items-start gap-2.5 text-[14px] leading-snug text-muted">
                                    <span className="mt-[9px] h-px w-3 shrink-0 bg-copper/70" />
                                    {h}
                                  </li>
                                ))}
                              </ul>
                              <button
                                onClick={() => onBook(pkg.id)}
                                className="group mt-5 inline-flex items-center gap-3 rounded-full bg-crimson px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-crimson-deep"
                              >
                                Book This Package · {formatINR(pkg.price)}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  )
                })}
              </ol>
            </LayoutGroup>
            <p className="mt-5 text-[12.5px] text-muted">* {PRICE_FOOTNOTE}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
