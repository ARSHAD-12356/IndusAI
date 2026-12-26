'use client'

import { Navbar } from '@/components/navbar'
import { HeroSection } from '@/components/sections/hero'
import { PromoBar } from '@/components/promo-bar'
import { SmoothScroll } from '@/components/landing/SmoothScroll'
import { AgentsSection } from '@/components/landing/AgentsSection'
import { LanguagesSection } from '@/components/landing/LanguagesSection'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { WorkspaceZoom } from '@/components/landing/WorkspaceZoom'
import { FeaturesBento } from '@/components/landing/FeaturesBento'
import { Reviews } from '@/components/landing/Reviews'
import { FinalCTA } from '@/components/landing/FinalCTA'
import { SiteFooter } from '@/components/site/SiteFooter'

export default function Home() {
  return (
    <div className="bg-background">
      <SmoothScroll />
      <PromoBar />
      <Navbar />
      <main className="mt-0">
        <HeroSection />
        <AgentsSection />
        <LanguagesSection />
        <HowItWorks />
        <WorkspaceZoom />
        <FeaturesBento />
        <Reviews />
        <FinalCTA />
      </main>
      <SiteFooter />
    </div>
  )
}
