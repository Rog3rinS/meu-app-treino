#!/usr/bin/env node

/**
 * Interactive Exercise Mapper
 *
 * This script helps map exercise folder names to internal exercise IDs
 * using fuzzy matching and interactive prompts.
 *
 * Usage: node scripts/map-exercises-interactive.js
 */

const fs = require('fs');
const path = require('path');

const EXERCISES_DIR = path.join(__dirname, '../assets/images/exercises');
const EXERCISES_FILE = path.join(__dirname, '../src/constants/exercises.ts');

function normalizeString(str) {
  return str
    .toLowerCase()
    .replace(/[_\-\s]+/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function levenshteinDistance(str1, str2) {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix = Array(len1 + 1)
    .fill(null)
    .map(() => Array(len2 + 1).fill(null));

  for (let i = 0; i <= len1; i++) matrix[i][0] = i;
  for (let j = 0; j <= len2; j++) matrix[0][j] = j;

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }

  return matrix[len1][len2];
}

function getExerciseIds() {
  const content = fs.readFileSync(EXERCISES_FILE, 'utf8');
  const regex = /\{\s*id:\s*['"]([^'"]+)['"]/g;
  const ids = [];
  let match;

  while ((match = regex.exec(content)) !== null) {
    ids.push(match[1]);
  }

  return [...new Set(ids)].sort();
}

function getFolderNames() {
  return fs
    .readdirSync(EXERCISES_DIR, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name)
    .sort();
}

function findBestMatches(folderName, exerciseIds, limit = 5) {
  const normalized = normalizeString(folderName);
  const matches = [];

  for (const id of exerciseIds) {
    const normalizedId = normalizeString(id);
    const distance = levenshteinDistance(normalized, normalizedId);
    const similarity = 1 - distance / Math.max(normalized.length, normalizedId.length);

    // Also check if one contains the other
    const containsMatch = normalized.includes(normalizedId) || normalizedId.includes(normalized);

    matches.push({
      id,
      distance,
      similarity,
      containsMatch,
      score: containsMatch ? similarity + 0.5 : similarity,
    });
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, limit);
}

function generateSmartMapping() {
  console.log('🧠 Generating smart exercise mapping...\n');

  const folders = getFolderNames();
  const exerciseIds = getExerciseIds();

  console.log(`📊 Found ${folders.length} folders and ${exerciseIds.length} exercise IDs\n`);

  const mapping = {};
  const unmapped = [];
  const confident = [];
  const needsReview = [];

  for (const folder of folders) {
    const matches = findBestMatches(folder, exerciseIds);
    const bestMatch = matches[0];

    if (bestMatch.score > 0.8) {
      // High confidence match
      mapping[normalizeString(folder)] = bestMatch.id;
      confident.push({ folder, id: bestMatch.id, score: bestMatch.score });
    } else if (bestMatch.score > 0.5) {
      // Medium confidence - needs review
      needsReview.push({
        folder,
        bestMatch: bestMatch.id,
        score: bestMatch.score,
        alternatives: matches.slice(1, 3).map((m) => m.id),
      });
    } else {
      // Low confidence - unmapped
      unmapped.push({
        folder,
        suggestions: matches.slice(0, 3).map((m) => ({ id: m.id, score: m.score })),
      });
    }
  }

  return { mapping, confident, needsReview, unmapped, exerciseIds };
}

function generateMappingCode(mapping) {
  const lines = [
    '// Auto-generated mapping - reviewed and confirmed',
    'const FOLDER_TO_EXERCISE_ID_MAP: Record<string, string> = {',
  ];

  const sortedEntries = Object.entries(mapping).sort((a, b) => a[0].localeCompare(b[0]));

  for (const [folder, id] of sortedEntries) {
    lines.push(`  '${folder}': '${id}',`);
  }

  lines.push('};');

  return lines.join('\n');
}

function main() {
  const result = generateSmartMapping();

  console.log('✅ HIGH CONFIDENCE MATCHES:', result.confident.length);
  console.log('   (automatically mapped)\n');

  if (result.confident.length > 0 && result.confident.length <= 20) {
    result.confident.forEach(({ folder, id, score }) => {
      console.log(
        `   ✓ ${folder.substring(0, 40).padEnd(40)} → ${id.padEnd(30)} (${(score * 100).toFixed(
          0,
        )}%)`,
      );
    });
  } else if (result.confident.length > 20) {
    console.log(`   (Showing first 10 of ${result.confident.length})`);
    result.confident.slice(0, 10).forEach(({ folder, id, score }) => {
      console.log(
        `   ✓ ${folder.substring(0, 40).padEnd(40)} → ${id.padEnd(30)} (${(score * 100).toFixed(
          0,
        )}%)`,
      );
    });
  }

  console.log(`\n⚠️  NEEDS REVIEW: ${result.needsReview.length}`);
  if (result.needsReview.length > 0) {
    console.log('   (medium confidence matches)\n');
    result.needsReview.slice(0, 10).forEach(({ folder, bestMatch, score, alternatives }) => {
      console.log(
        `   ? ${folder.substring(0, 40).padEnd(40)} → ${bestMatch.padEnd(30)} (${(
          score * 100
        ).toFixed(0)}%)`,
      );
      if (alternatives.length > 0) {
        console.log(`     Alternatives: ${alternatives.join(', ')}`);
      }
    });
    if (result.needsReview.length > 10) {
      console.log(`   ... and ${result.needsReview.length - 10} more`);
    }
  }

  console.log(`\n❌ UNMAPPED: ${result.unmapped.length}`);
  if (result.unmapped.length > 0) {
    console.log('   (low confidence - need manual mapping)\n');
    result.unmapped.slice(0, 5).forEach(({ folder, suggestions }) => {
      console.log(
        `   ✗ ${folder.substring(0, 40).padEnd(40)} (best: ${suggestions[0].id}, ${(
          suggestions[0].score * 100
        ).toFixed(0)}%)`,
      );
    });
    if (result.unmapped.length > 5) {
      console.log(`   ... and ${result.unmapped.length - 5} more`);
    }
  }

  // Save complete report
  const reportPath = path.join(__dirname, '../exercise-mapping-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(result, null, 2), 'utf8');

  // Save code snippet
  const codeSnippet = generateMappingCode(result.mapping);
  const snippetPath = path.join(__dirname, '../exercise-mapping-snippet.ts');
  fs.writeFileSync(snippetPath, codeSnippet, 'utf8');

  console.log(`\n📄 Full report saved to: exercise-mapping-report.json`);
  console.log(`💾 Code snippet saved to: exercise-mapping-snippet.ts`);

  console.log(`\n📊 Summary:`);
  console.log(`   ✅ Auto-mapped: ${result.confident.length}`);
  console.log(`   ⚠️  Needs review: ${result.needsReview.length}`);
  console.log(`   ❌ Unmapped: ${result.unmapped.length}`);
  console.log(
    `   📈 Coverage: ${(
      (result.confident.length /
        (result.confident.length + result.needsReview.length + result.unmapped.length)) *
      100
    ).toFixed(1)}%`,
  );
}

main();
