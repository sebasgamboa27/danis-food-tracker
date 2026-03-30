import { Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settingsStore';
import { downloadBackup } from '@/db/backup';

interface BackupIndicatorProps {
  compact?: boolean;
}

export function BackupIndicator({ compact }: BackupIndicatorProps) {
  const lastBackupDate = useSettingsStore((s) => s.lastBackupDate);
  const setLastBackupDate = useSettingsStore((s) => s.setLastBackupDate);

  const daysSinceBackup = lastBackupDate
    ? Math.floor((Date.now() - new Date(lastBackupDate).getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const status =
    daysSinceBackup === null
      ? 'none'
      : daysSinceBackup < 7
        ? 'ok'
        : daysSinceBackup < 14
          ? 'warn'
          : 'urgent';

  async function handleBackup() {
    await downloadBackup();
    setLastBackupDate(new Date().toISOString());
  }

  if (compact) {
    return (
      <button
        onClick={handleBackup}
        className={cn(
          'p-2 rounded-xl transition-all cursor-pointer',
          status === 'ok' && 'text-primary-500 hover:bg-primary-50',
          status === 'warn' && 'text-accent-500 hover:bg-accent-50',
          status === 'urgent' && 'text-red-500 hover:bg-red-50 animate-pulse',
          status === 'none' && 'text-warm-400 hover:bg-warm-100'
        )}
        title={
          daysSinceBackup !== null
            ? `Last backup: ${daysSinceBackup} days ago`
            : 'No backups yet — tap to save'
        }
      >
        <Download className="w-5 h-5" />
      </button>
    );
  }

  return (
    <button
      onClick={handleBackup}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full text-left cursor-pointer',
        status === 'ok' && 'text-primary-600 hover:bg-primary-50',
        status === 'warn' && 'text-accent-600 bg-accent-50/50 hover:bg-accent-50',
        status === 'urgent' && 'text-red-600 bg-red-50/50 hover:bg-red-50',
        status === 'none' && 'text-warm-500 hover:bg-warm-100'
      )}
    >
      <Download className="w-4 h-4 shrink-0" />
      <span className="truncate">
        {status === 'none' && 'No backup yet'}
        {status === 'ok' && `Backed up ${daysSinceBackup}d ago`}
        {status === 'warn' && `Backup ${daysSinceBackup}d ago!`}
        {status === 'urgent' && `Backup ${daysSinceBackup}d ago!!`}
      </span>
    </button>
  );
}
