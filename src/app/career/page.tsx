import type { Metadata } from 'next'
import AboutHero from '@/components/about/AboutHero'
import ScaleOnLarge from '@/components/ui/ScaleOnLarge'
import CareerJobs from '@/components/career/CareerJobs'

export const metadata: Metadata = {
  title: 'Career | Al-Shifa Hospital',
}

export default function CareerPage() {
  return (
    <>
      <AboutHero title="Career" />
      <section className="bg-white py-10 md:py-16 px-4 sm:px-6 md:px-12">
        <ScaleOnLarge>
          <CareerJobs />
        </ScaleOnLarge>
      </section>
    </>
  )
}