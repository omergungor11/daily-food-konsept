import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse, serialize } from 'parse5';

const sourceDirectory = process.argv[2];
if (!sourceDirectory) throw new Error('Pass the directory containing the captured HTML pages.');

const reference = path.resolve('reference');
const { assets } = JSON.parse(await readFile(path.join(reference, 'assets.json'), 'utf8'));
const assetHosts = new Set(Object.keys(assets).map(url => new URL(url).hostname));
const sourceOrigin = 'https://dairyfoodbg.com';
const gsapDirectory = 'https://cdn.prod.website-files.com/gsap/3.15.0/';

function localize(value) {
  return value.replace(/https:\/\/[^\s"'<>`),]+/g, url => {
    if (url.startsWith(sourceOrigin + '/')) return url.slice(sourceOrigin.length);
    if (assets[url]) return assets[url];
    if (url === gsapDirectory) return '/reference-media/' + url.slice('https://'.length);
    if (assetHosts.has(new URL(url).hostname)) {
      throw new Error(`Asset missing from the manifest: ${url}`);
    }
    return url;
  });
}

function attributes(node) {
  return Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
}

function child(node, name) {
  return node.childNodes.find(item => item.nodeName === name);
}

function text(node) {
  return node?.childNodes.map(item => item.value || '').join('') || '';
}

function cleanMarkup(node) {
  if (!node.childNodes) return;
  node.childNodes = node.childNodes.filter(item => item.nodeName !== '#comment' && item.nodeName !== 'script');
  for (const item of node.childNodes) {
    if (item.nodeName === 'form') {
      item.attrs = item.attrs.filter(({ name }) => name !== 'action' && !name.startsWith('data-turnstile'));
    }
    cleanMarkup(item);
  }
}

function fragment(node) {
  return {
    tag: node.tagName,
    attrs: Object.fromEntries(node.attrs.map(({ name, value }) => [name, localize(value)])),
    html: localize(serialize(node)),
  };
}

function documentFrom(source) {
  const root = child(parse(source), 'html');
  const head = child(root, 'head');
  const body = child(root, 'body');
  const headScripts = head.childNodes.filter(node => node.nodeName === 'script').map(text);
  const mainLoader = body.childNodes.find(node => node.nodeName === 'script' && text(node).includes('main.js'));
  const orderedScripts = body.childNodes
    .filter(node => node.nodeName === 'script' && node.attrs.some(({ name }) => name === 'src'))
    .map(node => {
      const { src, integrity, crossorigin } = attributes(node);
      return { src: localize(src), integrity, crossOrigin: crossorigin };
    });
  cleanMarkup(body);

  return {
    title: text(child(head, 'title')),
    description: head.childNodes
      .filter(node => node.nodeName === 'meta')
      .map(attributes)
      .find(({ name }) => name === 'description')?.content,
    htmlAttrs: attributes(root),
    bodyAttrs: attributes(body),
    links: head.childNodes
      .filter(node => node.nodeName === 'link')
      .map(attributes)
      .filter(({ rel }) => ['stylesheet', 'preload', 'icon', 'apple-touch-icon'].includes(rel))
      .map(({ rel, href, sizes, media, as, type }) => ({ rel, href: localize(href), sizes, media, as, type })),
    headStyle: head.childNodes.filter(node => node.nodeName === 'style').map(text).map(localize).join('\n'),
    headScript: headScripts.filter(code => code.includes('w-mod-') || code.includes('wf-fontgate') || code.includes('DFBFonts')).join('\n;\n'),
    body: body.childNodes.filter(node => node.tagName).map(fragment),
    scripts: orderedScripts,
    mainLoader: localize(text(mainLoader)),
  };
}

async function capture(directory, relative = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const input = path.join(directory, entry.name);
    const route = path.join(relative, entry.name);
    if (entry.isDirectory()) {
      await capture(input, route);
    } else if (entry.name.endsWith('.html')) {
      const destination = path.join(reference, 'pages', route.replace(/\.html$/, '.json'));
      await mkdir(path.dirname(destination), { recursive: true });
      const document = documentFrom(await readFile(input, 'utf8'));
      await writeFile(destination, JSON.stringify(document, null, 2) + '\n');
    }
  }
}

await capture(sourceDirectory);
