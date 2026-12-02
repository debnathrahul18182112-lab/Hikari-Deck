import { HikariConfig } from '../types';
import {
  CATEGORY_STYLES,
  DEFAULT_CONFIG,
  GH_PAT_STORAGE_KEY,
  STAT_COLOR_CLASSES,
  STORAGE_KEY,
  TECH_ACCENT_CLASSES,
  TOOL_BADGE_CLASSES,
} from '../data/defaultConfig';

export function mergeWithDefaultConfig(
  parsed: Partial<HikariConfig> | null | undefined
): HikariConfig {
  const base = structuredClone(DEFAULT_CONFIG);
  if (!parsed || typeof parsed !== 'object') return base;

  return {
    ownerPassword:
      typeof parsed.ownerPassword === 'string' && parsed.ownerPassword.trim()
        ? parsed.ownerPassword
        : base.ownerPassword,
    githubUser:
      typeof parsed.githubUser === 'string' && parsed.githubUser.trim()
        ? parsed.githubUser.trim()
        : base.githubUser,
    autoDiscover:
      typeof parsed.autoDiscover === 'boolean'
        ? parsed.autoDiscover
        : base.autoDiscover,
    hiddenRepos: Array.isArray(parsed.hiddenRepos)
      ? parsed.hiddenRepos.map(String)
      : base.hiddenRepos,
    brand: {
      ...base.brand,
      ...(parsed.brand || {}),
    },
    site: {
      ...base.site,
      ...(parsed.site || {}),
      stats:
        parsed.site && Array.isArray(parsed.site.stats) && parsed.site.stats.length > 0
          ? parsed.site.stats
          : base.site.stats,
    },
    sections: {
      ...base.sections,
      ...(parsed.sections || {}),
    },
    otherTools: Array.isArray(parsed.otherTools)
      ? parsed.otherTools
      : base.otherTools,
    techGroups: Array.isArray(parsed.techGroups)
      ? parsed.techGroups
      : base.techGroups,
    footer: {
      ...base.footer,
      ...(parsed.footer || {}),
    },
    privacyPolicy: {
      ...base.privacyPolicy,
      ...(parsed.privacyPolicy || {}),
      sections:
        parsed.privacyPolicy && Array.isArray(parsed.privacyPolicy.sections)
          ? parsed.privacyPolicy.sections
          : base.privacyPolicy.sections,
    },
    apps: Array.isArray(parsed.apps) ? parsed.apps : base.apps,
  };
}

export function generateDefaultConfigTs(config: HikariConfig): string {
  const sanitizedApps = config.apps.map((app) => {
    const copy = { ...app };
    delete copy.isAutoDiscovered;
    return copy;
  });

  const cleanConfig: HikariConfig = {
    ...config,
    apps: sanitizedApps,
  };

  return `import { AccentTone, AppCategory, HikariConfig } from '../types';

export const STORAGE_KEY = ${JSON.stringify(STORAGE_KEY)};
export const GH_PAT_STORAGE_KEY = ${JSON.stringify(GH_PAT_STORAGE_KEY)};

export const CATEGORY_STYLES: Record<
  AppCategory,
  { gradient: string; badgeColor: string }
> = ${JSON.stringify(CATEGORY_STYLES, null, 2)};

export const STAT_COLOR_CLASSES: Record<AccentTone, string> = ${JSON.stringify(STAT_COLOR_CLASSES, null, 2)};

export const TOOL_BADGE_CLASSES: Record<Exclude<AccentTone, 'white'>, string> = ${JSON.stringify(TOOL_BADGE_CLASSES, null, 2)};

export const TECH_ACCENT_CLASSES: Record<Exclude<AccentTone, 'white'>, string> = ${JSON.stringify(TECH_ACCENT_CLASSES, null, 2)};

export const DEFAULT_CONFIG: HikariConfig = ${JSON.stringify(cleanConfig, null, 2)};
`;
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export interface PushGitHubResult {
  ok: boolean;
  message: string;
}

export async function pushDefaultConfigToGitHub(params: {
  repo: string;
  branch: string;
  token: string;
  config: HikariConfig;
}): Promise<PushGitHubResult> {
  const repo = params.repo.trim();
  const branch = params.branch.trim() || 'main';
  const token = params.token.trim();
  const filePath = 'src/data/defaultConfig.ts';

  if (!repo || !token) {
    return {
      ok: false,
      message: 'Please enter both the GitHub repository (owner/repo) and your Personal Access Token.',
    };
  }

  try {
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;
    let sha: string | undefined;

    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
    });

    if (getRes.ok) {
      const existing = (await getRes.json()) as { sha?: string };
      sha = existing.sha;
    } else if (getRes.status === 401 || getRes.status === 403) {
      return {
        ok: false,
        message: 'Authentication failed. Check that your GitHub token has Contents: Read & Write permission.',
      };
    }

    const fileContent = generateDefaultConfigTs(params.config);
    const body: Record<string, string> = {
      message: 'chore: update HikariDeck site config via Owner Studio',
      content: utf8ToBase64(fileContent),
      branch,
    };
    if (sha) body.sha = sha;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!putRes.ok) {
      const err = (await putRes.json().catch(() => ({}))) as { message?: string };
      return {
        ok: false,
        message: `GitHub push failed (${putRes.status}): ${err.message || 'Unknown error'}`,
      };
    }

    return {
      ok: true,
      message: 'Pushed src/data/defaultConfig.ts! GitHub Pages will auto-deploy in ~1–2 minutes.',
    };
  } catch {
    return {
      ok: false,
      message: 'Network error while connecting to GitHub API.',
    };
  }
}
