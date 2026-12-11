import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules includes default deny catch-all and rules_version 2', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
});

test('firestore.rules covers all 8 collections in firebase-blueprint.json', () => {
  const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));
  const expectedCollections = Object.keys(blueprint.firestore).map((p) => p.split('/')[1]);
  for (const col of expectedCollections) {
    assert.ok(
      rulesContent.includes(`match /${col}/`),
      `Missing match block for collection ${col}`
    );
  }
});

test('firestore.rules enforces email_verified, strict keys, and terminal status locks', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly/);
  assert.match(rulesContent, /existing\(\)\.status in \['pending', 'confirmed'\]/);
  assert.match(rulesContent, /existsAfter\(\/databases\/\$\(database\)\/documents\/bookingLocks/);
  assert.match(rulesContent, /allow list: if false;/);
});
