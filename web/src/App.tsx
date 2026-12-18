import { Blast } from '@/components/site/Blast'
import { Enquiry } from '@/components/site/Enquiry'
import { Footer } from '@/components/site/Footer'
import { Hero } from '@/components/site/Hero'
import { Nav } from '@/components/site/Nav'
import { XRay } from '@/components/site/XRay'
import { FieldPrints, Footage, Platforms, Process, Products, Strip, Works } from '@/components/site/Sections'

export default function App() {
  return (
    <div className="grain">
      <Nav />
      <main>
        <Hero />
        <Strip />
        <Works />
        <XRay />
        <Platforms />
        <Footage />
        <Products />
        <FieldPrints />
        <Process />
        <Enquiry />
      </main>
      <Footer />
      <Blast />
    </div>
  )
}
