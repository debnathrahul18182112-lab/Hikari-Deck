export type AppCategory = 'media' | 'manga' | 'dev';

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

export interface SiteSettings {
  badgeText: string;
  headline: string;
  subtext: string;
}

export interface HikariConfig {
  ownerPassword: string;
  githubUser: string;
  autoDiscover: boolean;
  hiddenRepos: string[];
  site: SiteSettings;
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
