import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { cache } from 'react';

const pagesDirectory = path.join(process.cwd(), 'reference', 'pages');
const documents = new Map();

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
  return filename ? JSON.parse(readFileSync(filename, 'utf8')) : null;
});

export function documentMetadata(document) {
  return {
    title: document.title,
    description: document.description,
    robots: { index: false, follow: false },
  };
}
