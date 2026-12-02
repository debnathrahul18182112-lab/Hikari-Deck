import { X } from 'lucide-react';

interface PrivacyModalProps {
  open: boolean;
  githubUser: string;
  onClose: () => void;
}

export function PrivacyModal({
  open,
  githubUser,
  onClose,
}: PrivacyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card w-full max-w-lg rounded-3xl overflow-hidden border border-white/15 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3
            id="privacy-modal-title"
            className="font-display font-bold text-lg text-white"
          >
            App Privacy Policy
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="p-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-zinc-300 leading-relaxed">
          <p>
            Apps published on{' '}
            <strong className="text-white">HikariDeck</strong> (including AKARI,
            AuraPlay, KomaTrack, KomaVault, C Studio, and SecretNote) are
            designed with an offline-first, privacy-respecting approach.
          </p>

          <div>
            <h4 className="font-semibold text-white mb-1">
              1. Local Data Storage
            </h4>
            <p className="text-zinc-400">
              Reading lists, playback preferences, saved secret links, and local
              files stay on your device using Android Room Database and
              DataStore.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-1">
              2. Optional Cloud Sync
            </h4>
            <p className="text-zinc-400">
              When you voluntarily enable Google Drive (appDataFolder) or
              Private GitHub Gist sync, your backup data is stored solely inside
              your own personal cloud account. No personal data is sold or
              shared with third-party ad networks.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-1">3. Contact</h4>
            <p className="text-zinc-400">
              For support or privacy questions, open an issue on the respective
              GitHub repository under{' '}
              <span className="font-mono text-indigo-300">{githubUser}</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
