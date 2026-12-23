import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';

const pagesDirectory = path.join(process.cwd(), 'reference', 'pages');
const documents = new Map();
// Footer credit, escaped for the raw page JSON.
const pitonLink = JSON.stringify('<a href="https://www.pitonstudios.com/en" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">Piton</a>').slice(1, -1);

for (const filename of readdirSync(pagesDirectory, { recursive: true })) {
  if (!filename.endsWith('.json')) continue;
  const page = filename.slice(0, -'.json'.length).split(path.sep).join('/');
  documents.set(page === 'home' ? '' : page, path.join(pagesDirectory, filename));
}

export function listPages() {
  return Array.from(documents.keys(), route => route ? route.split('/') : []);
}

export const getDocument = cache((route = '') => {
  const filename = documents.get(route);
  if (!filename) return null;
  return JSON.parse(readFileSync(filename, 'utf8').replaceAll('Concept study · All', () => `Concept study by ${pitonLink} · All`));
});

export function documentMetadata(document) {
  return {
    title: document.title,
    description: document.description,
    robots: { index: false, follow: false },
  };
}
