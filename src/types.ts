export type AppCategory = 'media' | 'manga' | 'dev';

export type AccentTone = 'white' | 'indigo' | 'cyan' | 'emerald' | 'pink' | 'amber';

export type ToolIconName = 'globe' | 'git-branch' | 'info' | 'sparkles' | 'terminal';

export type TechGroupIconName = 'layers' | 'terminal' | 'code' | 'cpu';

export interface AppItem {
  id: string;
  name: string;
  formerName?: string;
  category: AppCategory;
  categoryLabel: string;
  version: string;
  apkSize: string;
  packageId: string;
  repo: string;
  aliases?: string[];
  tagline: string;
  description: string;
  gradient?: string;
  badgeColor?: string;
  features: string[];
  releaseNotes: string;
  tech: string[];
  liveDownloadUrl: string;
  isAutoDiscovered?: boolean;
}

export interface BrandConfig {
  initials: string;
  part1: string;
  part2: string;
  navAppStore: string;
  navOtherTools: string;
  navTechStack: string;
  navPrivacy: string;
  githubLabel: string;
  githubUrl: string;
}

export interface HeroStatItem {
  id: string;
  value: string;
  label: string;
  color: AccentTone;
  isDynamicAppCount?: boolean;
}

export interface SiteSettings {
  badgeText: string;
  headline: string;
  subtext: string;
  primaryCta: string;
  secondaryCta: string;
  stats: HeroStatItem[];
}

export interface SectionHeadings {
  appStoreTitle: string;
  appStoreSubtitle: string;
  otherToolsTitle: string;
  otherToolsSubtitle: string;
  techStackTitle: string;
  techStackSubtitle: string;
}

export interface ToolCardItem {
  id: string;
  name: string;
  badge: string;
  badgeColor: Exclude<AccentTone, 'white'>;
  icon: ToolIconName;
  description: string;
  footer: string;
}

export interface TechStackGroup {
  id: string;
  title: string;
  accent: Exclude<AccentTone, 'white'>;
  icon: TechGroupIconName;
  items: string[];
}

export interface FooterConfig {
  brandPart1: string;
  brandPart2: string;
  tagline: string;
  privacyLabel: string;
  githubLabel: string;
}

export interface PrivacyPolicySection {
  id: string;
  heading: string;
  body: string;
}

export interface PrivacyPolicyConfig {
  title: string;
  intro: string;
  sections: PrivacyPolicySection[];
}

export interface HikariConfig {
  ownerPassword: string;
  githubUser: string;
  autoDiscover: boolean;
  hiddenRepos: string[];
  brand: BrandConfig;
  site: SiteSettings;
  sections: SectionHeadings;
  otherTools: ToolCardItem[];
  techGroups: TechStackGroup[];
  footer: FooterConfig;
  privacyPolicy: PrivacyPolicyConfig;
  apps: AppItem[];
}

export interface GitHubReleaseAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

export interface GitHubRelease {
  id: number;
  tag_name?: string;
  name?: string;
  body?: string;
  published_at?: string;
  html_url: string;
  assets?: GitHubReleaseAsset[];
}
