import { FormEvent, useEffect, useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';

interface OwnerGateModalProps {
  open: boolean;
  expectedPassword: string;
  onClose: () => void;
  onUnlocked: () => void;
}

export function OwnerGateModal({
  open,
  expectedPassword,
  onClose,
  onUnlocked,
}: OwnerGateModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setPassword('');
      setError(false);
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password.trim() !== expectedPassword) {
      setError(true);
      return;
    }
    setError(false);
    setPassword('');
    onUnlocked();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-gate-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-card w-full max-w-sm rounded-3xl overflow-hidden border border-indigo-400/30 shadow-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <h3
              id="owner-gate-title"
              className="font-display font-bold text-base text-white"
            >
              Owner Access
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner access"
            className="p-1.5 rounded-lg bg-obsidian-800 text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-400">
          Enter your Owner Password to unlock Owner Studio.
        </p>

        <input
          ref={inputRef}
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(false);
          }}
          placeholder="Enter password..."
          autoComplete="current-password"
          className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400 transition"
        />

        {error && (
          <p className="text-xs text-pink-400">
            Incorrect password. Please try again.
          </p>
        )}

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-sm font-semibold text-white transition cursor-pointer"
        >
          Unlock Owner Studio
        </button>
      </form>
    </div>
  );
}
