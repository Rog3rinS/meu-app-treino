#!/usr/bin/env node

/**
 * Prune exercise image folders to the minimum needed by the app's catalog.
 *
 * Default is dry-run: it only writes a report.
 *
 * Usage:
 *   node scripts/prune-exercise-images.js
 *   node scripts/prune-exercise-images.js --apply
 *   node scripts/prune-exercise-images.js --apply --backup assets/images/exercises__unused
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const EXERCISES_DIR = path.join(ROOT, 'assets/images/exercises');
const EXERCISES_FILE = path.join(ROOT, 'src/constants/exercises.ts');
const MAPPING_FILE = path.join(ROOT, 'src/constants/exerciseImageMapping.ts');
const REQUIRES_FILE = path.join(ROOT, 'src/constants/exerciseImages.generated.ts');

function parseExerciseCatalogIds() {
  const content = fs.readFileSync(EXERCISES_FILE, 'utf8');
  const catalogMatch = content.match(
    /export\s+const\s+EXERCISE_CATALOG\s*:[^=]*=\s*\[([\s\S]*?)\];/,
  );
  if (!catalogMatch) throw new Error('Could not find EXERCISE_CATALOG in exercises.ts');

  const body = catalogMatch[1];
  const ids = [];
  const r = /\{\s*id:\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = r.exec(body)) !== null) ids.push(m[1]);
  return [...new Set(ids)];
}

// eslint-disable-next-line no-unused-vars
function parseFolderKeyToExerciseIdMap() {
  const content = fs.readFileSync(MAPPING_FILE, 'utf8');
  const r = /['"]([^'"]+)['"]:\s*['"]([^'"]+)['"]/g;
  const keyToId = {};
  let m;
  while ((m = r.exec(content)) !== null) {
    const folderKey = m[1];
    const exerciseId = m[2];
    // NOTE: this regex also matches other string maps in the file, but that's OK
    // as long as we only query by keys that exist in the generated requires.
    keyToId[folderKey] = exerciseId;
  }
  return keyToId;
}

function parseExerciseIdAliases() {
  const content = fs.readFileSync(MAPPING_FILE, 'utf8');
  const blockMatch = content.match(
    /const\s+EXERCISE_ID_ALIASES\s*:\s*Record<[^>]+>\s*=\s*\{([\s\S]*?)\};/,
  );
  if (!blockMatch) return {};

  const block = blockMatch[1];
  const entryRegex = /\b([a-zA-Z0-9_]+)\s*:\s*['"]([^'"]+)['"]/g;
  const aliases = {};
  let m;
  while ((m = entryRegex.exec(block)) !== null) {
    aliases[m[1]] = m[2];
  }
  return aliases;
}

function resolveAlias(id, aliases) {
  let current = String(id || '').trim();
  const seen = new Set();
  while (aliases[current] && !seen.has(current)) {
    seen.add(current);
    current = aliases[current];
  }
  return current;
}

function parseRequiresKeyToFolderNameMap() {
  const content = fs.readFileSync(REQUIRES_FILE, 'utf8');

  const entryRegex = /'([^']+)'\s*:\s*\{([\s\S]*?)\},/g;
  const folderRegex = /assets\/images\/exercises\/([^/]+)\/(?:0|1)\.jpg/g;

  const map = {};
  let m;
  while ((m = entryRegex.exec(content)) !== null) {
    const key = m[1];
    const body = m[2];

    const folderMatch = folderRegex.exec(body);
    folderRegex.lastIndex = 0;

    if (folderMatch && folderMatch[1]) {
      map[key] = folderMatch[1];
    }
  }

  return map;
}

function listExerciseFolders() {
  return fs
    .readdirSync(EXERCISES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function moveDir(src, dest) {
  ensureDir(path.dirname(dest));
  fs.renameSync(src, dest);
}

function main() {
  const args = new Set(process.argv.slice(2));
  const apply = args.has('--apply');

  const backupArg = process.argv.find((a) => a.startsWith('--backup='));
  const backupDir = backupArg
    ? path.join(ROOT, backupArg.split('=')[1])
    : path.join(ROOT, 'assets/images/exercises__unused');

  const catalogIds = parseExerciseCatalogIds();
  const requiresKeyToFolder = parseRequiresKeyToFolderNameMap();
  const aliases = parseExerciseIdAliases();

  // Build exerciseId -> folderKey[] (only keys that exist in requires)
  const mappingContent = fs.readFileSync(MAPPING_FILE, 'utf8');
  const entryRegex = /['"]([^'"]+)['"]:\s*['"]([^'"]+)['"]/g;
  const exerciseIdToFolderKeys = {};
  let m;
  while ((m = entryRegex.exec(mappingContent)) !== null) {
    const folderKey = m[1];
    const exerciseId = m[2];
    if (!requiresKeyToFolder[folderKey]) continue;
    if (!exerciseIdToFolderKeys[exerciseId]) exerciseIdToFolderKeys[exerciseId] = [];
    exerciseIdToFolderKeys[exerciseId].push(folderKey);
  }

  const keepFolders = new Set();
  const missingImages = [];

  for (const id of catalogIds) {
    const resolved = resolveAlias(id, aliases);
    const folderKeys = exerciseIdToFolderKeys[resolved] || [];
    const folderKey = folderKeys[0];
    const folderName = folderKey ? requiresKeyToFolder[folderKey] : null;

    if (folderName) keepFolders.add(folderName);
    else missingImages.push({ id, resolved });
  }

  const allFolders = listExerciseFolders();
  const removeFolders = allFolders.filter((f) => !keepFolders.has(f));

  const report = {
    totals: {
      catalogExercises: catalogIds.length,
      keepFolders: keepFolders.size,
      existingFolders: allFolders.length,
      removeFolders: removeFolders.length,
      missingImages: missingImages.length,
    },
    keepFolders: [...keepFolders].sort(),
    removeFolders,
    missingImages,
  };

  const reportPath = path.join(ROOT, 'exercise-images-prune-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

  console.log('🧹 Exercise image prune report generated');
  console.log(`   Report: ${path.relative(process.cwd(), reportPath)}`);
  console.log(`   Keep folders: ${report.totals.keepFolders}`);
  console.log(`   Remove folders: ${report.totals.removeFolders}`);
  console.log(`   Missing images (catalog): ${report.totals.missingImages}`);

  if (!apply) {
    console.log('\n(dry-run) Add --apply to move unused folders to backup.');
    return;
  }

  console.log(
    `\nApplying: moving ${removeFolders.length} folders to ${path.relative(
      process.cwd(),
      backupDir,
    )}`,
  );
  ensureDir(backupDir);

  for (const folder of removeFolders) {
    const src = path.join(EXERCISES_DIR, folder);
    const dest = path.join(backupDir, folder);
    moveDir(src, dest);
  }

  console.log('✅ Done');
}

main();
