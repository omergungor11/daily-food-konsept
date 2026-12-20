import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const publicDirectory = path.resolve(process.env.ASSET_PUBLIC_DIRECTORY || 'public');
const manifestPath = path.resolve(process.env.ASSET_MANIFEST || 'reference/assets.json');
const overlayDirectory = path.resolve('scripts/neutral-assets');
const rules = JSON.parse(await fs.readFile(path.resolve('reference/neutralize.json'), 'utf8'));
const nameRules = rules.nameRules.map(([pattern, replacement]) => [new RegExp(pattern, 'g'), replacement]);
const textRules = rules.textRules.map(([pattern, replacement]) => [new RegExp(pattern, 'g'), replacement]);

const pending = new Set();
const visited = new Set();
const assets = {};
const failures = [];
const checksums = {};
let priorManifest = { assets: {}, checksums: {} };
try {
  priorManifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const allowedHosts = new Set(Object.keys(priorManifest.assets).map(url => new URL(url).hostname));
let downloaded = 0;
let reused = 0;
let overlaid = 0;
const checksum = buffer => createHash('sha256').update(buffer).digest('hex');

function addUrl(value, base) {
  if (value.startsWith('/reference-media/')) return;
  let url;
  try {
    url = new URL(value.replaceAll('&amp;', '&'), base);
  } catch {
    return;
  }
  if (!allowedHosts.has(url.hostname) || url.pathname.endsWith('/') || !path.posix.extname(url.pathname)) return;
  url.hash = '';
  if (!visited.has(url.href)) pending.add(url.href);
}

function findUrls(content, base) {
  for (const chunk of content.matchAll(/\.u=\w+=>"([^"]+)"\+\(\{([^}]+)\}\)\[\w+\]\+"(\.js)"/g)) {
    for (const hash of chunk[2].matchAll(/:"([^"]+)"/g)) {
      addUrl(chunk[1] + hash[1] + chunk[3], base);
    }
  }
  for (const match of content.matchAll(/https?:\/\/[^\s"'<>`\\)]+/g)) {
    addUrl(match[0], base);
  }
  for (const match of content.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
    if (!match[1].startsWith('data:')) addUrl(match[1], base);
  }
}

function localPath(url) {
  const segments = url.pathname.split('/');
  let name = segments.pop();
  for (const [pattern, replacement] of nameRules) name = name.replace(pattern, replacement);
  const host = rules.hostAliases[url.hostname] ?? url.hostname;
  return `/reference-media/${host}${[...segments, name].join('/')}`;
}

function neutralize(text) {
  for (const [pattern, replacement] of textRules) text = text.replace(pattern, replacement);
  return text;
}

async function download(urlString) {
  const url = new URL(urlString);
  const pathname = localPath(url);
  const destination = path.join(publicDirectory, decodeURIComponent(pathname));
  const overlay = path.join(overlayDirectory, decodeURIComponent(pathname.slice('/reference-media/'.length)));
  try {
    const previous = priorManifest.checksums?.[urlString];
    let buffer;
    try {
      const existing = await fs.readFile(destination);
      if (previous && checksum(existing) === previous.sha256) buffer = existing;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (buffer) {
      reused += 1;
      checksums[urlString] = previous;
    } else {
      const replacement = await fs.readFile(overlay).catch(error => {
        if (error.code !== 'ENOENT') throw error;
        return null;
      });
      if (replacement) {
        buffer = replacement;
        overlaid += 1;
        checksums[urlString] = {};
      } else {
        let response;
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            response = await fetch(url, { signal: AbortSignal.timeout(90000) });
            if (response.ok) break;
            if (response.status < 500 && response.status !== 429) break;
          } catch (error) {
            if (attempt === 2) throw error;
          }
        }
        if (!response?.ok) throw new Error(`HTTP ${response?.status ?? 'unavailable'}`);
        buffer = Buffer.from(await response.arrayBuffer());
        checksums[urlString] = { sourceSha256: checksum(buffer) };
        downloaded += 1;
        if (/\.(css|js|json)$/.test(url.pathname)) {
          const source = buffer.toString('utf8');
          findUrls(source, urlString);
          let text = source;
          if (url.pathname.endsWith('.css')) {
            text = text.replace(/url\(\s*(["']?)([^"')\s]+)\1\s*\)/g, (match, quote, value) => {
              if (value.startsWith('data:') || value.startsWith('#')) return match;
              const dependency = new URL(value, urlString);
              if (!allowedHosts.has(dependency.hostname)) return match;
              return `url("${localPath(dependency)}")`;
            });
          }
          buffer = Buffer.from(neutralize(text));
        }
      }
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.writeFile(destination, buffer);
      checksums[urlString].sha256 = checksum(buffer);
      checksums[urlString].bytes = buffer.length;
    }
    assets[urlString] = pathname;
  } catch (error) {
    assets[urlString] = pathname;
    failures.push({ url: urlString, error: error.message });
    console.error(`Asset failed ${urlString}: ${error.message}`);
  }
}

for (const url of Object.keys(priorManifest.assets)) addUrl(url);

while (pending.size) {
  const batch = [...pending].filter(url => !visited.has(url)).slice(0, 8);
  if (!batch.length) break;
  for (const url of batch) {
    pending.delete(url);
    visited.add(url);
  }
  await Promise.all(batch.map(download));
}

function sortedEntries(entries) {
  return Object.fromEntries(Object.keys(entries).sort().map(key => [key, entries[key]]));
}

const manifest = { assets: sortedEntries(assets), checksums: sortedEntries(checksums), failures };
await fs.mkdir(path.dirname(manifestPath), { recursive: true });
const temporaryManifest = `${manifestPath}.${process.pid}.tmp`;
await fs.writeFile(temporaryManifest, JSON.stringify(manifest, null, 2) + '\n');
await fs.rename(temporaryManifest, manifestPath);
console.log(`${Object.keys(assets).length} assets in ${publicDirectory}. ${downloaded} downloaded, ${overlaid} replaced with neutral versions, ${reused} verified, ${failures.length} failed.`);
if (failures.length) process.exitCode = 1;
