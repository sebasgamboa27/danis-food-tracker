import { useState } from 'react';
import { Sparkles, Package, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/stores/settingsStore';
import { seedMockData } from '@/db/seed';
import { FoodPackPicker } from './FoodPackPicker';

export function WelcomeScreen() {
  const setHasCompletedOnboarding = useSettingsStore((s) => s.setHasCompletedOnboarding);
  const setMockDataLoaded = useSettingsStore((s) => s.setMockDataLoaded);
  const [packPickerOpen, setPackPickerOpen] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);

  async function handleLoadDemo() {
    setLoadingDemo(true);
    await seedMockData();
    setMockDataLoaded(true);
    setHasCompletedOnboarding(true);
  }

  function handleSkip() {
    setHasCompletedOnboarding(true);
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[70dvh] px-4 text-center animate-fade-in">
      <div className="text-6xl mb-6">🥗</div>

      <h1 className="text-2xl font-bold text-warm-900 mb-2">
        Welcome to Food Tracker!
      </h1>
      <p className="text-warm-500 max-w-sm leading-relaxed mb-8">
        Track your meals, build healthy habits, and see your nutrition insights — all in one place.
      </p>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button
          size="lg"
          className="w-full gap-2"
          onClick={() => setPackPickerOpen(true)}
        >
          <Package className="h-5 w-5" />
          Get Started with Food Packs
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="w-full gap-2"
          onClick={handleLoadDemo}
          disabled={loadingDemo}
        >
          <Sparkles className="h-5 w-5 text-accent-500" />
          {loadingDemo ? 'Loading...' : 'See Demo First'}
        </Button>

        <button
          onClick={handleSkip}
          className="flex items-center justify-center gap-1 text-sm text-warm-500 hover:text-warm-700 transition-colors mt-2 cursor-pointer"
        >
          Start from scratch
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <FoodPackPicker open={packPickerOpen} onOpenChange={(open) => {
        setPackPickerOpen(open);
        if (!open) setHasCompletedOnboarding(true);
      }} />
    </div>
  );
}
