import { AccentTone, AppCategory, HikariConfig } from '../types';

export const STORAGE_KEY = 'hikarideck_owner_config_v2';
export const GH_PAT_STORAGE_KEY = 'hikarideck_gh_pat_v1';

export const CATEGORY_STYLES: Record<
  AppCategory,
  { gradient: string; badgeColor: string }
> = {
  media: {
    gradient: 'from-cyan-400 via-indigo-500 to-pink-500',
    badgeColor: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30',
  },
  manga: {
    gradient: 'from-emerald-500 via-indigo-500 to-indigo-600',
    badgeColor: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  dev: {
    gradient: 'from-amber-500 via-orange-500 to-pink-500',
    badgeColor: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  },
};

export const STAT_COLOR_CLASSES: Record<AccentTone, string> = {
  white: 'text-white',
  indigo: 'text-indigo-400',
  cyan: 'text-cyan-400',
  emerald: 'text-emerald-400',
  pink: 'text-pink-400',
  amber: 'text-amber-300',
};

export const TOOL_BADGE_CLASSES: Record<Exclude<AccentTone, 'white'>, string> = {
  amber: 'bg-amber-400/15 text-amber-300',
  cyan: 'bg-cyan-400/15 text-cyan-300',
  pink: 'bg-pink-500/15 text-pink-300',
  indigo: 'bg-indigo-500/15 text-indigo-300',
  emerald: 'bg-emerald-500/15 text-emerald-300',
};

export const TECH_ACCENT_CLASSES: Record<Exclude<AccentTone, 'white'>, string> = {
  indigo: 'bg-indigo-500/15 text-indigo-400',
  cyan: 'bg-cyan-400/15 text-cyan-400',
  emerald: 'bg-emerald-500/15 text-emerald-400',
  pink: 'bg-pink-500/15 text-pink-400',
  amber: 'bg-amber-400/15 text-amber-300',
};

export const DEFAULT_CONFIG: HikariConfig = {
  ownerPassword: 'Alisa Kujou',
  githubUser: 'debnathrahul18182112-lab',
  autoDiscover: true,
  hiddenRepos: [],
  brand: {
    initials: 'HD',
    part1: 'Hikari',
    part2: 'Deck',
    navAppStore: 'App Store',
    navOtherTools: 'Other Tools',
    navTechStack: 'Tech Stack',
    navPrivacy: 'Privacy Policy',
    githubLabel: 'GitHub',
    githubUrl: 'https://github.com/debnathrahul18182112-lab',
  },
  site: {
    badgeText: 'Indie Android Apps · Kotlin & Jetpack Compose',
    headline: 'Welcome to HikariDeck.',
    subtext:
      'Fast, dark-themed native Android apps built with Kotlin and Jetpack Compose — from ad-free manga readers and trackers to neon music, video, and privacy tools. Download the latest signed APKs directly below.',
    primaryCta: 'Download APKs',
    secondaryCta: 'Explore Tools',
    stats: [
      {
        id: 'stat-apps',
        value: 'auto',
        label: 'Native Android APKs',
        color: 'white',
        isDynamicAppCount: true,
      },
      {
        id: 'stat-kotlin',
        value: '100%',
        label: 'Kotlin & Compose',
        color: 'indigo',
      },
      {
        id: 'stat-cicd',
        value: 'CI/CD',
        label: 'GitHub Actions Builds',
        color: 'cyan',
      },
      {
        id: 'stat-free',
        value: 'Free',
        label: 'Direct Signed Releases',
        color: 'emerald',
      },
    ],
  },
  sections: {
    appStoreTitle: 'App Store',
    appStoreSubtitle:
      'Tap any app for full features, release notes, and direct APK download.',
    otherToolsTitle: 'Other Tools & Applets',
    otherToolsSubtitle: 'Web companions, browser extensions, and utility applets.',
    techStackTitle: 'Tech Stack & Workflow',
    techStackSubtitle:
      'Technologies powering these native Android builds and release pipelines.',
  },
  otherTools: [
    {
      id: 'tool-mangasync',
      name: 'MangaSync',
      badge: 'Web + Firefox',
      badgeColor: 'amber',
      icon: 'globe',
      description:
        'Personal web app and Firefox extension for auto-syncing manga reading history using GitHub Pages and GitHub Gists.',
      footer: 'GitHub Pages · Gist Sync',
    },
    {
      id: 'tool-gitsync',
      name: 'GitSync App Builder',
      badge: 'Build Applet',
      badgeColor: 'cyan',
      icon: 'git-branch',
      description:
        'Helper applet created to streamline syncing app codebases and automated Android release workflows with GitHub.',
      footer: 'Workflow Utility',
    },
    {
      id: 'tool-appinfo',
      name: 'App Info Utility',
      badge: 'Utility Applet',
      badgeColor: 'pink',
      icon: 'info',
      description:
        'Lightweight Android utility applet for inspecting installed app details, versions, and package metadata.',
      footer: 'Android Utility',
    },
  ],
  techGroups: [
    {
      id: 'tech-android',
      title: 'Native Android Core',
      accent: 'indigo',
      icon: 'layers',
      items: [
        'Kotlin',
        'Jetpack Compose',
        'Material 3',
        'Room Database',
        'Jetpack Media3 & NextLib',
        'DataStore & Coil',
        'Credential Manager',
      ],
    },
    {
      id: 'tech-cicd',
      title: 'Languages, APIs & CI/CD',
      accent: 'cyan',
      icon: 'terminal',
      items: [
        'C Programming',
        'GitHub Actions Auto-APK',
        'R8 / ProGuard Shrinking',
        'GitHub Gist & Drive Sync',
        'AniList GraphQL & Jikan API',
        'Gemini API',
        'HTML / CSS / JS',
      ],
    },
  ],
  footer: {
    brandPart1: 'Hikari',
    brandPart2: 'Deck',
    tagline: 'Independent Android App Releases',
    privacyLabel: 'App Privacy Policy',
    githubLabel: 'GitHub',
  },
  privacyPolicy: {
    title: 'App Privacy Policy',
    intro:
      'Apps published on HikariDeck (including AKARI, AuraPlay, KomaTrack, KomaVault, C Studio, and SecretNote) are designed with an offline-first, privacy-respecting approach.',
    sections: [
      {
        id: 'privacy-local',
        heading: '1. Local Data Storage',
        body: 'Reading lists, playback preferences, saved secret links, and local files stay on your device using Android Room Database and DataStore.',
      },
      {
        id: 'privacy-cloud',
        heading: '2. Optional Cloud Sync',
        body: 'When you voluntarily enable Google Drive (appDataFolder) or Private GitHub Gist sync, your backup data is stored solely inside your own personal cloud account. No personal data is sold or shared with third-party ad networks.',
      },
      {
        id: 'privacy-contact',
        heading: '3. Contact',
        body: 'For support or privacy questions, open an issue on the respective GitHub repository under debnathrahul18182112-lab.',
      },
    ],
  },
  apps: [
    {
      id: 'akari',
      name: 'AKARI',
      formerName: 'Formerly AURIS',
      category: 'media',
      categoryLabel: 'Music Player',
      version: 'v2.7.0',
      apkSize: '5.89 MB',
      packageId: 'com.rahul.auris',
      repo: 'debnathrahul18182112-lab/AKARI-RELEASE',
      aliases: ['akari', 'akari-release', 'auris'],
      tagline:
        'Neon Midnight music player with JioSaavn-first playback, YouTube Music sync & Parametric EQ.',
      description:
        'Built from scratch in Kotlin and Jetpack Compose with Material 3. Plays tracks via JioSaavn first for instant loading and falls back seamlessly to YouTube Music, complete with Google login history sync, Spotify link import, Parametric EQ, and Romanized lyrics.',
      gradient: 'from-cyan-400 via-indigo-500 to-pink-500',
      badgeColor: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
      features: [
        'JioSaavn-first playback with automatic YouTube Music fallback',
        'YouTube Music Google account sign-in & Room history sync',
        'Spotify track & playlist import bridge + local audio support',
        'Neon Midnight glassmorphism theme, glowing waveform & Parametric EQ',
        'Synced lyrics with Romanizer & auto-pause on Bluetooth disconnect',
      ],
      releaseNotes:
        'v2.7.0 — R8/ProGuard minified build (5.89 MB), Neon Midnight UI polish, and GitHub Releases update overlay.',
      tech: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Room DB', 'R8 Minified'],
      liveDownloadUrl:
        'https://github.com/debnathrahul18182112-lab/AKARI-RELEASE/releases/latest/download/AKARI-latest.apk',
    },
    {
      id: 'auraplay',
      name: 'AuraPlay',
      formerName: '',
      category: 'media',
      categoryLabel: 'Video Player',
      version: 'Latest',
      apkSize: 'Release APK',
      packageId: 'com.rahul.auraplay',
      repo: 'debnathrahul18182112-lab/AURA-PLAY-RELEASE',
      aliases: ['aura-play', 'aura-play-release', 'auraplay'],
      tagline:
        'Media3 & NextLib (FFmpeg/dav1d/libass) video player with 9 Glowy Themes & MX-style gestures.',
      description:
        'Powered by Jetpack Media3 and NextLib (FFmpeg, dav1d, libass) for smooth multi-format playback. Combines translucent glass controls with pro tools like 9 Glowy Themes, MX Player-style gestures, 200% audio boost, A-B Repeat, PiP, and Background Play.',
      gradient: 'from-indigo-500 via-purple-500 to-cyan-400',
      badgeColor: 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30',
      features: [
        'Jetpack Media3 + NextLib (FFmpeg, dav1d, libass subtitle support)',
        '9 AKARI-inspired Glowy Themes with glass capsule dock & controls',
        'MX Player-style gestures: Speed, A-B Repeat, Mirror/Flip & Video Enhance',
        'Equalizer with 200% audio boost, Popup View, PiP & Background Play',
        'Direct Telegram & File Manager Open With (ACTION_VIEW) support',
      ],
      releaseNotes:
        'Signed release build hosted via AURA-PLAY-RELEASE with Media3 + NextLib.',
      tech: ['Kotlin', 'Jetpack Compose', 'Media3', 'NextLib', 'GitHub Actions'],
      liveDownloadUrl:
        'https://github.com/debnathrahul18182112-lab/AURA-PLAY-RELEASE/releases/latest/download/AuraPlay-latest.apk',
    },
    {
      id: 'komatrack',
      name: 'KomaTrack',
      formerName: '',
      category: 'manga',
      categoryLabel: 'Manga Tracker',
      version: 'v1.2.2',
      apkSize: '18.92 MB',
      packageId: 'com.rahul.komatrack',
      repo: 'debnathrahul18182112-lab/KomaTrack',
      aliases: ['komatrack'],
      tagline:
        'Offline-first Manga, Manhwa & Manhua tracker with Custom Tabs, AniList/Jikan & Gist sync.',
      description:
        'Designed in dark obsidian Material 3 to keep your reading histories organized across Custom Library Tabs. Automatically categorizes Manga, Manhwa, and Manhua using AniList GraphQL with Jikan fallback, supports CSV/JSON import-export, Private GitHub Gist sync, and in-app auto-updates.',
      gradient: 'from-indigo-500 to-blue-500',
      badgeColor: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      features: [
        'Multiple Custom Library Tabs with CSV & JSON import/export',
        'AniList GraphQL & Jikan API auto-categorization (Manga / Manhwa / Manhua)',
        'Offline-first Room storage with cover caching & +1/-1 chapter controls',
        'Optional Private GitHub Gist cloud backup & cross-device sync',
        'In-app GitHub Releases auto-updater with persistent APK signing',
      ],
      releaseNotes:
        'v1.2.2 — Custom Library Tabs, CSV/JSON import-export, and persistent in-app APK auto-updates.',
      tech: [
        'Kotlin',
        'Jetpack Compose',
        'Room DB',
        'AniList GraphQL',
        'GitHub Gist',
      ],
      liveDownloadUrl:
        'https://github.com/debnathrahul18182112-lab/KomaTrack/releases/latest/download/KomaTrack-latest.apk',
    },
    {
      id: 'komavault',
      name: 'KomaVault',
      formerName: '',
      category: 'manga',
      categoryLabel: 'Manga Reader',
      version: 'Latest',
      apkSize: 'Release APK',
      packageId: 'com.rahuldebnath.komavault',
      repo: 'debnathrahul18182112-lab/KomaVault',
      aliases: ['komavault'],
      tagline:
        'Ad-free in-app web manga reader with 3-layer shield, offline CBZ/CBR/ZIP/PDF & Drive/Gist sync.',
      description:
        'Combines a universal ad-shielded in-app web manga reader with a full offline comic/manga reader for CBZ, CBR, ZIP, PDF, and local image folders. Supports Webtoon, RTL Manga, and LTR Comic modes plus 1-tap Google account & Drive/Gist sync.',
      gradient: 'from-emerald-500 via-indigo-500 to-indigo-600',
      badgeColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      features: [
        'Universal ad-free in-app web reader with 3-layer ad/popup/redirect shield',
        'Offline reader for .cbz, .cbr, .zip, .pdf & local image folders',
        'Webtoon vertical scroll, RTL Manga & LTR Comic reading modes',
        '1-tap Google Account sign-in via Credential Manager & Drive sync',
        'Private GitHub Gist & local JSON backup + built-in release updater',
      ],
      releaseNotes:
        'Public release pipeline with 3-layer ad-shield web reader, offline CBZ/CBR/ZIP/PDF engine & 1-tap Google sync.',
      tech: ['Kotlin', 'Jetpack Compose', 'Room', 'Coil', 'Credential Manager'],
      liveDownloadUrl:
        'https://github.com/debnathrahul18182112-lab/KomaVault/releases/latest/download/KomaVault-latest.apk',
    },
    {
      id: 'cstudio',
      name: 'C Studio',
      formerName: '',
      category: 'dev',
      categoryLabel: 'C IDE & Compiler',
      version: 'Active',
      apkSize: 'Android APK',
      packageId: 'Online GCC IDE',
      repo: 'debnathrahul18182112-lab/C-compiler-',
      aliases: ['c-compiler-', 'c-studio', 'c-studio-release', 'cstudio'],
      tagline:
        'Native Android C Programming IDE with real-time Wandbox GCC compiler & Gemini AI Error Fixer.',
      description:
        'Built for college C programming assignments on the go. Compiles code in real time via the Wandbox GCC compiler with IDE-style Gemini API code autocomplete and line-by-line AI Error Fixer.',
      gradient: 'from-amber-500 via-orange-500 to-pink-500',
      badgeColor: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
      features: [
        'Real-time online C compilation powered by Wandbox GCC compiler',
        'Clean mobile code editor built in Kotlin & Jetpack Compose',
        'Context-aware code autocomplete popup powered by Gemini API',
        'Line-by-line GCC error highlighting with AI Error Fixer workflow',
        'Tailored for fast college C programming lab assignments',
      ],
      releaseNotes:
        'Powered by Wandbox GCC compiler with Gemini API code autocomplete & AI Error Fixer.',
      tech: ['Kotlin', 'Jetpack Compose', 'Wandbox GCC API', 'Gemini API'],
      liveDownloadUrl:
        'https://github.com/debnathrahul18182112-lab/C-compiler-/releases/latest/download/C-Studio-latest.apk',
    },
    {
      id: 'secretnote',
      name: 'SecretNote',
      formerName: '',
      category: 'dev',
      categoryLabel: 'Privacy & Notes',
      version: 'Latest',
      apkSize: 'Release APK',
      packageId: 'com.aistudio.secretnote.vxmkrq',
      repo: 'debnathrahul18182112-lab/Secret-Note',
      aliases: ['secret-note', 'secretnote', 'secret-note-release'],
      tagline:
        'Password-protected secret message link creator & unlocker with Obsidian UI, WhatsApp share & Link Hub.',
      description:
        'Create and unlock password-protected secret message links in a sleek Obsidian UI. Features instant WhatsApp direct share, an embedded WebApp viewer, a centralized Link Hub for managing locked notes, and a built-in in-app updater.',
      gradient: 'from-violet-500 via-indigo-500 to-cyan-400',
      badgeColor: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
      features: [
        'Password-protected secret message link creator & instant unlocker',
        'Dark Obsidian UI designed for clean, distraction-free privacy',
        '1-tap WhatsApp direct share for sending encrypted secret links',
        'Embedded WebApp & built-in Link Hub to organize saved secret links',
        'In-app GitHub Releases updater for seamless signed APK updates',
      ],
      releaseNotes:
        'Signed release with Obsidian UI, WhatsApp direct share, embedded WebApp, Link Hub & in-app updater.',
      tech: [
        'Kotlin',
        'Jetpack Compose',
        'Embedded WebApp',
        'Link Hub',
        'GitHub Releases',
      ],
      liveDownloadUrl:
        'https://github.com/debnathrahul18182112-lab/Secret-Note/releases/latest/download/SecretNote-latest.apk',
    },
  ],
};
