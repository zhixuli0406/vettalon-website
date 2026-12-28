import { lstat, readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';

const textExtensions = new Set([
  '.css', '.csv', '.html', '.js', '.json', '.map', '.md', '.mjs',
  '.svg', '.txt', '.webmanifest', '.xml', '.yaml', '.yml',
]);
const binaryExtensions = new Set(['.gif', '.ico', '.jpeg', '.jpg', '.png', '.webp', '.woff', '.woff2']);
const SMARTSCREEN_BYPASS_RE =
  /SmartScreen[\s\S]{0,80}(?:仍要執行|其他資訊|Run anyway|More info|bypass|ignore|skip|繞過|略過)|(?:bypass|ignore|skip|繞過|略過)[\s\S]{0,40}SmartScreen|(?:仍要執行|Run anyway|More info\s*[>→]\s*Run anyway|其他資訊[」"]?\s*[→>]\s*[「"]?仍要執行)/i;
const INLINE_STYLE_ATTR_RE = /<[a-zA-Z][^>]*\sstyle\s*=/i;
const INLINE_STYLE_TAG_RE = /<style\b/i;

const privateContent = [
  /DO_NOT_PUBLISH_PRIVATE_SENTINEL|PRIVATE_PREVIEW_SENTINEL|SECRET_SENTINEL/,
  /\/Users\/|\/home\/|\/Volumes\/|(?:^|[^A-Za-z0-9])[A-Za-z]:[\\/]|\\\\[^\\\s]+\\[^\\\s]+/i,
  /github\.com\/zhixuli0406\/vettalon-pro(?:[\/#?]|$)/i,
  /\blouis-\d{6}\b/i,
  /志宏食品|團膳\s*ERP|catering[\s_-]*erp/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|polar_oat_[A-Za-z0-9_]{16,}|sk-(?:proj-|ant-|live-)[A-Za-z0-9_-]{20,})\b/,
  SMARTSCREEN_BYPASS_RE,
];

async function scanFile(path, root) {
  const extension = extname(path).toLowerCase();
  if (extension === '.zip' && [
    'evidence/bundles/ammonia-paired-20261019.zip',
    'evidence/bundles/aiohttp-paired-20261019.zip',
  ].includes(relative(root, path).split(sep).join('/'))) return;
  if (binaryExtensions.has(extension)) return;
  if (!textExtensions.has(extension)) throw new Error('unknown asset type');
  // Invalid UTF-8 is unsafe in a publication text asset. Do not log its bytes.
  const source = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(path));
  if (privateContent.some((pattern) => pattern.test(source))) throw new Error('unsafe text');
  if (extension === '.html') {
    const htmlWithoutScripts = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    if (INLINE_STYLE_ATTR_RE.test(htmlWithoutScripts) || INLINE_STYLE_TAG_RE.test(htmlWithoutScripts)) {
      throw new Error('inline style violates strict style-src CSP');
    }
  }
}

async function scan(target, root = target) {
  const info = await lstat(target);
  if (info.isSymbolicLink()) throw new Error('unsafe entry');
  if (info.isFile()) {
    await scanFile(target, root);
    return;
  }
  if (!info.isDirectory()) throw new Error('unsafe entry');
  for (const entry of await readdir(target)) {
    const path = join(target, entry);
    const entryInfo = await lstat(path);
    if (entryInfo.isSymbolicLink()) throw new Error('unsafe entry');
    if (entryInfo.isDirectory()) { await scan(path, root); continue; }
    if (!entryInfo.isFile()) throw new Error('unsafe entry');
    await scanFile(path, root);
  }
}

try {
  if (process.argv.length > 3) throw new Error('unexpected arguments');
  const targets = process.argv.length === 3 ? [process.argv[2]] : ['dist', 'docs/feature-map.md'];
  for (const target of targets) {
    await scan(target);
  }
  console.log('Public output text gate passed.');
} catch {
  // Never print rejected content or paths: they may contain private disclosure data.
  console.error('Public output text gate failed.');
  process.exitCode = 1;
}
