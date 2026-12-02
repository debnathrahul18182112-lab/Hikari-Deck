import { AppItem, GitHubRelease, GitHubReleaseAsset } from '../types';

/**
 * Normalizes a repo or app identifier by lowercasing, stripping trailing "-release"
 * suffixes, and removing all non-alphanumeric characters so source repos and
 * "-RELEASE" repos strictly map to the same canonical key.
 */
export function normalizeRepoKey(value: string): string {
  const withoutOwner = String(value || '').includes('/')
    ? String(value).split('/').pop() || ''
    : String(value || '');

  return withoutOwner
    .trim()
    .toLowerCase()
    .replace(/-release$/i, '')
    .replace(/[^a-z0-9]/g, '');
}

export function isHiddenRepo(
  repoFullName: string,
  repoName: string,
  hiddenRepos: string[]
): boolean {
  if (!Array.isArray(hiddenRepos) || hiddenRepos.length === 0) return false;
  const fullLower = String(repoFullName || '').trim().toLowerCase();
  const nameLower = String(repoName || '').trim().toLowerCase();
  const normName = normalizeRepoKey(repoName);

  return hiddenRepos.some((entry) => {
    const clean = String(entry || '').trim().toLowerCase();
    if (!clean) return false;
    if (clean === fullLower || clean === nameLower) return true;
    const normEntry = normalizeRepoKey(clean);
    return Boolean(normEntry) && normEntry === normName;
  });
}

export function isKnownAppRepo(
  repoFullName: string,
  repoName: string,
  configuredApps: AppItem[]
): boolean {
  const fullLower = String(repoFullName || '').trim().toLowerCase();
  const nameLower = String(repoName || '').trim().toLowerCase();
  const normRepo = normalizeRepoKey(repoName);

  return configuredApps.some((app) => {
    if (app.repo && app.repo.trim().toLowerCase() === fullLower) return true;
    if (app.repo && normalizeRepoKey(app.repo) === normRepo) return true;
    if (normalizeRepoKey(app.name) === normRepo) return true;
    if (normalizeRepoKey(app.id) === normRepo) return true;
    if (Array.isArray(app.aliases)) {
      return app.aliases.some(
        (alias) =>
          alias.trim().toLowerCase() === nameLower ||
          alias.trim().toLowerCase() === fullLower ||
          normalizeRepoKey(alias) === normRepo
      );
    }
    return false;
  });
}

export function selectPreferredApkAsset(
  assets?: GitHubReleaseAsset[]
): GitHubReleaseAsset | undefined {
  if (!Array.isArray(assets)) return undefined;
  return (
    assets.find((a) => a.name && a.name.toLowerCase().endsWith('-latest.apk')) ||
    assets.find((a) => a.name && a.name.toLowerCase().endsWith('.apk'))
  );
}

