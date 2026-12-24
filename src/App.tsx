import { useEffect } from 'react'
import { BeforeAfter } from './components/BeforeAfter'
import { BuildStory } from './components/BuildStory'
import { EnquiryForm } from './components/EnquiryForm'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Preloader } from './components/Preloader'
import { Services } from './components/Services'
import { Studio } from './components/Studio'
import { EnquiryProvider } from './lib/enquiry-context'
import { startSmoothScroll } from './lib/motion'

export default function App() {
  useEffect(() => startSmoothScroll(), [])
  return (
    <EnquiryProvider>
      <Preloader />
      <div id="top" />
      <Navbar />
      <main>
        <Hero />
        <Studio />
        <BuildStory />
        <BeforeAfter />
        <Services />
        <EnquiryForm />
      </main>
      <Footer />
    </EnquiryProvider>
  )
}
