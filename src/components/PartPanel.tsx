import { AnimatePresence, motion } from 'framer-motion'
import { Check, Loader2, Lock } from 'lucide-react'
import {
  MATERIALS,
  PALETTES,
  PARTS,
  VEHICLES,
  materialById,
  paletteById,
  partOf,
  selectedParts,
  type MaterialId,
  type PaletteId,
  type PartChoice,
  type PartId,
  type Spec,
  type VehicleId,
} from '../data/configurator'
import { DETAIL_FRAMES } from '../data/configuratorMedia'
import { useCabinPhoto } from '../lib/useCabinPhoto'

interface Props {
  spec: Spec
  focus: PartId | null
  onFocus: (id: PartId | null) => void
  onVehicle: (v: VehicleId) => void
  onPart: (id: PartId, patch: Partial<PartChoice>) => void
  onLock: () => void
}

function Detail({ spec, id }: { spec: Spec; id: PartId }) {
  const c = spec.parts[id]
  const frame = DETAIL_FRAMES[id]
  const { url, busy } = useCabinPhoto(spec.vehicle, id, c.material, c.palette)
  const src = frame.fixed ?? url
  const [px, py] = frame.position.split(' ').map((v) => parseFloat(v))
  return (
    <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-obsidian">
      <AnimatePresence initial={false}>
        <motion.img
          key={src}
          src={src}
          alt={`${partOf(id).short} in ${materialById(c.material).label}, ${paletteById(c.palette).label}`}
          draggable={false}
          initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0.5 }}
          animate={{ clipPath: 'circle(150% at 50% 50%)', opacity: 1 }}
          exit={{ opacity: 0, transition: { delay: 0.6, duration: 0.1 } }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: frame.position, transform: `scale(${frame.zoom})`, transformOrigin: `${px}% ${py}%` }}
        />
      </AnimatePresence>
      {busy && !frame.fixed && (
        <span role="status" className="glass-dark absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.62rem] font-medium text-white">
          <Loader2 size={11} className="animate-spin" aria-hidden /> Tailoring preview
        </span>
      )}
      <span className="glass-dark absolute bottom-2 left-2 rounded-full px-2.5 py-1 text-[0.62rem] font-medium text-chrome">Reference preview</span>
    </div>
  )
}

export function PartPanel({ spec, focus, onFocus, onVehicle, onPart, onLock }: Props) {
  const chosen = selectedParts(spec)

  return (
    <aside className="flex max-h-none flex-col rounded-[1.5rem] bg-white p-4 text-ink shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)] md:p-5 lg:max-h-[calc(100svh-8.5rem)]" aria-label="Spec options">
      <div className="min-h-0 flex-1 overflow-y-auto pr-1" data-lenis-prevent>
        <p className="eyebrow">Your vehicle</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Vehicle type">
          {VEHICLES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onVehicle(v.id)}
              aria-pressed={spec.vehicle === v.id}
              className={`whitespace-nowrap rounded-lg border px-2 py-2 text-center text-[12px] font-semibold transition ${spec.vehicle === v.id ? 'border-gold bg-gold text-on-gold' : 'border-line bg-white text-ink-soft hover:border-ink/40 hover:text-ink'}`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <p className="eyebrow mt-4">Parts we work on</p>
        <ul className="mt-2.5 grid gap-1.5">
          {PARTS.map((p, i) => {
            const c = spec.parts[p.id]
            const open = focus === p.id
            return (
              <li key={p.id} className={`rounded-xl border transition-colors ${open ? 'border-gold' : 'border-line'}`}>
                <div className="flex items-center gap-2 pr-2.5">
                  <button
                    type="button"
                    onClick={() => onFocus(open ? null : p.id)}
                    aria-expanded={open}
                    data-part={p.id}
                    className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2.5 text-left"
                  >
                    <span className="font-display text-[0.62rem] font-semibold tracking-[0.2em] text-ink-soft">0{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold leading-tight">{p.label}</span>
                      <span className="block truncate text-[0.7rem] leading-tight text-ink-soft">{c.on ? `${materialById(c.material).label} · ${paletteById(c.palette).label}` : p.note}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={c.on}
                    aria-label={`Include ${p.label}`}
                    data-switch={p.id}
                    onClick={() => onPart(p.id, { on: !c.on })}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${c.on ? 'bg-gold' : 'bg-line'}`}
                  >
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${c.on ? 'left-[1.125rem]' : 'left-0.5'}`} />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-3 px-3 pb-3">
                        <Detail spec={spec} id={p.id} />
                        <div>
                          <p className="eyebrow mb-1.5">Material</p>
                          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={`${p.short} material`}>
                            {MATERIALS.filter((m) => p.materials.includes(m.id)).map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                aria-pressed={c.material === m.id}
                                onClick={() => onPart(p.id, { material: m.id as MaterialId, on: true })}
                                className={`flex h-10 items-center gap-2 rounded-lg border px-2 text-left text-[0.74rem] font-semibold transition ${c.material === m.id ? 'border-ink bg-sculpt' : 'border-line hover:border-ink/40'}`}
                              >
                                <span className="h-5 w-5 shrink-0 rounded-md border border-black/10" style={{ background: m.swatch }} aria-hidden />
                                <span className="truncate">{m.label}</span>
                                {c.material === m.id && <Check size={13} className="ml-auto shrink-0" aria-hidden />}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="eyebrow mb-1.5">Colour &amp; stitch</p>
                          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={`${p.short} colour`}>
                            {PALETTES.map((pal) => (
                              <button
                                key={pal.id}
                                type="button"
                                aria-pressed={c.palette === pal.id}
                                aria-label={`${pal.label}, ${pal.stitchLabel}`}
                                onClick={() => onPart(p.id, { palette: pal.id as PaletteId, on: true })}
                                className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-1.5 transition ${c.palette === pal.id ? 'border-ink bg-sculpt' : 'border-line hover:border-ink/40'}`}
                              >
                                <span className="relative h-7 w-7 overflow-hidden rounded-full border border-black/15" style={{ background: `linear-gradient(135deg, ${pal.main} 55%, ${pal.bolster} 55%)` }} aria-hidden>
                                  <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed" style={{ borderColor: pal.stitch }} />
                                </span>
                                <span className="text-center text-[0.58rem] font-semibold leading-tight">{pal.label.split(' ')[0]}</span>
                              </button>
                            ))}
                          </div>
                          <p className="mt-1.5 text-[0.68rem] text-ink-soft">{paletteById(c.palette).label} with {paletteById(c.palette).stitchLabel.toLowerCase()}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-4 border-t border-line pt-4">
        <p className="text-xs text-ink-soft" data-testid="spec-count">
          {chosen.length ? `${chosen.length} part${chosen.length > 1 ? 's' : ''} in your spec: ${chosen.map((p) => p.short).join(', ')}` : 'Switch on at least one part to build your spec.'}
        </p>
        <button
          type="button"
          onClick={onLock}
          disabled={!chosen.length}
          className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-on-gold transition hover:bg-gold-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Lock size={15} aria-hidden /> Lock This Spec &amp; Enquire
        </button>
      </div>
    </aside>
  )
}
