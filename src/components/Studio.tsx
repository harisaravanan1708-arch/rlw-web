import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Lock, MousePointer2, RotateCw } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import {
  DEFAULT_SPEC,
  MATERIALS,
  PALETTES,
  STEPS,
  UPGRADES,
  VEHICLES,
  describeSpec,
  materialOf,
  paletteOf,
  vehicleOf,
  type Spec,
  type UpgradeId,
} from '../data/configurator'
import { PHOTOS } from '../data/photos'
import { useEnquiry } from '../lib/enquiry-context'
import { CanvasBoundary } from './CanvasBoundary'

const SeatCanvas = lazy(() => import('./three/SeatCanvas'))

const reveal = {
  initial: { clipPath: 'circle(0% at 50% 0%)', opacity: 0.4 },
  animate: { clipPath: 'circle(150% at 50% 0%)', opacity: 1 },
  exit: { opacity: 0, transition: { duration: 0.12 } },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

function Option({ selected, onClick, children, label }: { selected: boolean; onClick: () => void; children: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={`group relative flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[0.98] ${selected ? 'border-crimson bg-crimson/[0.05] shadow-[0_0_0_1px_var(--color-crimson)]' : 'border-line bg-white hover:border-ink/30'}`}
    >
      {children}
      {selected && (
        <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-crimson text-white">
          <Check size={12} strokeWidth={3} aria-hidden />
        </span>
      )}
    </button>
  )
}

function Fallback() {
  return (
    <div className="absolute inset-0">
      <img src={PHOTOS.seats} alt="Diamond-quilted leather seats with contrast stitching" loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: '28% 45%' }} />
      <p className="glass absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-xs font-medium text-ink-soft">3D preview unavailable on this device</p>
    </div>
  )
}

