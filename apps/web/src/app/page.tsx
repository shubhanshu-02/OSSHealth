import { Suspense } from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { FeaturesSection } from '@/components/sections/FeaturesSection';
import { StatsSection } from '@/components/sections/StatsSection';
import { TrendingProjects } from '@/components/sections/TrendingProjects';
import { SecurityAlerts } from '@/components/sections/SecurityAlerts';
import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main>
        <HeroSection />
        
        <Suspense fallback={<LoadingSpinner />}>
          <StatsSection />
        </Suspense>
        
        <FeaturesSection />
        
        <Suspense fallback={<LoadingSpinner />}>
          <TrendingProjects />
        </Suspense>
        
        <Suspense fallback={<LoadingSpinner />}>
          <SecurityAlerts />
        </Suspense>
      </main>
      
      <Footer />
    </div>
  );
}