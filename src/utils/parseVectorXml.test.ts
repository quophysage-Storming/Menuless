import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  INITIAL_VECTOR_ICONS,
  parseVectorXml,
  VECTOR_ICON_PATHS,
  VectorIconName,
} from './parseVectorXml';

const EXPECTED_PATH_COUNTS: Record<VectorIconName, number> = {
  home: 5,
  heart: 1,
  'layout-grid': 4,
  search: 2,
  'shopping-cart': 4,
  star: 1,
};

test('parses all six Android Vector XML icons from public/assets/aistudio', () => {
  const names = Object.keys(VECTOR_ICON_PATHS) as VectorIconName[];
  assert.equal(names.length, 6);

  for (const name of names) {
    const publicRel = VECTOR_ICON_PATHS[name].replace(/^\//, '');
    const filePath = path.join(process.cwd(), 'public', publicRel);
    const xml = fs.readFileSync(filePath, 'utf8');
    const parsed = parseVectorXml(xml);

    assert.equal(parsed.viewportWidth, 24);
    assert.equal(parsed.viewportHeight, 24);
    assert.equal(parsed.paths.length, EXPECTED_PATH_COUNTS[name]);
    assert.deepEqual(parsed, INITIAL_VECTOR_ICONS[name]);
  }
});
