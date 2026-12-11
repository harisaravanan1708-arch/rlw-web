import { useCallback, useEffect, useState } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'
import { FINISH_TO_QUOTE, type FinishId, type PackageId, type QuoteState } from './lib/brand'
import { scrollToId } from './lib/motion'
import { initSmoothScroll } from './lib/smooth'
import { Atmosphere } from './components/Atmosphere'
import { Cursor } from './components/Cursor'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { CraftSection, Marquee } from './components/CraftSection'
import { BuildStorySection } from './components/BuildStorySection'
import { BeforeAfterSlider } from './components/BeforeAfterSlider'
import { PackageExplorer } from './components/PackageExplorer'
import { QuoteSection } from './components/QuoteSection'
import { Footer } from './components/Footer'

export default function App() {
  const reduced = !!useReducedMotion()
  const [finish, setFinish] = useState<FinishId>('cognac')
  const [quote, setQuote] = useState<QuoteState>({
    packageId: null,
    segment: 'Sedan',
    finish: 'Cognac Tan Leather',
  })

  useEffect(() => initSmoothScroll(), [])

  // The hero configurator also seeds the quote finish, so the two stay in sync.
  const onFinish = useCallback((f: FinishId) => {
    setFinish(f)
    setQuote((q) => ({ ...q, finish: FINISH_TO_QUOTE[f] }))
  }, [])

  const onBook = useCallback(
    (id: PackageId) => {
      setQuote((q) => ({ ...q, packageId: id }))
      requestAnimationFrame(() => scrollToId('quote', reduced))
    },
    [reduced],
  )

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#quote"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-lg focus:bg-copper focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to quote
      </a>
      <Atmosphere />
      <Cursor />
      <Navbar />
      <main className="relative">
        <HeroSection finish={finish} onFinish={onFinish} />
        <Marquee />
        <CraftSection />
        <BuildStorySection finish={finish} />
        <BeforeAfterSlider />
        <PackageExplorer finish={finish} selected={quote.packageId} onBook={onBook} />
        <QuoteSection quote={quote} onChange={setQuote} />
      </main>
      <Footer />
    </MotionConfig>
  )
}
