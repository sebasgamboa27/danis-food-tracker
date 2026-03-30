import { LayoutGrid, UtensilsCrossed, BarChart3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { useState } from 'react';
import { BackupIndicator } from '@/components/settings/BackupIndicator';
import { SettingsDialog } from '@/components/settings/SettingsDialog';

const NAV_ITEMS = [
  { id: 'board' as const, label: 'Board', icon: LayoutGrid },
  { id: 'foods' as const, label: 'Foods', icon: UtensilsCrossed },
  { id: 'reports' as const, label: 'Reports', icon: BarChart3 },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { activeTab, setActiveTab } = useUIStore();
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="flex flex-col md:flex-row w-full min-h-dvh">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-warm-200 p-4 shrink-0">
        <div className="flex items-center gap-2 mb-8 px-2">
          <span className="text-2xl">🥗</span>
          <h1 className="text-lg font-bold text-warm-900">Food Tracker</h1>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer',
                activeTab === item.id
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-warm-600 hover:bg-warm-100 hover:text-warm-800'
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex flex-col gap-2 pt-4 border-t border-warm-200">
          <BackupIndicator />
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-warm-600 hover:bg-warm-100 hover:text-warm-800 transition-all cursor-pointer"
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-warm-200">
          <div className="flex items-center gap-2">
            <span className="text-xl">🥗</span>
            <h1 className="text-base font-bold text-warm-900">Food Tracker</h1>
          </div>
          <div className="flex items-center gap-1">
            <BackupIndicator compact />
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-xl text-warm-500 hover:bg-warm-100 hover:text-warm-700 transition-all cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden flex items-center justify-around bg-white border-t border-warm-200 px-2 py-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              'flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer',
              activeTab === item.id
                ? 'text-primary-600'
                : 'text-warm-400 hover:text-warm-600'
            )}
          >
            <item.icon className={cn('w-5 h-5', activeTab === item.id && 'text-primary-500')} />
            {item.label}
          </button>
        ))}
      </nav>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
