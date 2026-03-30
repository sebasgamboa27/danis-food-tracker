import { useState } from 'react';
import { Trash2, RefreshCw, Database } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ExportImport } from '@/components/settings/ExportImport';
import { useSettingsStore } from '@/stores/settingsStore';
import { clearMockData, seedMockData } from '@/db/seed';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const mockDataLoaded = useSettingsStore((s) => s.mockDataLoaded);
  const setMockDataLoaded = useSettingsStore((s) => s.setMockDataLoaded);
  const [clearing, setClearing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  async function handleClearMockData() {
    setClearing(true);
    await clearMockData();
    setMockDataLoaded(false);
    setClearing(false);
    setConfirmClear(false);
  }

  async function handleLoadMockData() {
    setLoading(true);
    await seedMockData();
    setMockDataLoaded(true);
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Manage your data, backups, and demo content.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-2">
          {/* Export / Import */}
          <div>
            <h3 className="text-sm font-semibold text-warm-800 mb-3">Data & Backups</h3>
            <ExportImport />
          </div>

          {/* Mock Data */}
          <div>
            <h3 className="text-sm font-semibold text-warm-800 mb-3">Demo Data</h3>
            <Card className="border border-warm-200/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-accent-50 p-2.5">
                    <Database className="h-5 w-5 text-accent-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-warm-900">Demo Content</h4>
                    <p className="text-xs text-warm-500 mt-0.5 leading-relaxed">
                      {mockDataLoaded
                        ? 'Demo foods and meals are loaded. Clear them when you\'re ready to use your own data.'
                        : 'Load sample foods and meals to see how the app looks with data.'}
                    </p>

                    <div className="flex gap-2 mt-3">
                      {mockDataLoaded ? (
                        <>
                          {!confirmClear ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setConfirmClear(true)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Clear Demo Data
                            </Button>
                          ) : (
                            <div className="animate-fade-in space-y-2 w-full">
                              <p className="text-xs text-warm-600">
                                Remove all demo data? Your own data won't be touched.
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={handleClearMockData}
                                  disabled={clearing}
                                >
                                  {clearing ? 'Clearing...' : 'Yes, Clear It'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setConfirmClear(false)}
                                  disabled={clearing}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleLoadMockData}
                          disabled={loading}
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                          {loading ? 'Loading...' : 'Load Demo Data'}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