export function formatApkSizeMb(bytes?: number): string {
  if (!bytes || bytes <= 0) return 'Android APK';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface SyncResult {
  updatedApps: AppItem[];
  discoveredApps: AppItem[];
  updatedCount: number;
  discoveredCount: number;
}

interface GitHubRepoSummary {
  name: string;
  full_name: string;
  fork: boolean;
  description: string | null;
  language: string | null;
}

export async function syncReleasesAndDiscover(
  configuredApps: AppItem[],
  githubUser: string,
  autoDiscover: boolean,
  hiddenRepos: string[]
): Promise<SyncResult> {
  let updatedCount = 0;

  const updatedApps = await Promise.all(
    configuredApps.map(async (app) => {
      if (!app.repo) return app;
      try {
        const res = await fetch(
          `https://api.github.com/repos/${app.repo}/releases/latest`
        );
        if (!res.ok) return app;
        const data = (await res.json()) as GitHubRelease;
        if (!data || !data.tag_name) return app;

        const next: AppItem = { ...app, version: data.tag_name };
        if (data.body && data.body.trim()) {
          next.releaseNotes = data.body.trim().slice(0, 320);
        }

        const apkAsset = selectPreferredApkAsset(data.assets);
        if (apkAsset && apkAsset.browser_download_url) {
          next.liveDownloadUrl = apkAsset.browser_download_url;
          if (apkAsset.size) {
            next.apkSize = formatApkSizeMb(apkAsset.size);
          }
        }
        updatedCount++;
        return next;
      } catch {
        return app;
      }
    })
  );

  const discoveredApps: AppItem[] = [];

  if (autoDiscover && githubUser) {
    try {
      const reposRes = await fetch(
        `https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=100`
      );
      if (reposRes.ok) {
        const repos = (await reposRes.json()) as GitHubRepoSummary[];
        const seenNormalized = new Set<string>();

        // Pre-seed seenNormalized with all configured apps, repos, and aliases
        updatedApps.forEach((app) => {
          const nameKey = normalizeRepoKey(app.name);
          if (nameKey) seenNormalized.add(nameKey);
          if (app.repo) {
            const repoKey = normalizeRepoKey(app.repo);
            if (repoKey) seenNormalized.add(repoKey);
          }
          (app.aliases || []).forEach((al) => {
            const alKey = normalizeRepoKey(al);
            if (alKey) seenNormalized.add(alKey);
          });
        });

        // Pre-seed hiddenRepos
        (hiddenRepos || []).forEach((hidden) => {
          const hiddenKey = normalizeRepoKey(hidden);
          if (hiddenKey) seenNormalized.add(hiddenKey);
        });

        const candidates = (repos || [])
          .filter(
            (r) =>
              r &&
              !r.fork &&
              !r.name.toLowerCase().endsWith('.github.io') &&
              !isKnownAppRepo(r.full_name, r.name, updatedApps) &&
              !isHiddenRepo(r.full_name, r.name, hiddenRepos)
          )
          .slice(0, 40);

        const foundList = await Promise.all(
          candidates.map(async (r): Promise<AppItem | null> => {
            try {
              const relRes = await fetch(
                `https://api.github.com/repos/${r.full_name}/releases/latest`
              );
              if (!relRes.ok) return null;
              const rel = (await relRes.json()) as GitHubRelease;
              const apkAsset = selectPreferredApkAsset(rel.assets);
              if (!apkAsset || !apkAsset.browser_download_url) return null;

              const cleanName = r.name.replace(/-release$/i, '').replace(/[-_]+/g, ' ').trim();
              return {
                id: 'auto-' + r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                name: cleanName || r.name,
                formerName: 'Auto-Discovered',
                category: 'dev',
                categoryLabel: 'New Release',
                version: rel.tag_name || 'Latest',
                apkSize: formatApkSizeMb(apkAsset.size),
                packageId: r.full_name,
                repo: r.full_name,
                aliases: [r.name.toLowerCase()],
                tagline:
                  r.description ||
                  'Newly published Android APK release on GitHub.',
                description:
                  r.description ||
                  'Automatically discovered from GitHub Releases.',
                gradient: 'from-cyan-400 via-indigo-500 to-emerald-400',
                badgeColor:
                  'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                features: [
                  'Automatically discovered from GitHub Releases',
                  'Direct signed APK download',
                ],
                releaseNotes:
                  rel.body && rel.body.trim()
                    ? rel.body.trim().slice(0, 320)
                    : 'Latest GitHub Release.',
                tech: [r.language || 'Kotlin', 'GitHub Releases'],
                liveDownloadUrl: apkAsset.browser_download_url,
                isAutoDiscovered: true,
              };
            } catch {
              return null;
            }
          })
        );

        // Deduplicate discovered repos sequentially so race conditions never emit duplicates
        for (const item of foundList) {
          if (!item) continue;
          const normKey = normalizeRepoKey(item.repo);
          if (!normKey || seenNormalized.has(normKey)) continue;
          seenNormalized.add(normKey);
          discoveredApps.push(item);
        }
      }
    } catch {
      // Offline or rate-limited — keep existing state gracefully
    }
  }

  return {
    updatedApps,
    discoveredApps,
    updatedCount,
    discoveredCount: discoveredApps.length,
  };
}

export async function fetchAppReleaseHistory(
  repo: string
): Promise<GitHubRelease[]> {
  if (!repo) return [];
  try {
    const res = await fetch(
      `https://api.github.com/repos/${repo}/releases?per_page=5`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? (data as GitHubRelease[]) : [];
  } catch {
    return [];
  }
}
