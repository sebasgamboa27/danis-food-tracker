import { useEffect } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { WeekBoard } from '@/components/board/WeekBoard';
import { FoodList } from '@/components/foods/FoodList';
import { ReportsDashboard } from '@/components/reports/ReportsDashboard';
import { WelcomeScreen } from '@/components/onboarding/WelcomeScreen';
import { useUIStore } from '@/stores/uiStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { requestPersistentStorage } from '@/db/database';

function AppContent() {
  const activeTab = useUIStore((s) => s.activeTab);

  switch (activeTab) {
    case 'board':
      return <WeekBoard />;
    case 'foods':
      return <FoodList />;
    case 'reports':
      return <ReportsDashboard />;
    default:
      return <WeekBoard />;
  }
}

export default function App() {
  const hasCompletedOnboarding = useSettingsStore((s) => s.hasCompletedOnboarding);

  useEffect(() => {
    requestPersistentStorage();
  }, []);

  if (!hasCompletedOnboarding) {
    return (
      <div className="h-screen bg-warm-50 flex items-center justify-center">
        <WelcomeScreen />
      </div>
    );
  }

  return (
    <AppShell>
      <AppContent />
    </AppShell>
  );
}