export function Studio() {
  const [spec, setSpec] = useState<Spec>(DEFAULT_SPEC)
  const [step, setStep] = useState(0)
  const { openEnquiry } = useEnquiry()

  const update = (patch: Partial<Spec>) => setSpec((s) => ({ ...s, ...patch }))
  const toggleUpgrade = (id: UpgradeId) =>
    setSpec((s) => ({ ...s, upgrades: s.upgrades.includes(id) ? s.upgrades.filter((u) => u !== id) : [...s.upgrades, id] }))

  const palette = paletteOf(spec)
  const last = step === STEPS.length - 1

  return (
    <section id="studio" className="relative bg-mist py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow">3D Studio</p>
          <h2 className="mt-3 text-[clamp(1.9rem,4vw,3.2rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">Design your seat in four steps.</h2>
          <p className="mt-4 text-ink-soft">Pick the body style, material, colour and upgrades, and watch the seat change live. Lock the spec and we’ll quote it for your exact car.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="relative min-h-[22rem] overflow-hidden rounded-[1.75rem] border border-line bg-gradient-to-b from-white to-[#eceef1] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)] sm:min-h-[30rem] lg:min-h-[36rem]">
            <CanvasBoundary fallback={<Fallback />}>
              <Suspense fallback={<div className="absolute inset-0 grid place-items-center text-sm text-ink-soft">Loading 3D studio…</div>}>
                <SeatCanvas spec={spec} />
              </Suspense>
            </CanvasBoundary>

            <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2 text-xs font-semibold">
              {[vehicleOf(spec).label, materialOf(spec).label, `${palette.label} · ${palette.stitchLabel}`].map((chip) => (
                <motion.span key={chip} layout className="glass rounded-full border border-line px-3 py-1.5">{chip}</motion.span>
              ))}
            </div>
            <p className="glass pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft">
              <RotateCw size={13} aria-hidden /> <span className="hidden sm:inline">Drag to rotate · scroll continues the page</span>
              <MousePointer2 size={13} className="sm:hidden" aria-hidden /> <span className="sm:hidden">Swipe sideways to rotate</span>
            </p>
          </div>

          <div className="flex flex-col rounded-[1.75rem] border border-line bg-white p-5 shadow-sm sm:p-7">
            <ol className="mb-5 grid grid-cols-4 gap-2" aria-label="Configurator steps">
              {STEPS.map((label, i) => (
                <li key={label}>
                  <button type="button" onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined} className="w-full text-left">
                    <span className={`block h-1 rounded-full transition-colors ${i <= step ? 'bg-crimson' : 'bg-line'}`} />
                    <span className={`mt-2 block text-[0.7rem] font-semibold leading-tight ${i === step ? 'text-ink' : 'text-ink-soft/70'}`}>
                      <span className="tabular-nums">0{i + 1}</span> {label}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="relative min-h-[19rem] flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} {...reveal} className="grid content-start gap-2.5" data-step={step + 1}>
                  {step === 0 && (
                    <>
                      <h3 className="text-lg font-bold tracking-tight">Select vehicle type</h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {VEHICLES.map((v) => (
                          <Option key={v.id} label={v.label} selected={spec.vehicle === v.id} onClick={() => update({ vehicle: v.id })}>
                            <span><span className="block text-sm font-semibold">{v.label}</span><span className="block text-xs text-ink-soft">{v.note}</span></span>
                          </Option>
                        ))}
                      </div>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <h3 className="text-lg font-bold tracking-tight">Choose leather or fabric</h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {MATERIALS.map((m) => (
                          <Option key={m.id} label={m.label} selected={spec.material === m.id} onClick={() => update({ material: m.id })}>
                            <span className="h-10 w-10 shrink-0 rounded-xl border border-black/10" style={{ background: m.swatch }} aria-hidden />
                            <span><span className="block text-sm font-semibold leading-tight">{m.label}</span><span className="mt-0.5 block text-[0.7rem] leading-snug text-ink-soft">{m.note}</span></span>
                          </Option>
                        ))}
                      </div>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <h3 className="text-lg font-bold tracking-tight">Pick colour &amp; stitching</h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {PALETTES.map((p) => (
                          <Option key={p.id} label={`${p.label}, ${p.stitchLabel}`} selected={spec.palette === p.id} onClick={() => update({ palette: p.id })}>
                            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-black/10" style={{ background: `linear-gradient(135deg, ${p.main} 55%, ${p.bolster} 55%)` }} aria-hidden>
                              <span className="absolute inset-x-0 top-1/2 h-0 border-t-2 border-dashed" style={{ borderColor: p.stitch }} />
                            </span>
                            <span><span className="block text-sm font-semibold leading-tight">{p.label}</span><span className="mt-0.5 block text-[0.7rem] text-ink-soft">{p.stitchLabel}</span></span>
                          </Option>
                        ))}
                      </div>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      <h3 className="text-lg font-bold tracking-tight">Select upgrades <span className="text-sm font-medium text-ink-soft">(optional)</span></h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        {UPGRADES.map((u) => (
                          <Option key={u.id} label={u.label} selected={spec.upgrades.includes(u.id)} onClick={() => toggleUpgrade(u.id)}>
                            <span><span className="block pr-5 text-sm font-semibold leading-tight">{u.label}</span><span className="mt-0.5 block text-[0.7rem] text-ink-soft">{u.note}</span></span>
                          </Option>
                        ))}
                      </div>
                      <p className="text-xs text-ink-soft">Highlighted parts glow on the 3D model.</p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} aria-label="Previous step" className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line transition hover:border-ink disabled:opacity-30">
                <ArrowLeft size={18} />
              </button>
              {last ? (
                <button type="button" onClick={() => openEnquiry(describeSpec(spec), vehicleOf(spec).label)} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-crimson px-5 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(211,47,47,0.9)] transition hover:bg-crimson-deep active:scale-[0.98]">
                  <Lock size={16} aria-hidden /> Lock This Spec &amp; Enquire
                </button>
              ) : (
                <button type="button" onClick={() => setStep((s) => s + 1)} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-crimson active:scale-[0.98]">
                  Next: {STEPS[step + 1]} <ArrowRight size={16} aria-hidden />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
