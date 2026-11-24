/**
 * Photo registry.
 *
 * Eagerly globs the curated intermediates in src/assets/photos/ so Astro can
 * run each one through its build-time image pipeline (AVIF/WebP + srcset).
 * Nothing here ships to the browser - the glob is resolved at build time.
 *
 * Categories are the folder names produced by scripts/prepare-photos.mjs.
 */

import type { ImageMetadata } from 'astro';

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/photos/**/*.{jpg,jpeg,png}',
  { eager: true },
);

export interface Photo {
  src: ImageMetadata;
  category: string;
  /** Filename without the numeric prefix or extension, used to build alt text. */
  key: string;
}

const registry = new Map<string, Photo[]>();

for (const [filePath, mod] of Object.entries(modules)) {
  const match = filePath.match(/\/photos\/([^/]+)\/(.+)\.(?:jpe?g|png)$/);
  if (!match) continue;
  const [, category, filename] = match;
  const key = filename.replace(/^\d+-/, '');
  const list = registry.get(category) ?? [];
  list.push({ src: mod.default, category, key });
  registry.set(category, list);
}

// Keep the curation order from the numeric filename prefix.
for (const list of registry.values()) {
  list.sort((a, b) => a.src.src.localeCompare(b.src.src, 'en', { numeric: true }));
}

/** All photos for a category, in curated order. Empty array if none exist. */
export function getPhotos(category: string | null | undefined): Photo[] {
  if (!category) return [];
  return registry.get(category) ?? [];
}

/** The lead photo for a category, or null when the category has no photos. */
export function getHero(category: string | null | undefined): Photo | null {
  return getPhotos(category)[0] ?? null;
}

/** Every photo across every category - used by the gallery page. */
export function getAllPhotos(): Photo[] {
  return [...registry.values()].flat();
}

export function getCategories(): string[] {
  return [...registry.keys()].sort();
}

/**
 * Deterministic pick so a given slot always shows the same photo across
 * builds - avoids content shifting between deploys.
 */
export function pick(category: string, index: number): Photo | null {
  const list = getPhotos(category);
  if (list.length === 0) return null;
  return list[index % list.length];
}
