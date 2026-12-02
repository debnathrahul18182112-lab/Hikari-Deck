import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  Copy,
  Download,
  EyeOff,
  FileCode2,
  MousePointerClick,
  Plus,
  Upload,
  UploadCloud,
  X,
} from 'lucide-react';
import { AppCategory, AppItem, HikariConfig } from '../types';
import { CATEGORY_STYLES, GH_PAT_STORAGE_KEY } from '../data/defaultConfig';
import {
  generateDefaultConfigTs,
  mergeWithDefaultConfig,
  pushDefaultConfigToGitHub,
} from '../utils/configExport';
import { FullSiteEditorTab } from './FullSiteEditorTab';

interface OwnerStudioModalProps {
  open: boolean;
  config: HikariConfig;
  discoveredApps: AppItem[];
  onClose: () => void;
  onEnableVisualEditMode: () => void;
  onUpdateConfig: (next: HikariConfig, resync?: boolean) => void;
  onResetDefaults: () => void;
  onToast: (message: string) => void;
  onCopy: (text: string, label: string) => void;
}

type StudioTab = 'apps' | 'full-site' | 'backup';

interface AppFormState {
  name: string;
  category: AppCategory;
  categoryLabel: string;
  version: string;
  packageId: string;
  repo: string;
  liveDownloadUrl: string;
  aliases: string;
  tagline: string;
  description: string;
  features: string;
  tech: string;
  apkSize: string;
}

const EMPTY_FORM: AppFormState = {
  name: '',
  category: 'dev',
  categoryLabel: '',
  version: '',
  packageId: '',
  repo: '',
  liveDownloadUrl: '',
  aliases: '',
  tagline: '',
  description: '',
  features: '',
  tech: '',
  apkSize: '',
};

