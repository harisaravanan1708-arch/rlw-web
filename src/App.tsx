import { useCallback, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { FINISH_TO_QUOTE, PACKAGES, type FinishId, type PackageId, type QuoteState } from './lib/brand'
import { scrollToId } from './lib/motion'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { CraftSection, Marquee } from './components/CraftSection'
import { BuildStorySection } from './components/BuildStorySection'
import { BeforeAfterSlider } from './components/BeforeAfterSlider'
import { PackagesGrid } from './components/PackagesGrid'
import { QuoteSection } from './components/QuoteSection'
import { Footer } from './components/Footer'

export default function App() {
  const reduced = !!useReducedMotion()
  const [finish, setFinish] = useState<FinishId>('tan')
  const [quote, setQuote] = useState<QuoteState>({
    segment: 'Sedan',
    service: 'Full Interior',
    finish: 'Tan Copper',
    packageId: null,
  })

  // The hero configurator also seeds the quote finish, so the two stay in sync.
  const onFinish = useCallback((f: FinishId) => {
    setFinish(f)
    setQuote((q) => ({ ...q, finish: FINISH_TO_QUOTE[f] }))
  }, [])

  const onSelectPackage = useCallback(
    (id: PackageId) => {
      const pkg = PACKAGES.find((p) => p.id === id)
      setQuote((q) => ({ ...q, packageId: id, service: pkg?.service ?? q.service }))
      requestAnimationFrame(() => scrollToId('quote', reduced))
    },
    [reduced],
  )

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#quote"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-copper focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to quote
      </a>
      <Navbar />
      <main className="relative">
        <HeroSection finish={finish} onFinish={onFinish} />
        <Marquee />
        <CraftSection />
        <BuildStorySection finish={finish} />
        <BeforeAfterSlider />
        <PackagesGrid onSelect={onSelectPackage} selected={quote.packageId} />
        <QuoteSection quote={quote} onChange={setQuote} />
      </main>
      <Footer />
    </MotionConfig>
  )
}
