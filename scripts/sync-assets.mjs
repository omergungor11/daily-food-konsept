import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const sourceArgument = process.argv[2];
const sourceDirectory = sourceArgument && !sourceArgument.startsWith('--') ? path.resolve(sourceArgument) : null;
const captureOnly = process.argv.includes('--capture-only');
const publicDirectory = path.resolve(process.env.DAIRY_PUBLIC_DIRECTORY || 'public');
const manifestPath = path.resolve(process.env.DAIRY_ASSET_MANIFEST || 'reference/assets.json');
const allowedHosts = new Set([
  'cdn.prod.website-files.com',
  'dairy-food.pages.dev',
  'dairy-food.b-cdn.net',
  'd3e54v103j8qbb.cloudfront.net',
]);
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
let downloaded = 0;
let reused = 0;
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

async function scanDirectory(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await scanDirectory(entryPath);
    } else if (/\.html$/.test(entry.name)) {
      findUrls(await fs.readFile(entryPath, 'utf8'), 'https://dairyfoodbg.com/');
    }
  }
}

function localPath(url) {
  return `/reference-media/${url.hostname}${url.pathname}`;
}

async function download(urlString) {
  const url = new URL(urlString);
  const pathname = localPath(url);
  const destination = path.join(publicDirectory, decodeURIComponent(pathname));
  try {
    const previous = priorManifest.checksums?.[urlString];
    let buffer;
    try {
      const existing = await fs.readFile(destination).catch(async error => {
        if (error.code !== 'ENOENT' || !pathname.includes('%')) throw error;
        const legacy = await fs.readFile(path.join(publicDirectory, pathname));
        await fs.writeFile(destination, legacy);
        return legacy;
      });
      if (previous && checksum(existing) === previous.sha256) buffer = existing;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (buffer) {
      reused += 1;
      checksums[urlString] = previous;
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
      if (/\.(css|js|json)$/.test(url.pathname)) findUrls(buffer.toString('utf8'), urlString);
      if (url.pathname.endsWith('.css')) {
        const css = buffer.toString('utf8').replace(/url\(\s*(["']?)([^"')\s]+)\1\s*\)/g, (match, quote, value) => {
          if (value.startsWith('data:') || value.startsWith('#')) return match;
          const dependency = new URL(value, urlString);
          if (!allowedHosts.has(dependency.hostname)) return match;
          return `url("${localPath(dependency)}")`;
        });
        buffer = Buffer.from(css);
      }
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.writeFile(destination, buffer);
      checksums[urlString].sha256 = checksum(buffer);
      checksums[urlString].bytes = buffer.length;
    }
    if (/\.(css|js|json)$/.test(url.pathname)) findUrls(buffer.toString('utf8'), urlString);
    assets[urlString] = pathname;
  } catch (error) {
    assets[urlString] = pathname;
    failures.push({ url: urlString, error: error.message });
    console.error(`Asset failed ${urlString}: ${error.message}`);
  }
}

if (sourceDirectory) await scanDirectory(sourceDirectory);
for (const url of Object.keys(priorManifest.assets)) addUrl(url);
for (const asset of [
  'main.js', 'motion.css', 'hero.js', 'globe.js',
  'hero/sky-still.webp', 'globe/countries-110m.json',
  'packages/tetra-1l-v2.glb', 'packages/sig-1l-v2.glb',
  'packages/tetra-025l-v2.glb', 'packages/bag-in-box-v2.glb',
]) {
  addUrl(`https://dairy-food.pages.dev/${asset}`);
}

if (captureOnly) {
  for (const url of pending) {
    assets[url] = localPath(new URL(url));
    if (priorManifest.checksums?.[url]) checksums[url] = priorManifest.checksums[url];
  }
  pending.clear();
}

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
console.log(`${Object.keys(assets).length} assets in ${publicDirectory}. ${downloaded} downloaded, ${reused} verified, ${failures.length} failed.`);
if (failures.length) process.exitCode = 1;
