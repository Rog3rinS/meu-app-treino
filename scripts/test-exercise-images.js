#!/usr/bin/env node

/**
 * Test Exercise Image Loading
 *
 * This script tests if exercise images are loading correctly
 * and provides a report of coverage.
 *
 * Usage: node scripts/test-exercise-images.js
 */

const fs = require('fs');
const path = require('path');

const EXERCISES_DIR = path.join(__dirname, '../assets/images/exercises');
const EXERCISES_FILE = path.join(__dirname, '../src/constants/exercises.ts');
const MAPPING_FILE = path.join(__dirname, '../src/constants/exerciseImageMapping.ts');
const REQUIRES_FILE = path.join(__dirname, '../src/constants/exerciseImages.generated.ts');

// eslint-disable-next-line no-unused-vars
function normalizeString(str) {
  return str
    .toLowerCase()
    .replace(/[_\-\s]+/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function getExerciseIds() {
  const content = fs.readFileSync(EXERCISES_FILE, 'utf8');

  // Only parse EXERCISE_CATALOG to avoid picking up unrelated { id: ... } objects.
  const catalogMatch = content.match(
    /export\s+const\s+EXERCISE_CATALOG\s*:[^=]*=\s*\[([\s\S]*?)\];/,
  );
  const catalogBody = catalogMatch ? catalogMatch[1] : content;

  const regex = /\{\s*id:\s*['"]([^'"]+)['"]/g;
  const ids = [];
  let match;

  while ((match = regex.exec(catalogBody)) !== null) {
    ids.push(match[1]);
  }

  return [...new Set(ids)].sort();
}

function getFolderMap() {
  const content = fs.readFileSync(MAPPING_FILE, 'utf8');
  // Only parse the folder->exercise map to avoid picking up unrelated mapping tables.
  const blockMatch = content.match(
    /const\s+FOLDER_TO_EXERCISE_ID_MAP\s*:\s*Record<[^>]+>\s*=\s*\{([\s\S]*?)\};/,
  );
  const block = blockMatch ? blockMatch[1] : content;

  const regex = /['"]([^'"]+)['"]:\s*['"]([^'"]+)['"]/g;
  const map = {};
  let match;

  while ((match = regex.exec(block)) !== null) {
    const [, folder, exerciseId] = match;
    if (!map[exerciseId]) {
      map[exerciseId] = [];
    }
    map[exerciseId].push(folder);
  }

  return map;
}

function getExerciseIdAliases() {
  const content = fs.readFileSync(MAPPING_FILE, 'utf8');
  const blockMatch = content.match(/EXERCISE_ID_ALIASES\s*:\s*Record<[^>]+>\s*=\s*\{([\s\S]*?)\};/);
  if (!blockMatch) return {};

  const block = blockMatch[1];
  const entryRegex = /\b([a-zA-Z0-9_]+)\s*:\s*['"]([^'"]+)['"]/g;
  const aliases = {};
  let match;
  while ((match = entryRegex.exec(block)) !== null) {
    aliases[match[1]] = match[2];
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

function getRequiresKeyToFolderNameMap() {
  const content = fs.readFileSync(REQUIRES_FILE, 'utf8');

  // Each entry looks like:
  // 'barbellbenchpressmediumgrip': {
  //   img0: require('../../assets/images/exercises/Barbell_Bench_Press_-_Medium_Grip/0.jpg'),
  //   img1: require('../../assets/images/exercises/Barbell_Bench_Press_-_Medium_Grip/1.jpg'),
  // },
  const entryRegex = /'([^']+)'\s*:\s*\{([\s\S]*?)\},/g;
  const folderRegex = /assets\/images\/exercises\/([^/]+)\/(?:0|1)\.jpg/g;

  const map = {};
  let match;

  while ((match = entryRegex.exec(content)) !== null) {
    const key = match[1];
    const body = match[2];

    const folderMatch = folderRegex.exec(body);
    folderRegex.lastIndex = 0;

    if (folderMatch && folderMatch[1]) {
      map[key] = folderMatch[1];
    }
  }

  return map;
}

function checkImageExists(realFolderName, angle) {
  const imagePath = path.join(EXERCISES_DIR, realFolderName, `${angle}.jpg`);
  return fs.existsSync(imagePath);
}

function main() {
  console.log('🧪 Testing Exercise Image Loading...\n');

  const exerciseIds = getExerciseIds();
  const folderMap = getFolderMap();
  const aliases = getExerciseIdAliases();
  const requiresKeyToFolder = getRequiresKeyToFolderNameMap();

  const results = {
    total: exerciseIds.length,
    mapped: 0,
    withBothImages: 0,
    withOneImage: 0,
    noImages: 0,
    notMapped: 0,
  };

  const details = {
    mapped: [],
    withBothImages: [],
    withOneImage: [],
    noImages: [],
    notMapped: [],
  };

  for (const id of exerciseIds) {
    let folders = folderMap[id];
    const resolvedId = resolveAlias(id, aliases);

    if ((!folders || folders.length === 0) && resolvedId && resolvedId !== id) {
      folders = folderMap[resolvedId];
    }

    if (!folders || folders.length === 0) {
      results.notMapped++;
      details.notMapped.push(id);
      continue;
    }

    results.mapped++;
    details.mapped.push({ id, folders: folders.length });

    // Check first mapped folder
    const folderKey = folders.find((k) => requiresKeyToFolder[k]) || folders[0];
    const realFolderName = requiresKeyToFolder[folderKey] || folderKey;

    const hasImg0 = checkImageExists(realFolderName, 0);
    const hasImg1 = checkImageExists(realFolderName, 1);

    if (hasImg0 && hasImg1) {
      results.withBothImages++;
      details.withBothImages.push({ id, folder: realFolderName, folderKey });
    } else if (hasImg0 || hasImg1) {
      results.withOneImage++;
      details.withOneImage.push({ id, folder: realFolderName, folderKey, hasImg0, hasImg1 });
    } else {
      results.noImages++;
      details.noImages.push({ id, folder: realFolderName, folderKey });
    }
  }

  // Print summary
  console.log('📊 SUMMARY');
  console.log('═'.repeat(50));
  console.log(`Total exercises:           ${results.total}`);
  console.log(
    `Mapped:                    ${results.mapped} (${(
      (results.mapped / results.total) *
      100
    ).toFixed(1)}%)`,
  );
  console.log(`  ✅ With both angles:     ${results.withBothImages}`);
  console.log(`  ⚠️  With one angle:      ${results.withOneImage}`);
  console.log(`  ❌ No images found:      ${results.noImages}`);
  console.log(
    `Not mapped:                ${results.notMapped} (${(
      (results.notMapped / results.total) *
      100
    ).toFixed(1)}%)`,
  );
  console.log('═'.repeat(50));

  // Coverage score
  const coverageScore = (
    ((results.withBothImages * 1.0 + results.withOneImage * 0.5) / results.total) *
    100
  ).toFixed(1);

  console.log(`\n🎯 Coverage Score: ${coverageScore}%`);

  // Quality assessment
  if (parseFloat(coverageScore) >= 90) {
    console.log('   Status: ✨ EXCELLENT');
  } else if (parseFloat(coverageScore) >= 75) {
    console.log('   Status: ✅ GOOD');
  } else if (parseFloat(coverageScore) >= 50) {
    console.log('   Status: ⚠️  FAIR');
  } else {
    console.log('   Status: ❌ NEEDS WORK');
  }

  // Show some examples
  if (details.withBothImages.length > 0) {
    console.log('\n✅ Examples with both images (showing first 5):');
    details.withBothImages.slice(0, 5).forEach(({ id, folder }) => {
      console.log(`   ${id.padEnd(40)} ← ${folder}`);
    });
  }

  if (details.withOneImage.length > 0) {
    console.log('\n⚠️  Examples with only one image:');
    details.withOneImage.slice(0, 5).forEach(({ id, folder, hasImg0, hasImg1 }) => {
      const missing = hasImg0 ? '1.jpg' : '0.jpg';
      console.log(`   ${id.padEnd(40)} missing ${missing}`);
    });
  }

  if (details.notMapped.length > 0) {
    console.log(`\n❌ Not mapped (${details.notMapped.length} exercises):`);
    details.notMapped.slice(0, 10).forEach((id) => {
      console.log(`   ${id}`);
    });
    if (details.notMapped.length > 10) {
      console.log(`   ... and ${details.notMapped.length - 10} more`);
    }
  }

  // Save detailed report
  const reportPath = path.join(__dirname, '../exercise-images-test-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ results, details }, null, 2), 'utf8');

  console.log(`\n📄 Detailed report saved to: exercise-images-test-report.json`);

  // Recommendations
  console.log('\n💡 RECOMMENDATIONS:');
  if (results.notMapped > 0) {
    console.log(`   1. Run mapping script to map ${results.notMapped} exercises`);
    console.log('      → node scripts/map-exercises-interactive.js');
  }
  if (results.noImages > 0) {
    console.log(`   2. Fix ${results.noImages} exercises with no images found`);
    console.log('      → Check folder names in mapping file');
  }
  if (results.withOneImage > 0) {
    console.log(`   3. ${results.withOneImage} exercises have only one angle`);
    console.log('      → This is OK, system will work fine');
  }

  console.log(
    '\n✨ Overall: System is working ' +
      (coverageScore >= 75 ? 'great!' : 'but could be improved.'),
  );
}

main();
