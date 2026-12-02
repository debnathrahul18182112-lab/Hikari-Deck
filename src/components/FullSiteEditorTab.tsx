import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  AccentTone,
  HikariConfig,
  TechGroupIconName,
  ToolIconName,
} from '../types';

interface FullSiteEditorTabProps {
  config: HikariConfig;
  onUpdateConfig: (next: HikariConfig, resync?: boolean) => void;
  onResetDefaults: () => void;
  onToast: (message: string) => void;
}

type AccordionKey =
  | 'brand'
  | 'hero'
  | 'headings'
  | 'tools'
  | 'tech'
  | 'footerPrivacy';

export function FullSiteEditorTab({
  config,
  onUpdateConfig,
  onResetDefaults,
  onToast,
}: FullSiteEditorTabProps) {
  const [openSection, setOpenSection] = useState<AccordionKey | null>('brand');
  const [passwordDraft, setPasswordDraft] = useState(config.ownerPassword);
  const [newTechInputs, setNewTechInputs] = useState<Record<string, string>>(
    {}
  );

  useEffect(() => {
    setPasswordDraft(config.ownerPassword);
  }, [config.ownerPassword]);

  const toggle = (key: AccordionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const updateBrand = (patch: Partial<HikariConfig['brand']>) => {
    onUpdateConfig({ ...config, brand: { ...config.brand, ...patch } }, false);
  };

  const updateSite = (patch: Partial<HikariConfig['site']>) => {
    onUpdateConfig({ ...config, site: { ...config.site, ...patch } }, false);
  };

  const updateSections = (patch: Partial<HikariConfig['sections']>) => {
    onUpdateConfig(
      { ...config, sections: { ...config.sections, ...patch } },
      false
    );
  };

  const updateFooter = (patch: Partial<HikariConfig['footer']>) => {
    onUpdateConfig(
      { ...config, footer: { ...config.footer, ...patch } },
      false
    );
  };

  const updatePrivacy = (patch: Partial<HikariConfig['privacyPolicy']>) => {
    onUpdateConfig(
      { ...config, privacyPolicy: { ...config.privacyPolicy, ...patch } },
      false
    );
  };

  const handleSavePassword = () => {
    const trimmed = passwordDraft.trim();
    if (!trimmed) {
      onToast('Password cannot be empty');
      return;
    }
    onUpdateConfig({ ...config, ownerPassword: trimmed }, false);
    onToast('Owner password updated!');
  };

  const addToolCard = () => {
    const nextTools = [
      ...config.otherTools,
      {
        id: `tool-${Date.now()}`,
        name: 'New Tool',
        badge: 'Utility',
        badgeColor: 'cyan' as const,
        icon: 'sparkles' as const,
        description: 'Short description of your companion tool or applet.',
        footer: 'Web Utility',
      },
    ];
    onUpdateConfig({ ...config, otherTools: nextTools }, false);
    onToast('Tool card added');
  };

  const addTechGroup = () => {
    const nextGroups = [
      ...config.techGroups,
      {
        id: `tech-${Date.now()}`,
        title: 'New Tech Group',
        accent: 'emerald' as const,
        icon: 'code' as const,
        items: ['TypeScript'],
      },
    ];
    onUpdateConfig({ ...config, techGroups: nextGroups }, false);
    onToast('Tech group added');
  };

  const addTechPill = (groupIdx: number, groupId: string) => {
    const value = (newTechInputs[groupId] || '').trim();
    if (!value) return;
    const nextGroups = [...config.techGroups];
    const group = nextGroups[groupIdx];
    nextGroups[groupIdx] = {
      ...group,
      items: [...group.items, value],
    };
    onUpdateConfig({ ...config, techGroups: nextGroups }, false);
    setNewTechInputs((prev) => ({ ...prev, [groupId]: '' }));
  };

  const addPrivacySection = () => {
    const nextSections = [
      ...config.privacyPolicy.sections,
      {
        id: `privacy-${Date.now()}`,
        heading: `${config.privacyPolicy.sections.length + 1}. New Section`,
        body: 'Enter privacy details here.',
      },
    ];
    updatePrivacy({ sections: nextSections });
    onToast('Privacy section added');
  };

  const accordionBtnClass =
    'w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-zinc-200 hover:bg-white/5 transition cursor-pointer';

  return (
    <div className="space-y-3">
      <p className="text-xs text-zinc-400">
        Every change saves immediately to your browser. Use{' '}
        <span className="text-cyan-300 font-semibold">Export / Push Live</span>{' '}
        when ready to publish globally.
      </p>

      {/* 1. Brand, Navbar & Password */}
      <div className="rounded-2xl bg-obsidian-950 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('brand')}
          className={accordionBtnClass}
        >
          <span>1. Brand, Navbar &amp; Password</span>
          {openSection === 'brand' ? (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          )}
        </button>

        {openSection === 'brand' && (
          <div className="px-4 pb-4 pt-1 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Logo Initials
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={config.brand.initials}
                  onChange={(e) => updateBrand({ initials: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-display font-bold focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Brand Part 1 (White)
                </label>
                <input
                  type="text"
                  value={config.brand.part1}
                  onChange={(e) => updateBrand({ part1: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Brand Part 2 (Cyan)
                </label>
                <input
                  type="text"
                  value={config.brand.part2}
                  onChange={(e) => updateBrand({ part2: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Nav Link 1
                </label>
                <input
                  type="text"
                  value={config.brand.navAppStore}
                  onChange={(e) => updateBrand({ navAppStore: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Nav Link 2
                </label>
                <input
                  type="text"
                  value={config.brand.navOtherTools}
                  onChange={(e) =>
                    updateBrand({ navOtherTools: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Nav Link 3
                </label>
                <input
                  type="text"
                  value={config.brand.navTechStack}
                  onChange={(e) =>
                    updateBrand({ navTechStack: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Nav Link 4
                </label>
                <input
                  type="text"
                  value={config.brand.navPrivacy}
                  onChange={(e) => updateBrand({ navPrivacy: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  GitHub Button Label
                </label>
                <input
                  type="text"
                  value={config.brand.githubLabel}
                  onChange={(e) => updateBrand({ githubLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  GitHub Button URL
                </label>
                <input
                  type="url"
                  value={config.brand.githubUrl}
                  onChange={(e) => updateBrand({ githubUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Owner Password
                </label>
                <input
                  type="password"
                  value={passwordDraft}
                  onChange={(e) => setPasswordDraft(e.target.value)}
                  placeholder="Enter new owner password..."
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSavePassword}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white transition cursor-pointer"
                >
                  Update Password
                </button>
                <button
                  type="button"
                  onClick={onResetDefaults}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 text-xs text-zinc-300 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Local Edits
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Hero & Stats */}
      <div className="rounded-2xl bg-obsidian-950 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('hero')}
          className={accordionBtnClass}
        >
          <span>2. Hero &amp; Quick Stats</span>
          {openSection === 'hero' ? (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          )}
        </button>

        {openSection === 'hero' && (
          <div className="px-4 pb-4 pt-1 border-t border-white/10 space-y-3">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Hero Top Badge
              </label>
              <input
                type="text"
                value={config.site.badgeText}
                onChange={(e) => updateSite({ badgeText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Hero Headline
              </label>
              <input
                type="text"
                value={config.site.headline}
                onChange={(e) => updateSite({ headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                Hero Subtext
              </label>
              <textarea
                rows={3}
                value={config.site.subtext}
                onChange={(e) => updateSite({ subtext: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={config.site.primaryCta}
                  onChange={(e) => updateSite({ primaryCta: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={config.site.secondaryCta}
                  onChange={(e) => updateSite({ secondaryCta: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-300">
                  Stat Cards (use &quot;auto&quot; for live app count)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {config.site.stats.map((stat, idx) => (
                  <div
                    key={stat.id}
                    className="p-3 rounded-xl bg-obsidian-900 border border-white/10 space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">
                          Value
                        </label>
                        <input
                          type="text"
                          value={stat.value}
                          onChange={(e) => {
                            const nextStats = [...config.site.stats];
                            nextStats[idx] = {
                              ...stat,
                              value: e.target.value,
                            };
                            updateSite({ stats: nextStats });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-zinc-500 mb-0.5">
                          Color
                        </label>
                        <select
                          value={stat.color}
                          onChange={(e) => {
                            const nextStats = [...config.site.stats];
                            nextStats[idx] = {
                              ...stat,
                              color: e.target.value as AccentTone,
                            };
                            updateSite({ stats: nextStats });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="white">White</option>
                          <option value="indigo">Indigo</option>
                          <option value="cyan">Cyan</option>
                          <option value="emerald">Emerald</option>
                          <option value="pink">Pink</option>
                          <option value="amber">Amber</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-0.5">
                        Label
                      </label>
                      <input
                        type="text"
                        value={stat.label}
                        onChange={(e) => {
                          const nextStats = [...config.site.stats];
                          nextStats[idx] = { ...stat, label: e.target.value };
                          updateSite({ stats: nextStats });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Section Headings */}
      <div className="rounded-2xl bg-obsidian-950 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('headings')}
          className={accordionBtnClass}
        >
          <span>3. Section Headings</span>
          {openSection === 'headings' ? (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          )}
        </button>

        {openSection === 'headings' && (
          <div className="px-4 pb-4 pt-1 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  App Store Title
                </label>
                <input
                  type="text"
                  value={config.sections.appStoreTitle}
                  onChange={(e) =>
                    updateSections({ appStoreTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  App Store Subtitle
                </label>
                <input
                  type="text"
                  value={config.sections.appStoreSubtitle}
                  onChange={(e) =>
                    updateSections({ appStoreSubtitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Other Tools Title
                </label>
                <input
                  type="text"
                  value={config.sections.otherToolsTitle}
                  onChange={(e) =>
                    updateSections({ otherToolsTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Other Tools Subtitle
                </label>
                <input
                  type="text"
                  value={config.sections.otherToolsSubtitle}
                  onChange={(e) =>
                    updateSections({ otherToolsSubtitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Tech Stack Title
                </label>
                <input
                  type="text"
                  value={config.sections.techStackTitle}
                  onChange={(e) =>
                    updateSections({ techStackTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Tech Stack Subtitle
                </label>
                <input
                  type="text"
                  value={config.sections.techStackSubtitle}
                  onChange={(e) =>
                    updateSections({ techStackSubtitle: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Other Tools Cards (CRUD) */}
      <div className="rounded-2xl bg-obsidian-950 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('tools')}
          className={accordionBtnClass}
        >
          <span>4. Other Tools Cards ({config.otherTools.length})</span>
          {openSection === 'tools' ? (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          )}
        </button>

        {openSection === 'tools' && (
          <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-3">
            {config.otherTools.map((tool, idx) => (
              <div
                key={tool.id}
                className="p-3.5 rounded-xl bg-obsidian-900 border border-white/10 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    Tool #{idx + 1}: {tool.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = config.otherTools.filter((_, i) => i !== idx);
                      onUpdateConfig({ ...config, otherTools: next }, false);
                      onToast('Tool card removed');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-[11px] text-pink-300 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-zinc-500 mb-0.5">
                      Title
                    </label>
                    <input
                      type="text"
                      value={tool.name}
                      onChange={(e) => {
                        const next = [...config.otherTools];
                        next[idx] = { ...tool, name: e.target.value };
                        onUpdateConfig({ ...config, otherTools: next }, false);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-500 mb-0.5">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      value={tool.badge}
                      onChange={(e) => {
                        const next = [...config.otherTools];
                        next[idx] = { ...tool, badge: e.target.value };
                        onUpdateConfig({ ...config, otherTools: next }, false);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-0.5">
                        Color
                      </label>
                      <select
                        value={tool.badgeColor}
                        onChange={(e) => {
                          const next = [...config.otherTools];
                          next[idx] = {
                            ...tool,
                            badgeColor: e.target.value as Exclude<
                              AccentTone,
                              'white'
                            >,
                          };
                          onUpdateConfig(
                            { ...config, otherTools: next },
                            false
                          );
                        }}
                        className="w-full px-2 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white"
                      >
                        <option value="amber">Amber</option>
                        <option value="cyan">Cyan</option>
                        <option value="pink">Pink</option>
                        <option value="indigo">Indigo</option>
                        <option value="emerald">Emerald</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-500 mb-0.5">
                        Icon
                      </label>
                      <select
                        value={tool.icon}
                        onChange={(e) => {
                          const next = [...config.otherTools];
                          next[idx] = {
                            ...tool,
                            icon: e.target.value as ToolIconName,
                          };
                          onUpdateConfig(
                            { ...config, otherTools: next },
                            false
                          );
                        }}
                        className="w-full px-2 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white"
                      >
                        <option value="globe">Globe</option>
                        <option value="git-branch">Git</option>
                        <option value="info">Info</option>
                        <option value="sparkles">Sparkles</option>
                        <option value="terminal">Terminal</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-500 mb-0.5">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={tool.description}
                    onChange={(e) => {
                      const next = [...config.otherTools];
                      next[idx] = { ...tool, description: e.target.value };
                      onUpdateConfig({ ...config, otherTools: next }, false);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-zinc-500 mb-0.5">
                    Footer Tag
                  </label>
                  <input
                    type="text"
                    value={tool.footer}
                    onChange={(e) => {
                      const next = [...config.otherTools];
                      next[idx] = { ...tool, footer: e.target.value };
                      onUpdateConfig({ ...config, otherTools: next }, false);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addToolCard}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tool Card
            </button>
          </div>
        )}
      </div>

      {/* 5. Tech Stack Groups (CRUD) */}
      <div className="rounded-2xl bg-obsidian-950 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('tech')}
          className={accordionBtnClass}
        >
          <span>5. Tech Stack Groups ({config.techGroups.length})</span>
          {openSection === 'tech' ? (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          )}
        </button>

        {openSection === 'tech' && (
          <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-3">
            {config.techGroups.map((group, gIdx) => (
              <div
                key={group.id}
                className="p-3.5 rounded-xl bg-obsidian-900 border border-white/10 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex-1 min-w-[180px] grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={group.title}
                      onChange={(e) => {
                        const next = [...config.techGroups];
                        next[gIdx] = { ...group, title: e.target.value };
                        onUpdateConfig({ ...config, techGroups: next }, false);
                      }}
                      className="sm:col-span-1 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white font-semibold focus:outline-none focus:border-cyan-400"
                    />
                    <select
                      value={group.accent}
                      onChange={(e) => {
                        const next = [...config.techGroups];
                        next[gIdx] = {
                          ...group,
                          accent: e.target.value as Exclude<
                            AccentTone,
                            'white'
                          >,
                        };
                        onUpdateConfig({ ...config, techGroups: next }, false);
                      }}
                      className="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white"
                    >
                      <option value="indigo">Indigo Accent</option>
                      <option value="cyan">Cyan Accent</option>
                      <option value="emerald">Emerald Accent</option>
                      <option value="pink">Pink Accent</option>
                      <option value="amber">Amber Accent</option>
                    </select>
                    <select
                      value={group.icon}
                      onChange={(e) => {
                        const next = [...config.techGroups];
                        next[gIdx] = {
                          ...group,
                          icon: e.target.value as TechGroupIconName,
                        };
                        onUpdateConfig({ ...config, techGroups: next }, false);
                      }}
                      className="px-2 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white"
                    >
                      <option value="layers">Layers Icon</option>
                      <option value="terminal">Terminal Icon</option>
                      <option value="code">Code Icon</option>
                      <option value="cpu">CPU Icon</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = config.techGroups.filter(
                        (_, i) => i !== gIdx
                      );
                      onUpdateConfig({ ...config, techGroups: next }, false);
                      onToast('Tech group removed');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-[11px] text-pink-300 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>

                {/* Tech Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((pill, pIdx) => (
                    <span
                      key={`${pill}-${pIdx}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-zinc-200"
                    >
                      {pill}
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...config.techGroups];
                          next[gIdx] = {
                            ...group,
                            items: group.items.filter((_, i) => i !== pIdx),
                          };
                          onUpdateConfig(
                            { ...config, techGroups: next },
                            false
                          );
                        }}
                        aria-label={`Remove ${pill}`}
                        className="text-zinc-500 hover:text-pink-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newTechInputs[group.id] || ''}
                    onChange={(e) =>
                      setNewTechInputs((prev) => ({
                        ...prev,
                        [group.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTechPill(gIdx, group.id);
                      }
                    }}
                    placeholder="Add tech tag (e.g. Firebase, Hilt)..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => addTechPill(gIdx, group.id)}
                    className="px-3 py-1.5 rounded-lg bg-obsidian-800 hover:bg-obsidian-700 text-xs font-semibold text-zinc-200 transition cursor-pointer"
                  >
                    Add Tag
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addTechGroup}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Tech Group
            </button>
          </div>
        )}
      </div>

      {/* 6. Footer & Privacy Policy */}
      <div className="rounded-2xl bg-obsidian-950 border border-white/10 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('footerPrivacy')}
          className={accordionBtnClass}
        >
          <span>6. Footer &amp; Privacy Policy</span>
          {openSection === 'footerPrivacy' ? (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          )}
        </button>

        {openSection === 'footerPrivacy' && (
          <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Footer Brand Part 1
                </label>
                <input
                  type="text"
                  value={config.footer.brandPart1}
                  onChange={(e) => updateFooter({ brandPart1: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Footer Brand Part 2
                </label>
                <input
                  type="text"
                  value={config.footer.brandPart2}
                  onChange={(e) => updateFooter({ brandPart2: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Footer Tagline / Copyright
                </label>
                <input
                  type="text"
                  value={config.footer.tagline}
                  onChange={(e) => updateFooter({ tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Footer Privacy Link Label
                </label>
                <input
                  type="text"
                  value={config.footer.privacyLabel}
                  onChange={(e) =>
                    updateFooter({ privacyLabel: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Footer GitHub Link Label
                </label>
                <input
                  type="text"
                  value={config.footer.githubLabel}
                  onChange={(e) =>
                    updateFooter({ githubLabel: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-3">
              <div className="text-xs font-semibold text-cyan-300">
                Privacy Policy Modal Content
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Modal Title
                </label>
                <input
                  type="text"
                  value={config.privacyPolicy.title}
                  onChange={(e) => updatePrivacy({ title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Intro Paragraph
                </label>
                <textarea
                  rows={2}
                  value={config.privacyPolicy.intro}
                  onChange={(e) => updatePrivacy({ intro: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-obsidian-900 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-2.5">
                {config.privacyPolicy.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="p-3 rounded-xl bg-obsidian-900 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) => {
                          const next = [...config.privacyPolicy.sections];
                          next[idx] = { ...sec, heading: e.target.value };
                          updatePrivacy({ sections: next });
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-white font-semibold focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = config.privacyPolicy.sections.filter(
                            (_, i) => i !== idx
                          );
                          updatePrivacy({ sections: next });
                          onToast('Privacy section removed');
                        }}
                        className="p-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 cursor-pointer"
                        aria-label="Delete section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={sec.body}
                      onChange={(e) => {
                        const next = [...config.privacyPolicy.sections];
                        next[idx] = { ...sec, body: e.target.value };
                        updatePrivacy({ sections: next });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-obsidian-950 border border-white/10 text-xs text-zinc-300 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addPrivacySection}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Privacy Section
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
