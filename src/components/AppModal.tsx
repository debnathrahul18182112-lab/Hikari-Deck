import { useEffect, useState } from 'react';
import { Copy, Download, Github, Share2, X } from 'lucide-react';
import { AppItem, GitHubRelease } from '../types';
import { CATEGORY_STYLES } from '../data/defaultConfig';
import {
  fetchAppReleaseHistory,
  formatApkSizeMb,
  selectPreferredApkAsset,
} from '../utils/githubSync';
import { AppIcon } from './AppIcon';

interface AppModalProps {
  app: AppItem | null;
  githubUser: string;
  onClose: () => void;
  onOpenPrivacy: () => void;
  onCopy: (text: string, label: string) => void;
}

export function AppModal({
  app,
  githubUser,
  onClose,
  onOpenPrivacy,
  onCopy,
}: AppModalProps) {
  const [releases, setReleases] = useState<GitHubRelease[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (!app || !app.repo) {
      setReleases([]);
      setLoadingHistory(false);
      return;
    }

    let cancelled = false;
    setLoadingHistory(true);
    setReleases([]);

    fetchAppReleaseHistory(app.repo).then((list) => {
      if (cancelled) return;
      setReleases(list);
      setLoadingHistory(false);
    });

    return () => {
      cancelled = true;
    };
  }, [app]);

  if (!app) return null;

  const style = CATEGORY_STYLES[app.category] || CATEGORY_STYLES.dev;
  const gradient = app.gradient || style.gradient;
  const repoUrl = app.repo
    ? `https://github.com/${app.repo}`
    : `https://github.com/${githubUser}`;
  const dlUrl =
    app.liveDownloadUrl ||
    (app.repo ? `https://github.com/${app.repo}/releases/latest` : repoUrl);

  const latestReleaseBody =
    releases[0]?.body && releases[0].body.trim()
      ? releases[0].body.trim()
      : app.releaseNotes || 'Latest signed build.';

  const handleShare = () => {
    const baseUrl = window.location.href.split('#')[0];
    const shareUrl = `${baseUrl}#app=${app.id}`;
    onCopy(shareUrl, `${app.name} link`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card w-full max-w-xl rounded-3xl overflow-hidden border border-white/15 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg shrink-0`}
            >
              <AppIcon category={app.category} appId={app.id} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  id="app-modal-title"
                  className="font-display font-extrabold text-xl text-white"
                >
                  {app.name}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-xs font-semibold">
                  {app.version || 'Latest'}
                </span>
              </div>
              <p className="text-sm text-zinc-400 mt-0.5">
                {app.formerName
                  ? `${app.categoryLabel} · ${app.formerName}`
                  : app.categoryLabel || app.category}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-zinc-400 hover:text-white transition shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          <p className="text-sm text-zinc-300 leading-relaxed">
            {app.description || app.tagline}
          </p>

          {/* Package ID Box */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/10">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                Package ID
              </div>
              <div className="font-mono text-xs text-zinc-200 truncate mt-0.5">
                {app.packageId || 'N/A'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs font-medium text-zinc-200 transition cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                Share
              </button>
              <button
                type="button"
                onClick={() => onCopy(app.packageId || 'N/A', 'Package ID')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs font-medium text-zinc-200 transition cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-indigo-400" />
                Copy
              </button>
            </div>
          </div>

          {/* Features */}
          {app.features && app.features.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
                Key Highlights
              </h4>
              <ul className="space-y-2 text-sm text-zinc-300">
                {app.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Updates & Changelog History */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Updates &amp; Changelog
              </h4>
              {releases.length > 0 && (
                <span className="text-[11px] font-mono text-cyan-400">
                  {releases.length} release(s)
                </span>
              )}
            </div>

            <div className="px-3.5 py-3 rounded-xl bg-obsidian-950/80 border border-white/10 text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
              {latestReleaseBody}
            </div>

            {loadingHistory && (
              <div className="mt-2.5 text-[11px] text-zinc-500 font-mono">
                Loading update history...
              </div>
            )}

            {!loadingHistory && releases.length > 0 && (
              <div className="mt-2.5 space-y-2">
                {releases.map((rel, idx) => {
                  const apk = selectPreferredApkAsset(rel.assets);
                  const relDlUrl = apk ? apk.browser_download_url : rel.html_url;
                  const dateStr = rel.published_at
                    ? new Date(rel.published_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '';
                  const sizeStr =
                    apk && apk.size ? formatApkSizeMb(apk.size) : '';
                  const bodyPreview = rel.body
                    ? rel.body
                        .trim()
                        .split('\n')
                        .slice(0, 3)
                        .join(' ')
                        .slice(0, 160)
                    : 'Signed APK release.';

                  return (
                    <div
                      key={rel.id}
                      className="p-3 rounded-xl bg-obsidian-950/70 border border-white/10 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-white">
                            {rel.tag_name || rel.name || 'Release'}
                          </span>
                          {idx === 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
                              LATEST
                            </span>
                          )}
                          {dateStr && (
                            <span className="text-[11px] text-zinc-500">
                              {dateStr}
                            </span>
                          )}
                          {sizeStr && (
                            <span className="text-[11px] font-mono text-zinc-400">
                              {sizeStr}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                          {bodyPreview}
                        </p>
                      </div>

                      <a
                        href={relDlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-300 text-[11px] font-semibold transition"
                      >
                        <Download className="w-3 h-3" />
                        {idx === 0 ? 'Update' : 'APK'}
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tech Stack Tags */}
          {app.tech && app.tech.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Built With
              </h4>
              <div className="flex flex-wrap gap-2">
                {app.tech.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-obsidian-800 border border-white/10 text-xs text-zinc-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="p-5 border-t border-white/10 bg-obsidian-950/60 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-xs text-zinc-400 hover:text-indigo-300 transition underline underline-offset-4 cursor-pointer"
          >
            View Privacy Policy
          </button>

          <div className="flex items-center gap-2.5">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-xs font-semibold text-zinc-200 transition"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <a
              href={dlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition"
            >
              <Download className="w-4 h-4" />
              <span>
                {app.liveDownloadUrl
                  ? 'Download / Update APK'
                  : 'Open Releases'}
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