export function OwnerStudioModal({
  open,
  config,
  discoveredApps,
  onClose,
  onEnableVisualEditMode,
  onUpdateConfig,
  onResetDefaults,
  onToast,
  onCopy,
}: OwnerStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('apps');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showAppForm, setShowAppForm] = useState(false);
  const [appForm, setAppForm] = useState<AppFormState>(EMPTY_FORM);

  // Hidden repos input
  const [newHiddenRepo, setNewHiddenRepo] = useState('');

  // Backup & GitHub Push state
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState('');
  const [ghRepo, setGhRepo] = useState('debnathrahul18182112-lab/Hikari-Deck');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghToken, setGhToken] = useState('');
  const [pushing, setPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setImportError('');
      setPushStatus(null);
      try {
        const savedToken = localStorage.getItem(GH_PAT_STORAGE_KEY);
        if (savedToken) setGhToken(savedToken);
      } catch {
        // ignore
      }
    }
  }, [open]);

  if (!open) return null;

  const openEditor = (idx: number | null) => {
    setEditingIndex(idx);
    setShowAppForm(true);
    if (idx !== null && config.apps[idx]) {
      const app = config.apps[idx];
      setAppForm({
        name: app.name || '',
        category: app.category || 'dev',
        categoryLabel: app.categoryLabel || '',
        version: app.version || '',
        packageId: app.packageId || '',
        repo: app.repo || '',
        liveDownloadUrl: app.liveDownloadUrl || '',
        aliases: (app.aliases || []).join(', '),
        tagline: app.tagline || '',
        description: app.description || '',
        features: (app.features || []).join('\n'),
        tech: (app.tech || []).join(', '),
        apkSize: app.apkSize || '',
      });
    } else {
      setAppForm(EMPTY_FORM);
    }
  };

  const handleSaveApp = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = appForm.name.trim();
    if (!trimmedName) return;

    const style = CATEGORY_STYLES[appForm.category] || CATEGORY_STYLES.dev;
    const existing =
      editingIndex !== null ? config.apps[editingIndex] : undefined;

    const nextItem: AppItem = {
      id:
        existing?.id ||
        trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '') ||
        `app${Date.now()}`,
      name: trimmedName,
      formerName: existing?.formerName || '',
      category: appForm.category,
      categoryLabel:
        appForm.categoryLabel.trim() ||
        (appForm.category === 'media'
          ? 'Media App'
          : appForm.category === 'manga'
            ? 'Manga App'
            : 'Dev Tool'),
      version: appForm.version.trim() || 'v1.0.0',
      apkSize: appForm.apkSize.trim() || 'Android APK',
      packageId: appForm.packageId.trim() || 'N/A',
      repo: appForm.repo.trim(),
      aliases: appForm.aliases
        .split(',')
        .map((x) => x.trim().toLowerCase())
        .filter(Boolean),
      tagline: appForm.tagline.trim(),
      description: appForm.description.trim() || appForm.tagline.trim(),
      gradient: existing?.gradient || style.gradient,
      badgeColor: existing?.badgeColor || style.badgeColor,
      features: appForm.features
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      releaseNotes: existing?.releaseNotes || 'Latest build.',
      tech: appForm.tech
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      liveDownloadUrl: appForm.liveDownloadUrl.trim(),
    };

    const nextApps = [...config.apps];
    if (editingIndex !== null) {
      nextApps[editingIndex] = nextItem;
    } else {
      nextApps.push(nextItem);
    }

    onUpdateConfig({ ...config, apps: nextApps }, true);
    setShowAppForm(false);
    setEditingIndex(null);
    onToast(editingIndex !== null ? 'App updated!' : 'New app added!');
  };

  const handleDeleteApp = (idx: number) => {
    const nextApps = config.apps.filter((_, i) => i !== idx);
    onUpdateConfig({ ...config, apps: nextApps }, false);
    if (editingIndex === idx) {
      setShowAppForm(false);
      setEditingIndex(null);
    }
    onToast('App removed');
  };

  const handleToggleAutoDiscover = (checked: boolean) => {
    onUpdateConfig({ ...config, autoDiscover: checked }, true);
    onToast(checked ? 'Auto-Discover enabled' : 'Auto-Discover paused');
  };

  const handleAddHiddenRepo = (repoToHide?: string) => {
    const value = (repoToHide ?? newHiddenRepo).trim();
    if (!value) return;
    const exists = config.hiddenRepos.some(
      (r) => r.toLowerCase() === value.toLowerCase()
    );
    if (exists) {
      onToast('Repo already in hidden list');
      return;
    }
    const nextHidden = [...config.hiddenRepos, value];
    onUpdateConfig({ ...config, hiddenRepos: nextHidden }, true);
    if (!repoToHide) setNewHiddenRepo('');
    onToast(`Hidden "${value}"`);
  };

  const handleRemoveHiddenRepo = (repoToRemove: string) => {
    const nextHidden = config.hiddenRepos.filter((r) => r !== repoToRemove);
    onUpdateConfig({ ...config, hiddenRepos: nextHidden }, true);
    onToast(`Unhid "${repoToRemove}"`);
  };

  const handlePromoteDiscovered = (app: AppItem) => {
    const promoted: AppItem = {
      ...app,
      id: app.id.replace(/^auto-/, ''),
      formerName: '',
      isAutoDiscovered: false,
    };
    onUpdateConfig({ ...config, apps: [...config.apps, promoted] }, true);
    onToast(`Added ${app.name} to catalog`);
  };

  const handleExportJson = () => {
    const json = JSON.stringify(config, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hikarideck-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Config JSON exported!');
  };

  const handleDownloadDefaultConfigTs = () => {
    const tsCode = generateDefaultConfigTs(config);
    const blob = new Blob([tsCode], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'defaultConfig.ts';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('defaultConfig.ts downloaded!');
  };

  const handlePushToGitHub = async () => {
    if (!ghRepo.trim() || !ghToken.trim()) {
      setPushStatus({
        ok: false,
        message: 'Enter both GitHub repository and Personal Access Token.',
      });
      return;
    }

    try {
      localStorage.setItem(GH_PAT_STORAGE_KEY, ghToken.trim());
    } catch {
      // ignore
    }

    setPushing(true);
    setPushStatus(null);
    const result = await pushDefaultConfigToGitHub({
      repo: ghRepo,
      branch: ghBranch,
      token: ghToken,
      config,
    });
    setPushing(false);
    setPushStatus(result);
    if (result.ok) {
      onToast('Pushed live to GitHub!');
    }
  };

  const applyImportedJson = (raw: string) => {
    setImportError('');
    try {
      const parsed = JSON.parse(raw) as Partial<HikariConfig>;
      if (!parsed || !Array.isArray(parsed.apps)) {
        setImportError(
          'Invalid config format. JSON must contain an "apps" array.'
        );
        return;
      }
      const merged = mergeWithDefaultConfig(parsed);
      onUpdateConfig(merged, true);
      setImportJsonText('');
      onToast('Config JSON imported!');
    } catch {
      setImportError('Could not parse JSON. Check syntax and try again.');
    }
  };

  const handleFileImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyImportedJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card w-full max-w-3xl rounded-3xl overflow-hidden border border-cyan-400/30 shadow-2xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-obsidian-950/70">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 rounded-md bg-cyan-400/15 text-cyan-300 font-mono text-[11px] font-semibold">
              OWNER STUDIO
            </span>
            <h3
              id="owner-studio-title"
              className="font-display font-bold text-lg text-white"
            >
              Edit HikariDeck Live
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEnableVisualEditMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition cursor-pointer"
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Visual Edit Mode (Click Any Text)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Owner Studio"
              className="p-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Studio Tabs */}
        <div className="px-5 pt-3 border-b border-white/10 flex flex-wrap gap-2 bg-obsidian-950/40">
          {(
            [
              { id: 'apps', label: 'Manage APKs' },
              { id: 'full-site', label: 'Full Site Editor' },
              { id: 'backup', label: 'Export / Push Live' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-500 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Studio Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Tab 1: Manage APKs */}
          {activeTab === 'apps' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-white">
                  Configured Apps ({config.apps.length})
                </h4>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-obsidian-950 border border-white/10 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.autoDiscover}
                      onChange={(e) =>
                        handleToggleAutoDiscover(e.target.checked)
                      }
                      className="accent-cyan-400 rounded"
                    />
                    <span>Auto-Discover New APKs</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => openEditor(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add New App
                  </button>
                </div>
              </div>

              {/* Configured Apps List */}
              <div className="space-y-2">
                {config.apps.map((app, idx) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-obsidian-950 border border-white/10"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white">
                          {app.name}
                        </span>
                        <span className="font-mono text-[11px] text-indigo-300">
                          {app.version || 'Latest'}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-zinc-500 truncate">
                        {app.packageId || 'N/A'} · {app.repo || 'No repo'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditor(idx)}
                        className="px-2.5 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs text-zinc-200 transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteApp(idx)}
                        className="px-2.5 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-xs text-pink-300 transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Auto-Discovered Apps */}
              {discoveredApps.length > 0 && (
                <div className="p-4 rounded-2xl bg-obsidian-950/70 border border-emerald-500/20 space-y-2.5">
                  <div className="text-xs font-semibold text-emerald-300">
                    Auto-Discovered Releases ({discoveredApps.length})
                  </div>
                  <div className="space-y-2">
                    {discoveredApps.map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {app.name}{' '}
                            <span className="font-mono text-emerald-300">
                              {app.version}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-zinc-500 truncate">
                            {app.repo}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePromoteDiscovered(app)}
                            className="px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/35 text-[11px] text-indigo-300 font-semibold transition cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddHiddenRepo(app.repo)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-[11px] text-pink-300 font-semibold transition cursor-pointer"
                          >
                            <EyeOff className="w-3 h-3" />
                            Hide
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* App Editor Form */}
              {showAppForm && (
                <form
                  onSubmit={handleSaveApp}
                  className="p-4 rounded-2xl bg-obsidian-950/90 border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      {editingIndex !== null
                        ? `Edit ${config.apps[editingIndex]?.name || 'App'}`
                        : 'Add New App'}
                    </h5>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAppForm(false);
                        setEditingIndex(null);
                      }}
                      className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        App Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={appForm.name}
                        onChange={(e) =>
                          setAppForm({ ...appForm, name: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Category *
                      </label>
                      <select
                        value={appForm.category}
                        onChange={(e) =>
                          setAppForm({
                            ...appForm,
                            category: e.target.value as AppCategory,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-400"
                      >
                        <option value="media">Media Players</option>
                        <option value="manga">Manga Ecosystem</option>
                        <option value="dev">Dev Tools</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Category Badge Label
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Music Player"
                        value={appForm.categoryLabel}
                        onChange={(e) =>
                          setAppForm({
                            ...appForm,
                            categoryLabel: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Version
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. v1.0.0"
                        value={appForm.version}
                        onChange={(e) =>
                          setAppForm({ ...appForm, version: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Package ID
                      </label>
                      <input
                        type="text"
                        placeholder="com.example.app"
                        value={appForm.packageId}
                        onChange={(e) =>
                          setAppForm({ ...appForm, packageId: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        GitHub Repo (owner/repo)
                      </label>
                      <input
                        type="text"
                        placeholder="debnathrahul18182112-lab/MyApp"
                        value={appForm.repo}
                        onChange={(e) =>
                          setAppForm({ ...appForm, repo: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Direct APK Download URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://github.com/.../releases/latest/download/App-latest.apk"
                        value={appForm.liveDownloadUrl}
                        onChange={(e) =>
                          setAppForm({
                            ...appForm,
                            liveDownloadUrl: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Deduplication Aliases (comma separated)
                      </label>
                      <input
                        type="text"
                        placeholder="myapp, myapp-release"
                        value={appForm.aliases}
                        onChange={(e) =>
                          setAppForm({ ...appForm, aliases: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Short Tagline *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.tagline}
                      onChange={(e) =>
                        setAppForm({ ...appForm, tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Full Description
                    </label>
                    <textarea
                      rows={2}
                      value={appForm.description}
                      onChange={(e) =>
                        setAppForm({ ...appForm, description: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Features (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={appForm.features}
                        onChange={(e) =>
                          setAppForm({ ...appForm, features: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        Tech Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        placeholder="Kotlin, Jetpack Compose, Room"
                        value={appForm.tech}
                        onChange={(e) =>
                          setAppForm({ ...appForm, tech: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white mb-2 focus:outline-none focus:border-indigo-400"
                      />
                      <label className="block text-[11px] text-zinc-400 mb-1">
                        APK Size Label
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 6.2 MB"
                        value={appForm.apkSize}
                        onChange={(e) =>
                          setAppForm({ ...appForm, apkSize: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white transition cursor-pointer"
                    >
                      Save App
                    </button>
                  </div>
                </form>
              )}

              {/* Hidden Repos Management */}
              <div className="p-4 rounded-2xl bg-obsidian-950 border border-white/10 space-y-3">
                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                    Hidden Repos (Excluded from Auto-Discover)
                  </h5>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Add a repo name or{' '}
                    <span className="font-mono">owner/repo</span> to prevent it
                    from appearing automatically.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newHiddenRepo}
                    onChange={(e) => setNewHiddenRepo(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddHiddenRepo();
                      }
                    }}
                    placeholder="e.g. old-test-repo or owner/repo"
                    className="flex-1 px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddHiddenRepo()}
                    className="px-3.5 py-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-xs font-semibold text-zinc-200 transition cursor-pointer"
                  >
                    Hide Repo
                  </button>
                </div>

                {config.hiddenRepos.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {config.hiddenRepos.map((repo) => (
                      <span
                        key={repo}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-obsidian-900 border border-white/10 font-mono text-[11px] text-zinc-300"
                      >
                        {repo}
                        <button
                          type="button"
                          onClick={() => handleRemoveHiddenRepo(repo)}
                          aria-label={`Remove ${repo} from hidden repos`}
                          className="text-zinc-500 hover:text-pink-400 transition cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-zinc-500">
                    No hidden repositories configured.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Full Site Editor */}
          {activeTab === 'full-site' && (
            <FullSiteEditorTab
              config={config}
              onUpdateConfig={onUpdateConfig}
              onResetDefaults={onResetDefaults}
              onToast={onToast}
            />
          )}

          {/* Tab 3: Export / Push Live */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              {/* Push Updated defaultConfig.ts directly to GitHub */}
              <div className="p-4 rounded-2xl bg-obsidian-950 border border-emerald-500/25 space-y-3">
                <div>
                  <h4 className="text-sm font-semibold text-white">
                    Push Updated{' '}
                    <span className="font-mono text-emerald-300">
                      src/data/defaultConfig.ts
                    </span>{' '}
                    to GitHub
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Commit all your visual &amp; studio edits directly to your
                    GitHub repo so GitHub Pages publishes them live for
                    everyone. Your token is stored only in this browser.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      GitHub Repository (owner/repo)
                    </label>
                    <input
                      type="text"
                      value={ghRepo}
                      onChange={(e) => setGhRepo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Branch
                    </label>
                    <input
                      type="text"
                      value={ghBranch}
                      onChange={(e) => setGhBranch(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] text-zinc-400">
                      GitHub Personal Access Token (Contents: Read &amp; Write)
                    </label>
                    {ghToken && (
                      <button
                        type="button"
                        onClick={() => {
                          setGhToken('');
                          try {
                            localStorage.removeItem(GH_PAT_STORAGE_KEY);
                          } catch {
                            // ignore
                          }
                          onToast('Saved token cleared');
                        }}
                        className="text-[11px] text-zinc-500 hover:text-pink-300 cursor-pointer"
                      >
                        Clear Token
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                    placeholder="github_pat_... or ghp_..."
                    className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={pushing}
                    onClick={handlePushToGitHub}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-xs font-semibold text-slate-950 transition cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4" />
                    {pushing ? 'Pushing to GitHub...' : 'Push Update Live'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadDefaultConfigTs}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-xs font-semibold text-zinc-200 transition cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4 text-cyan-400" />
                    Download defaultConfig.ts
                  </button>
                </div>

                {pushStatus && (
                  <p
                    className={`text-xs ${
                      pushStatus.ok ? 'text-emerald-300' : 'text-pink-400'
                    }`}
                  >
                    {pushStatus.message}
                  </p>
                )}
              </div>

              {/* Export Site Config JSON */}
              <div className="p-4 rounded-2xl bg-obsidian-950 border border-white/10 space-y-3">
                <h4 className="text-sm font-semibold text-white">
                  Export Site Config JSON
                </h4>
                <p className="text-xs text-zinc-400">
                  Download or copy a complete JSON backup of your apps, brand,
                  hero, tools, tech stack, footer, privacy policy, and Owner
                  Studio settings.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Config JSON
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(JSON.stringify(config, null, 2), 'Config JSON')
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-xs font-semibold text-zinc-200 transition cursor-pointer"
                  >
                    <Copy className="w-4 h-4 text-cyan-400" />
                    Copy JSON
                  </button>
                </div>
              </div>

              {/* Import Site Config JSON */}
              <div className="p-4 rounded-2xl bg-obsidian-950 border border-white/10 space-y-3">
                <h4 className="text-sm font-semibold text-white">
                  Import Site Config JSON
                </h4>
                <p className="text-xs text-zinc-400">
                  Restore a previously exported{' '}
                  <span className="font-mono text-cyan-300">
                    hikarideck-config.json
                  </span>{' '}
                  file or paste JSON below.
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Choose JSON File
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={importJsonText}
                  onChange={(e) => {
                    setImportJsonText(e.target.value);
                    if (importError) setImportError('');
                  }}
                  placeholder="Or paste HikariDeck config JSON here..."
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                />

                {importError && (
                  <p className="text-xs text-pink-400">{importError}</p>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!importJsonText.trim()}
                    onClick={() => applyImportedJson(importJsonText)}
                    className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-white transition cursor-pointer"
                  >
                    Import Pasted JSON
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
