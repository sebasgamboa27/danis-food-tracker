import { useState, useRef } from 'react';
import { Download, Upload, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { downloadBackup, importData, parseBackupFile } from '@/db/backup';
import { useSettingsStore } from '@/stores/settingsStore';
import { format } from 'date-fns';

export function ExportImport() {
  const setLastBackupDate = useSettingsStore((s) => s.setLastBackupDate);
  const [importPreview, setImportPreview] = useState<{
    foods: number;
    meals: number;
    categories: number;
    exportedAt: string;
    file: File;
  } | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importResult, setImportResult] = useState<{ foods: number; meals: number; categories: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleExport() {
    await downloadBackup();
    setLastBackupDate(new Date().toISOString());
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const preview = await parseBackupFile(file);
      setImportPreview({ ...preview, file });
      setImportStatus('idle');
      setErrorMsg('');
    } catch {
      setErrorMsg('This file doesn\'t look like a valid backup. Please try another file.');
      setImportPreview(null);
    }

    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleImport() {
    if (!importPreview) return;

    try {
      const result = await importData(importPreview.file);
      setImportResult(result);
      setImportStatus('success');
      setImportPreview(null);
    } catch {
      setImportStatus('error');
      setErrorMsg('Something went wrong during import. Your data was not changed.');
    }
  }

  return (
    <div className="space-y-4">
      {/* Export */}
      <Card className="border border-warm-200/60">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary-50 p-2.5">
              <Download className="h-5 w-5 text-primary-500" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-warm-900">Save My Data</h4>
              <p className="text-xs text-warm-500 mt-0.5 leading-relaxed">
                Downloads all your foods and meals as a file. Keep it safe — you can use it to restore everything later.
              </p>
              <Button onClick={handleExport} size="sm" className="mt-3">
                <Download className="h-3.5 w-3.5" />
                Save Now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Import */}
      <Card className="border border-warm-200/60">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-secondary-50 p-2.5">
              <Upload className="h-5 w-5 text-secondary-500" />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-warm-900">Restore My Data</h4>
              <p className="text-xs text-warm-500 mt-0.5 leading-relaxed">
                Pick a backup file to bring back all your foods and meals.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="hidden"
              />

              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                Pick File
              </Button>
            </div>
          </div>

          {/* Import preview */}
          {importPreview && (
            <div className="mt-4 rounded-xl bg-warm-50 p-3 animate-fade-in">
              <p className="text-sm font-medium text-warm-800">
                Found {importPreview.foods} foods, {importPreview.meals} meals{importPreview.categories > 0 ? `, and ${importPreview.categories} custom categories` : ''}
              </p>
              <p className="text-xs text-warm-500 mt-0.5">
                Saved on {format(new Date(importPreview.exportedAt), 'MMM d, yyyy')}
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={handleImport}>
                  Restore
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setImportPreview(null)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Success message */}
          {importStatus === 'success' && importResult && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-primary-50 p-3 text-sm text-primary-700 animate-fade-in">
              <Check className="h-4 w-4" />
              Restored {importResult.foods} foods and {importResult.meals} meals{importResult.categories > 0 ? ` (+ ${importResult.categories} custom categories)` : ''}!
            </div>
          )}

          {/* Error message */}
          {(importStatus === 'error' || errorMsg) && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 animate-fade-in">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
