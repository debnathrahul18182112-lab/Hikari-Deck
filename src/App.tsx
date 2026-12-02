import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Cpu,
  Download,
  GitBranch,
  Github,
  Globe,
  Info,
  Layers,
  Menu,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  AppCategory,
  AppItem,
  HikariConfig,
  TechGroupIconName,
  ToolIconName,
} from './types';
import {
  CATEGORY_STYLES,
  DEFAULT_CONFIG,
  STAT_COLOR_CLASSES,
  STORAGE_KEY,
  TECH_ACCENT_CLASSES,
  TOOL_BADGE_CLASSES,
} from './data/defaultConfig';
import { mergeWithDefaultConfig } from './utils/configExport';
import { syncReleasesAndDiscover } from './utils/githubSync';
import { AppIcon } from './components/AppIcon';
import { AppModal } from './components/AppModal';
import { EditableText } from './components/EditableText';
import { PrivacyModal } from './components/PrivacyModal';
import { OwnerGateModal } from './components/OwnerGateModal';
import { OwnerStudioModal } from './components/OwnerStudioModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function loadSavedConfig(): HikariConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HikariConfig>;
      return mergeWithDefaultConfig(parsed);
    }
  } catch {
    // Fallback to default config
  }
  return structuredClone(DEFAULT_CONFIG);
}

function saveConfigToStorage(cfg: HikariConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors
  }
}

function renderToolIcon(icon: ToolIconName) {
  switch (icon) {
    case 'globe':
      return <Globe className="w-4 h-4 text-zinc-400" />;
    case 'git-branch':
      return <GitBranch className="w-4 h-4 text-zinc-400" />;
    case 'sparkles':
      return <Sparkles className="w-4 h-4 text-zinc-400" />;
    case 'terminal':
      return <Terminal className="w-4 h-4 text-zinc-400" />;
    case 'info':
    default:
      return <Info className="w-4 h-4 text-zinc-400" />;
  }
}

function renderTechGroupIcon(icon: TechGroupIconName) {
  switch (icon) {
    case 'terminal':
      return <Terminal className="w-4 h-4" />;
    case 'code':
      return <Code2 className="w-4 h-4" />;
    case 'cpu':
      return <Cpu className="w-4 h-4" />;
    case 'layers':
    default:
      return <Layers className="w-4 h-4" />;
  }
}

