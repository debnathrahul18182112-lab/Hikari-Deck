import { X } from 'lucide-react';
import { PrivacyPolicyConfig } from '../types';
import { EditableText } from './EditableText';

interface PrivacyModalProps {
  open: boolean;
  policy: PrivacyPolicyConfig;
  visualEditMode: boolean;
  onUpdatePolicy: (next: PrivacyPolicyConfig) => void;
  onClose: () => void;
}

export function PrivacyModal({
  open,
  policy,
  visualEditMode,
  onUpdatePolicy,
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
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
          <h3
            id="privacy-modal-title"
            className="font-display font-bold text-lg text-white"
          >
            <EditableText
              value={policy.title}
              enabled={visualEditMode}
              onChange={(title) => onUpdatePolicy({ ...policy, title })}
            />
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy policy"
            className="p-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-zinc-400 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-zinc-300 leading-relaxed">
          <p>
            <EditableText
              value={policy.intro}
              enabled={visualEditMode}
              multiline
              onChange={(intro) => onUpdatePolicy({ ...policy, intro })}
            />
          </p>

          {policy.sections.map((section, idx) => (
            <div key={section.id}>
              <h4 className="font-semibold text-white mb-1">
                <EditableText
                  value={section.heading}
                  enabled={visualEditMode}
                  onChange={(heading) => {
                    const nextSections = [...policy.sections];
                    nextSections[idx] = { ...section, heading };
                    onUpdatePolicy({ ...policy, sections: nextSections });
                  }}
                />
              </h4>
              <p className="text-zinc-400">
                <EditableText
                  value={section.body}
                  enabled={visualEditMode}
                  multiline
                  onChange={(body) => {
                    const nextSections = [...policy.sections];
                    nextSections[idx] = { ...section, body };
                    onUpdatePolicy({ ...policy, sections: nextSections });
                  }}
                />
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
