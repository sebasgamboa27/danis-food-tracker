import { useState } from 'react';
import { Trash2, RefreshCw, Database, Plus, X, Tag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ExportImport } from '@/components/settings/ExportImport';
import { useSettingsStore } from '@/stores/settingsStore';
import { useCategories } from '@/hooks/useCategories';
import { clearMockData, seedMockData } from '@/db/seed';
import { PRESET_CATEGORY_COLORS, DEFAULT_CATEGORY_KEYS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const mockDataLoaded = useSettingsStore((s) => s.mockDataLoaded);
  const setMockDataLoaded = useSettingsStore((s) => s.setMockDataLoaded);
  const addCustomCategory = useSettingsStore((s) => s.addCustomCategory);
  const removeCustomCategory = useSettingsStore((s) => s.removeCustomCategory);
  const { allCategories } = useCategories();

  const [clearing, setClearing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  // Category creation state
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('');
  const [newCatColor, setNewCatColor] = useState(PRESET_CATEGORY_COLORS[0]);
  const [catError, setCatError] = useState('');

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

  function handleAddCategory() {
    const name = newCatName.trim();
    if (!name) {
      setCatError('Name is required');
      return;
    }

    const key = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (!key) {
      setCatError('Name must contain letters or numbers');
      return;
    }

    // Check for duplicates
    const allKeys = allCategories.map((c) => c.key);
    if (allKeys.includes(key)) {
      setCatError('A category with this name already exists');
      return;
    }

    addCustomCategory({
      key,
      label: name,
      color: newCatColor,
      emoji: newCatEmoji.trim() || '🍽️',
    });

    // Reset form
    setNewCatName('');
    setNewCatEmoji('');
    setNewCatColor(PRESET_CATEGORY_COLORS[0]);
    setCatError('');
    setShowAddCategory(false);
  }

  function handleRemoveCategory(key: string) {
    removeCustomCategory(key);
  }

  const isDefaultCategory = (key: string) =>
    (DEFAULT_CATEGORY_KEYS as readonly string[]).includes(key);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Manage your data, categories, and demo content.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-2">
          {/* Export / Import */}
          <div>
            <h3 className="text-sm font-semibold text-warm-800 mb-3">Data & Backups</h3>
            <ExportImport />
          </div>

          {/* Food Categories */}
          <div>
            <h3 className="text-sm font-semibold text-warm-800 mb-3">Food Categories</h3>
            <Card className="border border-warm-200/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-highlight-50 p-2.5">
                    <Tag className="h-5 w-5 text-highlight-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-warm-900">Manage Categories</h4>
                    <p className="text-xs text-warm-500 mt-0.5 leading-relaxed">
                      Add your own categories or remove ones you don't need.
                    </p>

                    {/* Current categories list */}
                    <div className="mt-3 space-y-1.5">
                      {allCategories.map((cat) => (
                        <div
                          key={cat.key}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 bg-warm-50"
                        >
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="text-sm">{cat.emoji}</span>
                          <span className="text-sm font-medium text-warm-800 flex-1">
                            {cat.label}
                          </span>
                          {!isDefaultCategory(cat.key) && (
                            <button
                              onClick={() => handleRemoveCategory(cat.key)}
                              className="rounded-md p-1 text-warm-400 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Add category form */}
                    {showAddCategory ? (
                      <div className="mt-3 animate-fade-in space-y-3 rounded-xl border border-primary-200 bg-primary-50/50 p-3">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Category name"
                            value={newCatName}
                            onChange={(e) => {
                              setNewCatName(e.target.value);
                              setCatError('');
                            }}
                            className="flex-1"
                          />
                          <Input
                            placeholder="Emoji"
                            value={newCatEmoji}
                            onChange={(e) => setNewCatEmoji(e.target.value)}
                            className="w-16 text-center"
                            maxLength={4}
                          />
                        </div>

                        {/* Color picker */}
                        <div>
                          <label className="text-xs font-medium text-warm-600 mb-1.5 block">
                            Color
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {PRESET_CATEGORY_COLORS.map((color) => (
                              <button
                                key={color}
                                onClick={() => setNewCatColor(color)}
                                className={cn(
                                  'h-7 w-7 rounded-full transition-all cursor-pointer border-2',
                                  newCatColor === color
                                    ? 'border-warm-800 scale-110'
                                    : 'border-transparent hover:scale-110'
                                )}
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </div>

                        {catError && (
                          <p className="text-xs text-red-500">{catError}</p>
                        )}

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={handleAddCategory}
                            disabled={!newCatName.trim()}
                          >
                            Add Category
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setShowAddCategory(false);
                              setCatError('');
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 gap-1"
                        onClick={() => setShowAddCategory(true)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Category
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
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