export default function App() {
  const [config, setConfig] = useState<HikariConfig>(() => loadSavedConfig());
  const [discoveredApps, setDiscoveredApps] = useState<AppItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<'all' | AppCategory>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync status
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusText, setSyncStatusText] = useState<string | null>(null);

  // Modals & Hidden Owner Visual Edit Mode
  const [activeModalAppId, setActiveModalAppId] = useState<string | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [ownerGateOpen, setOwnerGateOpen] = useState(false);
  const [ownerStudioOpen, setOwnerStudioOpen] = useState(false);
  const [visualEditMode, setVisualEditMode] = useState(false);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // PWA install prompt
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  // Secret 5-tap logo state
  const logoTapCountRef = useRef(0);
  const logoTapTimerRef = useRef<number | null>(null);

  const configRef = useRef(config);
  configRef.current = config;

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  const copyText = useCallback(
    (text: string, label: string) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(`${label} copied!`))
          .catch(() => fallbackCopy(text, label));
      } else {
        fallbackCopy(text, label);
      }

      function fallbackCopy(val: string, lbl: string) {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast(`${lbl} copied!`);
        } catch {
          showToast('Could not copy automatically.');
        }
        document.body.removeChild(ta);
      }
    },
    [showToast]
  );

  const allDisplayApps = useMemo(
    () => [...config.apps, ...discoveredApps],
    [config.apps, discoveredApps]
  );

  const activeModalApp = useMemo(
    () => allDisplayApps.find((a) => a.id === activeModalAppId) || null,
    [allDisplayApps, activeModalAppId]
  );

  const runSync = useCallback(
    async (manual = false, overrideConfig?: HikariConfig) => {
      const targetConfig = overrideConfig || configRef.current;
      setIsSyncing(true);
      if (manual) {
        setSyncStatusText(
          'Checking latest GitHub Releases & scanning for new APKs...'
        );
      }

      const result = await syncReleasesAndDiscover(
        targetConfig.apps,
        targetConfig.githubUser,
        targetConfig.autoDiscover,
        targetConfig.hiddenRepos
      );

      setConfig((prev) => {
        const updatedMap = new Map(result.updatedApps.map((a) => [a.id, a]));
        return {
          ...prev,
          apps: prev.apps.map((app) => updatedMap.get(app.id) || app),
        };
      });
      setDiscoveredApps(result.discoveredApps);
      setIsSyncing(false);

      if (manual) {
        if (result.updatedCount > 0 || result.discoveredCount > 0) {
          setSyncStatusText(
            `Synced ${result.updatedCount} release(s)` +
              (result.discoveredCount > 0
                ? ` and auto-discovered ${result.discoveredCount} new APK(s).`
                : '.')
          );
          showToast(
            `Synced ${result.updatedCount + result.discoveredCount} app(s)`
          );
        } else {
          setSyncStatusText(
            'Showing saved app versions (public GitHub API unavailable or rate-limited).'
          );
          showToast('Showing saved app metadata');
        }
      }
    },
    [showToast]
  );

  // Initial GitHub Releases sync on page load
  useEffect(() => {
    runSync(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hash deep-linking (#app=<id> and #owner)
  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#app=')) {
        const targetId = hash.replace('#app=', '').trim();
        if (targetId) {
          setActiveModalAppId(targetId);
        }
      } else if (hash === '#owner') {
        setOwnerGateOpen(true);
      }
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Global keyboard shortcuts (Ctrl+Shift+E for Owner Studio, Escape to close modals)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (!ownerStudioOpen) {
          setOwnerGateOpen(true);
        }
      } else if (e.key === 'Escape') {
        setActiveModalAppId(null);
        setPrivacyOpen(false);
        setOwnerGateOpen(false);
        setOwnerStudioOpen(false);
        try {
          if (window.location.hash.startsWith('#app=')) {
            window.history.replaceState(null, '', '#apps');
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ownerStudioOpen]);

  // PWA installability & standalone detection
  useEffect(() => {
    const checkStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;

    setIsStandalone(checkStandalone());

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsStandalone(true);
        setDeferredInstallPrompt(null);
      }
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      if (!checkStandalone()) {
        setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
      }
    };

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredInstallPrompt(null);
      showToast('HikariDeck installed!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    mediaQuery.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, [showToast]);

  const handleInstallApp = async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsStandalone(true);
      setDeferredInstallPrompt(null);
    }
  };

  const canInstallPwa = Boolean(deferredInstallPrompt) && !isStandalone;

  const handleOpenAppModal = (appId: string) => {
    setActiveModalAppId(appId);
    try {
      window.history.replaceState(null, '', `#app=${appId}`);
    } catch {
      // ignore
    }
  };

  const handleCloseAppModal = () => {
    setActiveModalAppId(null);
    try {
      if (window.location.hash.startsWith('#app=')) {
        window.history.replaceState(null, '', '#apps');
      }
    } catch {
      // ignore
    }
  };

  const handleBrandLogoTap = () => {
    if (visualEditMode) return;
    logoTapCountRef.current += 1;
    if (logoTapTimerRef.current) window.clearTimeout(logoTapTimerRef.current);
    logoTapTimerRef.current = window.setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 1600);

    if (logoTapCountRef.current >= 5) {
      logoTapCountRef.current = 0;
      setOwnerGateOpen(true);
    }
  };

  const handleUpdateConfig = useCallback(
    (next: HikariConfig, resync = false) => {
      setConfig(next);
      saveConfigToStorage(next);
      if (resync) {
        runSync(false, next);
      }
    },
    [runSync]
  );

  const patchConfig = useCallback(
    (updater: (prev: HikariConfig) => HikariConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        saveConfigToStorage(next);
        return next;
      });
    },
    []
  );

  const handleResetDefaults = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const fresh = structuredClone(DEFAULT_CONFIG);
    setConfig(fresh);
    runSync(false, fresh);
    showToast('Reset to default settings!');
  };

  const categoryCounts = useMemo(
    () => ({
      all: allDisplayApps.length,
      media: allDisplayApps.filter((a) => a.category === 'media').length,
      manga: allDisplayApps.filter((a) => a.category === 'manga').length,
      dev: allDisplayApps.filter((a) => a.category === 'dev').length,
    }),
    [allDisplayApps]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDisplayApps.filter((app) => {
      const matchesCat =
        activeCategory === 'all' || app.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        app.name,
        app.categoryLabel,
        app.tagline,
        app.packageId,
        ...(app.tech || []),
        ...(app.features || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allDisplayApps, activeCategory, searchQuery]);

  const renderHeroHeadlineContent = () => {
    const headline = config.site.headline || 'Welcome to HikariDeck.';
    const brandName = `${config.brand.part1}${config.brand.part2}`;
    const highlightTarget =
      brandName && headline.includes(brandName)
        ? brandName
        : headline.includes('HikariDeck')
          ? 'HikariDeck'
          : null;

    if (highlightTarget) {
      const parts = headline.split(highlightTarget);
      return (
        <>
          {parts[0]}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-pink-400">
            {highlightTarget}
          </span>
          {parts.slice(1).join(highlightTarget)}
        </>
      );
    }
    return headline;
  };

  const githubProfileUrl =
    config.brand.githubUrl || `https://github.com/${config.githubUser}`;

  return (
    <div className={`min-h-screen flex flex-col ${visualEditMode ? 'pb-20' : ''}`}>
      {/* Sticky Glass Navigation */}
      <header className="glass-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBrandLogoTap}
            className="flex items-center gap-2.5 group shrink-0 text-left focus:outline-none cursor-pointer select-none"
            title={`${config.brand.part1}${config.brand.part2}`}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <span className="font-display font-extrabold text-sm text-white tracking-tight">
                <EditableText
                  value={config.brand.initials}
                  enabled={visualEditMode}
                  onChange={(initials) =>
                    patchConfig((p) => ({
                      ...p,
                      brand: { ...p.brand, initials: initials.slice(0, 4) },
                    }))
                  }
                />
              </span>
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight">
              <span className="text-[#F4F4F5]">
                <EditableText
                  value={config.brand.part1}
                  enabled={visualEditMode}
                  onChange={(part1) =>
                    patchConfig((p) => ({ ...p, brand: { ...p.brand, part1 } }))
                  }
                />
              </span>
              <span className="text-[#22D3EE]">
                <EditableText
                  value={config.brand.part2}
                  enabled={visualEditMode}
                  onChange={(part2) =>
                    patchConfig((p) => ({ ...p, brand: { ...p.brand, part2 } }))
                  }
                />
              </span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-zinc-400">
            <a
              href="#apps"
              className="px-3.5 py-2 rounded-lg hover:text-zinc-100 hover:bg-white/5 transition"
            >
              <EditableText
                value={config.brand.navAppStore}
                enabled={visualEditMode}
                onChange={(navAppStore) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navAppStore },
                  }))
                }
              />
            </a>
            <a
              href="#tools"
              className="px-3.5 py-2 rounded-lg hover:text-zinc-100 hover:bg-white/5 transition"
            >
              <EditableText
                value={config.brand.navOtherTools}
                enabled={visualEditMode}
                onChange={(navOtherTools) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navOtherTools },
                  }))
                }
              />
            </a>
            <a
              href="#stack"
              className="px-3.5 py-2 rounded-lg hover:text-zinc-100 hover:bg-white/5 transition"
            >
              <EditableText
                value={config.brand.navTechStack}
                enabled={visualEditMode}
                onChange={(navTechStack) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navTechStack },
                  }))
                }
              />
            </a>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="px-3.5 py-2 rounded-lg hover:text-zinc-100 hover:bg-white/5 transition cursor-pointer"
            >
              <EditableText
                value={config.brand.navPrivacy}
                enabled={visualEditMode}
                onChange={(navPrivacy) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navPrivacy },
                  }))
                }
              />
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {canInstallPwa && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Install App</span>
              </button>
            )}

            <a
              href={githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-xs sm:text-sm font-medium text-zinc-100 transition"
            >
              <Github className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">
                <EditableText
                  value={config.brand.githubLabel}
                  enabled={visualEditMode}
                  onChange={(githubLabel) =>
                    patchConfig((p) => ({
                      ...p,
                      brand: { ...p.brand, githubLabel },
                    }))
                  }
                />
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-obsidian-800 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-obsidian-950/95 px-4 py-3 space-y-1">
            <a
              href="#apps"
              onClick={() => {
                if (!visualEditMode) setMobileMenuOpen(false);
              }}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
            >
              <EditableText
                value={config.brand.navAppStore}
                enabled={visualEditMode}
                onChange={(navAppStore) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navAppStore },
                  }))
                }
              />
            </a>
            <a
              href="#tools"
              onClick={() => {
                if (!visualEditMode) setMobileMenuOpen(false);
              }}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
            >
              <EditableText
                value={config.brand.navOtherTools}
                enabled={visualEditMode}
                onChange={(navOtherTools) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navOtherTools },
                  }))
                }
              />
            </a>
            <a
              href="#stack"
              onClick={() => {
                if (!visualEditMode) setMobileMenuOpen(false);
              }}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
            >
              <EditableText
                value={config.brand.navTechStack}
                enabled={visualEditMode}
                onChange={(navTechStack) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navTechStack },
                  }))
                }
              />
            </a>
            <button
              type="button"
              onClick={() => {
                if (!visualEditMode) {
                  setMobileMenuOpen(false);
                  setPrivacyOpen(true);
                }
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white cursor-pointer"
            >
              <EditableText
                value={config.brand.navPrivacy}
                enabled={visualEditMode}
                onChange={(navPrivacy) =>
                  patchConfig((p) => ({
                    ...p,
                    brand: { ...p.brand, navPrivacy },
                  }))
                }
              />
            </button>
            {canInstallPwa && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleInstallApp();
                }}
                className="w-full flex items-center justify-center gap-2 mt-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Install App</span>
              </button>
            )}
          </div>
        )}
      </header>

      <main
        id="top"
        className="max-w-6xl w-full mx-auto px-4 sm:px-6 pb-20 flex-1"
      >
        {/* Hero Section */}
        <section className="pt-12 sm:pt-16 pb-12">
          <div className="glass-card rounded-3xl p-6 sm:p-10 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-medium mb-5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  <EditableText
                    value={config.site.badgeText}
                    enabled={visualEditMode}
                    onChange={(badgeText) =>
                      patchConfig((p) => ({
                        ...p,
                        site: { ...p.site, badgeText },
                      }))
                    }
                  />
                </span>
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-white leading-tight">
                <EditableText
                  value={config.site.headline}
                  enabled={visualEditMode}
                  onChange={(headline) =>
                    patchConfig((p) => ({
                      ...p,
                      site: { ...p.site, headline },
                    }))
                  }
                >
                  {renderHeroHeadlineContent()}
                </EditableText>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-zinc-300 leading-relaxed">
                <EditableText
                  value={config.site.subtext}
                  enabled={visualEditMode}
                  multiline
                  onChange={(subtext) =>
                    patchConfig((p) => ({
                      ...p,
                      site: { ...p.site, subtext },
                    }))
                  }
                />
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#apps"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition"
                >
                  <Smartphone className="w-4 h-4" />
                  <EditableText
                    value={config.site.primaryCta}
                    enabled={visualEditMode}
                    onChange={(primaryCta) =>
                      patchConfig((p) => ({
                        ...p,
                        site: { ...p.site, primaryCta },
                      }))
                    }
                  />
                </a>
                <a
                  href="#tools"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-zinc-200 font-medium text-sm transition"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <EditableText
                    value={config.site.secondaryCta}
                    enabled={visualEditMode}
                    onChange={(secondaryCta) =>
                      patchConfig((p) => ({
                        ...p,
                        site: { ...p.site, secondaryCta },
                      }))
                    }
                  />
                </a>
              </div>

              {/* Quick Facts Strip */}
              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {config.site.stats.map((stat, idx) => {
                  const isAutoCount =
                    stat.value.trim().toLowerCase() === 'auto' ||
                    (stat.isDynamicAppCount && !stat.value.trim());
                  const displayVal = isAutoCount
                    ? String(allDisplayApps.length)
                    : stat.value;
                  const colorCls =
                    STAT_COLOR_CLASSES[stat.color] || 'text-white';

                  return (
                    <div key={stat.id}>
                      <div
                        className={`font-display font-bold text-2xl tabular-nums ${colorCls}`}
                      >
                        <EditableText
                          value={stat.value}
                          enabled={visualEditMode}
                          onChange={(value) =>
                            patchConfig((p) => {
                              const nextStats = [...p.site.stats];
                              nextStats[idx] = { ...stat, value };
                              return {
                                ...p,
                                site: { ...p.site, stats: nextStats },
                              };
                            })
                          }
                        >
                          {displayVal}
                        </EditableText>
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        <EditableText
                          value={stat.label}
                          enabled={visualEditMode}
                          onChange={(label) =>
                            patchConfig((p) => {
                              const nextStats = [...p.site.stats];
                              nextStats[idx] = { ...stat, label };
                              return {
                                ...p,
                                site: { ...p.site, stats: nextStats },
                              };
                            })
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* App Store Section */}
        <section id="apps" className="pt-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
                <EditableText
                  value={config.sections.appStoreTitle}
                  enabled={visualEditMode}
                  onChange={(appStoreTitle) =>
                    patchConfig((p) => ({
                      ...p,
                      sections: { ...p.sections, appStoreTitle },
                    }))
                  }
                />
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                <EditableText
                  value={config.sections.appStoreSubtitle}
                  enabled={visualEditMode}
                  onChange={(appStoreSubtitle) =>
                    patchConfig((p) => ({
                      ...p,
                      sections: { ...p.sections, appStoreSubtitle },
                    }))
                  }
                />
              </p>
            </div>

            <button
              type="button"
              onClick={() => runSync(true)}
              disabled={isSyncing}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/10 text-xs font-medium text-zinc-200 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-indigo-400 ${
                  isSyncing ? 'animate-spin' : ''
                }`}
              />
              <span>Check Latest Releases</span>
            </button>
          </div>

          {/* Filter Bar + Search */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All Apps (${categoryCounts.all})` },
                  {
                    id: 'media',
                    label: `Media Players (${categoryCounts.media})`,
                  },
                  {
                    id: 'manga',
                    label: `Manga Ecosystem (${categoryCounts.manga})`,
                  },
                  { id: 'dev', label: `Dev Tools (${categoryCounts.dev})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    activeCategory === tab.id
                      ? 'bg-indigo-500 text-white'
                      : 'bg-obsidian-800 text-zinc-300 hover:bg-obsidian-700 border border-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search apps or features..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-400/70 transition"
              />
            </div>
          </div>

          {/* Release Sync Status Banner */}
          {syncStatusText && (
            <div className="mb-5 px-4 py-2.5 rounded-xl bg-obsidian-900/90 border border-white/10 text-xs text-zinc-400 flex items-center justify-between gap-2">
              <span>{syncStatusText}</span>
              <button
                type="button"
                onClick={() => setSyncStatusText(null)}
                className="text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Apps Grid */}
          {filteredApps.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredApps.map((app) => {
                const style =
                  CATEGORY_STYLES[app.category] || CATEGORY_STYLES.dev;
                const grad = app.gradient || style.gradient;
                const badge = app.badgeColor || style.badgeColor;
                const releaseUrl =
                  app.liveDownloadUrl ||
                  (app.repo
                    ? `https://github.com/${app.repo}/releases/latest`
                    : githubProfileUrl);
                const downloadLabel = app.liveDownloadUrl
                  ? 'Direct APK'
                  : app.repo
                    ? 'Releases'
                    : 'GitHub';
                const canInlineEditApp = visualEditMode && !app.isAutoDiscovered;

                const updateThisApp = (patch: Partial<AppItem>) => {
                  patchConfig((p) => ({
                    ...p,
                    apps: p.apps.map((item) =>
                      item.id === app.id ? { ...item, ...patch } : item
                    ),
                  }));
                };

                return (
                  <article
                    key={app.id}
                    onClick={() => {
                      if (!visualEditMode) handleOpenAppModal(app.id);
                    }}
                    className="app-card glass-card rounded-2xl p-5 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${grad} flex items-center justify-center shadow-lg shrink-0`}
                          >
                            <AppIcon category={app.category} appId={app.id} />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display font-bold text-lg text-white leading-tight truncate">
                              <EditableText
                                value={app.name}
                                enabled={canInlineEditApp}
                                onChange={(name) => updateThisApp({ name })}
                              />
                            </h3>
                            <span
                              className={`inline-block mt-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge}`}
                            >
                              <EditableText
                                value={app.categoryLabel || app.category}
                                enabled={canInlineEditApp}
                                onChange={(categoryLabel) =>
                                  updateThisApp({ categoryLabel })
                                }
                              />
                            </span>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-lg bg-obsidian-950 border border-white/10 font-mono text-[11px] text-zinc-300 shrink-0">
                          <EditableText
                            value={app.version || 'Latest'}
                            enabled={canInlineEditApp}
                            onChange={(version) => updateThisApp({ version })}
                          />
                        </span>
                      </div>

                      <p className="text-sm text-zinc-300 leading-relaxed">
                        <EditableText
                          value={app.tagline}
                          enabled={canInlineEditApp}
                          multiline
                          onChange={(tagline) => updateThisApp({ tagline })}
                        />
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(app.tech || []).slice(0, 3).map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-white/5 text-[11px] text-zinc-400"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-zinc-500 truncate">
                        <EditableText
                          value={app.apkSize || 'Android APK'}
                          enabled={canInlineEditApp}
                          onChange={(apkSize) => updateThisApp({ apkSize })}
                        />
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenAppModal(app.id);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs font-medium text-zinc-200 transition cursor-pointer"
                        >
                          Details
                        </button>
                        <a
                          href={releaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {downloadLabel}
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-10 text-center">
              <p className="text-zinc-300 font-medium">
                No apps match your search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-indigo-500/20 text-indigo-300 text-xs font-semibold hover:bg-indigo-500/30 transition cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* Other Tools & Applets */}
        <section id="tools" className="pt-14 scroll-mt-20">
          <div className="mb-6">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
              <EditableText
                value={config.sections.otherToolsTitle}
                enabled={visualEditMode}
                onChange={(otherToolsTitle) =>
                  patchConfig((p) => ({
                    ...p,
                    sections: { ...p.sections, otherToolsTitle },
                  }))
                }
              />
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              <EditableText
                value={config.sections.otherToolsSubtitle}
                enabled={visualEditMode}
                onChange={(otherToolsSubtitle) =>
                  patchConfig((p) => ({
                    ...p,
                    sections: { ...p.sections, otherToolsSubtitle },
                  }))
                }
              />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {config.otherTools.map((tool, idx) => (
              <div
                key={tool.id}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        TOOL_BADGE_CLASSES[tool.badgeColor] ||
                        TOOL_BADGE_CLASSES.cyan
                      }`}
                    >
                      <EditableText
                        value={tool.badge}
                        enabled={visualEditMode}
                        onChange={(badge) =>
                          patchConfig((p) => {
                            const next = [...p.otherTools];
                            next[idx] = { ...tool, badge };
                            return { ...p, otherTools: next };
                          })
                        }
                      />
                    </span>
                    {renderToolIcon(tool.icon)}
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">
                    <EditableText
                      value={tool.name}
                      enabled={visualEditMode}
                      onChange={(name) =>
                        patchConfig((p) => {
                          const next = [...p.otherTools];
                          next[idx] = { ...tool, name };
                          return { ...p, otherTools: next };
                        })
                      }
                    />
                  </h3>
                  <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">
                    <EditableText
                      value={tool.description}
                      enabled={visualEditMode}
                      multiline
                      onChange={(description) =>
                        patchConfig((p) => {
                          const next = [...p.otherTools];
                          next[idx] = { ...tool, description };
                          return { ...p, otherTools: next };
                        })
                      }
                    />
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/5 text-xs font-mono text-zinc-500">
                  <EditableText
                    value={tool.footer}
                    enabled={visualEditMode}
                    onChange={(footer) =>
                      patchConfig((p) => {
                        const next = [...p.otherTools];
                        next[idx] = { ...tool, footer };
                        return { ...p, otherTools: next };
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tech Stack Section */}
        <section id="stack" className="pt-14 scroll-mt-20">
          <div className="mb-6">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
              <EditableText
                value={config.sections.techStackTitle}
                enabled={visualEditMode}
                onChange={(techStackTitle) =>
                  patchConfig((p) => ({
                    ...p,
                    sections: { ...p.sections, techStackTitle },
                  }))
                }
              />
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              <EditableText
                value={config.sections.techStackSubtitle}
                enabled={visualEditMode}
                onChange={(techStackSubtitle) =>
                  patchConfig((p) => ({
                    ...p,
                    sections: { ...p.sections, techStackSubtitle },
                  }))
                }
              />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {config.techGroups.map((group, gIdx) => (
              <div key={group.id} className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      TECH_ACCENT_CLASSES[group.accent] ||
                      TECH_ACCENT_CLASSES.indigo
                    }`}
                  >
                    {renderTechGroupIcon(group.icon)}
                  </div>
                  <h3 className="font-display font-bold text-base text-white">
                    <EditableText
                      value={group.title}
                      enabled={visualEditMode}
                      onChange={(title) =>
                        patchConfig((p) => {
                          const next = [...p.techGroups];
                          next[gIdx] = { ...group, title };
                          return { ...p, techGroups: next };
                        })
                      }
                    />
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item, pIdx) => (
                    <span
                      key={`${group.id}-${pIdx}`}
                      className="px-3 py-1.5 rounded-xl bg-obsidian-800 border border-white/10 text-xs font-medium text-zinc-200"
                    >
                      <EditableText
                        value={item}
                        enabled={visualEditMode}
                        onChange={(nextLabel) =>
                          patchConfig((p) => {
                            const nextGroups = [...p.techGroups];
                            const nextItems = [...group.items];
                            nextItems[pIdx] = nextLabel;
                            nextGroups[gIdx] = { ...group, items: nextItems };
                            return { ...p, techGroups: nextGroups };
                          })
                        }
                      />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-zinc-300">
              <EditableText
                value={config.footer.brandPart1}
                enabled={visualEditMode}
                onChange={(brandPart1) =>
                  patchConfig((p) => ({
                    ...p,
                    footer: { ...p.footer, brandPart1 },
                  }))
                }
              />
              <span className="text-cyan-400">
                <EditableText
                  value={config.footer.brandPart2}
                  enabled={visualEditMode}
                  onChange={(brandPart2) =>
                    patchConfig((p) => ({
                      ...p,
                      footer: { ...p.footer, brandPart2 },
                    }))
                  }
                />
              </span>
            </span>
            <span>·</span>
            <span>
              <EditableText
                value={config.footer.tagline}
                enabled={visualEditMode}
                onChange={(tagline) =>
                  patchConfig((p) => ({
                    ...p,
                    footer: { ...p.footer, tagline },
                  }))
                }
              />
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-zinc-200 transition cursor-pointer"
            >
              <EditableText
                value={config.footer.privacyLabel}
                enabled={visualEditMode}
                onChange={(privacyLabel) =>
                  patchConfig((p) => ({
                    ...p,
                    footer: { ...p.footer, privacyLabel },
                  }))
                }
              />
            </button>
            <a
              href={githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition"
            >
              <EditableText
                value={config.footer.githubLabel}
                enabled={visualEditMode}
                onChange={(githubLabel) =>
                  patchConfig((p) => ({
                    ...p,
                    footer: { ...p.footer, githubLabel },
                  }))
                }
              />
            </a>
          </div>
        </footer>
      </main>

      {/* Modals */}
      <AppModal
        app={activeModalApp}
        githubUser={config.githubUser}
        onClose={handleCloseAppModal}
        onOpenPrivacy={() => {
          handleCloseAppModal();
          setPrivacyOpen(true);
        }}
        onCopy={copyText}
      />

      <PrivacyModal
        open={privacyOpen}
        policy={config.privacyPolicy}
        visualEditMode={visualEditMode}
        onUpdatePolicy={(privacyPolicy) =>
          patchConfig((p) => ({ ...p, privacyPolicy }))
        }
        onClose={() => setPrivacyOpen(false)}
      />

      <OwnerGateModal
        open={ownerGateOpen}
        expectedPassword={config.ownerPassword}
        onClose={() => setOwnerGateOpen(false)}
        onUnlocked={() => {
          setOwnerGateOpen(false);
          setOwnerStudioOpen(true);
        }}
      />

      <OwnerStudioModal
        open={ownerStudioOpen}
        config={config}
        discoveredApps={discoveredApps}
        onClose={() => setOwnerStudioOpen(false)}
        onEnableVisualEditMode={() => {
          setOwnerStudioOpen(false);
          setVisualEditMode(true);
          showToast('Visual Edit Mode ON — click any text to edit');
        }}
        onUpdateConfig={handleUpdateConfig}
        onResetDefaults={handleResetDefaults}
        onToast={showToast}
        onCopy={copyText}
      />

      {/* Hidden Owner Visual Edit Mode Floating Toolbar */}
      {visualEditMode && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-lg px-3.5 py-2.5 rounded-2xl glass-card border border-cyan-400/40 shadow-2xl shadow-cyan-500/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-semibold text-cyan-300 whitespace-nowrap">
              Visual Edit Mode ON
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                saveConfigToStorage(config);
                showToast('All visual edits saved locally!');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={() => setOwnerStudioOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold transition cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Open Studio
            </button>
            <button
              type="button"
              onClick={() => {
                setVisualEditMode(false);
                showToast('Exited Visual Edit Mode');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-zinc-300 text-xs font-semibold transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 z-50 px-4 py-2.5 rounded-xl bg-obsidian-800 border border-indigo-400/40 text-xs font-medium text-zinc-100 shadow-xl ${
            visualEditMode ? 'bottom-20' : 'bottom-5'
          }`}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
