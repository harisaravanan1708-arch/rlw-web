import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/**
 * Desktop-only reticle cursor. A crisp dot tracks the pointer 1:1; a copper ring trails it on a
 * spring and morphs into a labelled pill over elements marked `data-cursor="LABEL"`.
 * Interactive elements (links, buttons, inputs) get a subtle ring expansion.
 */
export function Cursor() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const [hot, setHot] = useState(false)
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const spring = reduced ? { stiffness: 2000, damping: 100 } : { stiffness: 420, damping: 34, mass: 0.6 }
  const rx = useSpring(x, spring)
  const ry = useSpring(y, spring)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const apply = () => setEnabled(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-reticle')
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const t = e.target as Element | null
      const tagged = t?.closest?.('[data-cursor]')
      setLabel(tagged?.getAttribute('data-cursor') || null)
      setHot(!!t?.closest?.('a, button, [role="slider"], [role="radio"], label, input, select, textarea'))
    }
    const leave = () => setVisible(false)
    const pd = () => setDown(true)
    const pu = () => setDown(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', pd)
    window.addEventListener('pointerup', pu)
    return () => {
      document.documentElement.classList.remove('has-reticle')
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointerup', pu)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = label ? 0 : hot ? 46 : 30
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]" style={{ opacity: visible ? 1 : 0 }}>
      {/* trailing ring / label pill */}
      <motion.div style={{ x: rx, y: ry }} className="absolute left-0 top-0">
        <AnimatePresence mode="popLayout" initial={false}>
          {label ? (
            <motion.div
              key="label"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: down ? 0.92 : 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
              className="hud -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-copper/70 bg-obsidian/80 px-3.5 py-2 text-[10px] text-copper-light backdrop-blur-md"
            >
              <span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-copper align-middle" />
              {label}
            </motion.div>
          ) : (
            <motion.div
              key="ring"
              initial={false}
              animate={{ width: size, height: size, opacity: 1, scale: down ? 0.8 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-copper/80"
            >
              {/* crosshair ticks */}
              <span className="absolute left-1/2 top-[-5px] h-[5px] w-px -translate-x-1/2 bg-copper/80" />
              <span className="absolute bottom-[-5px] left-1/2 h-[5px] w-px -translate-x-1/2 bg-copper/80" />
              <span className="absolute left-[-5px] top-1/2 h-px w-[5px] -translate-y-1/2 bg-copper/80" />
              <span className="absolute right-[-5px] top-1/2 h-px w-[5px] -translate-y-1/2 bg-copper/80" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      {/* precise dot */}
      <motion.div style={{ x, y }} className="absolute left-0 top-0">
        <div className="h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink mix-blend-difference" />
      </motion.div>
    </div>
  )
}
