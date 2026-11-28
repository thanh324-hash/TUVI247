import assert from 'node:assert/strict';
import test from 'node:test';
import { cast, castCoins, castMaiHoa } from '../lib/iching/cast';
import { HEXAGRAMS } from '../lib/iching/data';
import classics from '../lib/iching/data/vietnamese-classics.json';
import { read } from '../lib/iching/reading';
import { relations } from '../lib/iching/relations';
import { buildVietnameseReading } from '../lib/iching/vietnamese';

test('the Vietnamese and classical supplement matches all 64 native hexagrams', () => {
  assert.equal(classics.length, 64);
  for (const [index, record] of classics.entries()) {
    const native = HEXAGRAMS[index];
    assert.equal(record.id, native.id);
    assert.equal(record.binary, native.binary);
    assert.ok(record.name && record.imageVi && record.tuan && record.xiang);
    assert.equal(record.lineImages.filter(Boolean).length, 6);
    assert.match(record.source, /^https:\/\/zh\.wikisource\.org\/.*\?oldid=\d+$/);
  }
});

test('manual casting, digital coins and Mai Hoa use the same bottom-up rules', () => {
  const manual = cast([9, 8, 8, 8, 7, 8]);
  assert.deepEqual([manual.primary.id, manual.changed.id, relations(manual.primary).nuclear.id], [3, 8, 23]);
  assert.deepEqual(manual.moving, [0]);
  const calls = [0.75, 0.75, 0, 0, 0, 0.75, 0, 0, 0];
  let next = 0;
  const digital = castCoins(() => calls[next++ % calls.length]);
  assert.deepEqual(digital.values, [8, 7, 6, 8, 7, 6]);
  assert.equal(next, 18);
  const two = castMaiHoa(6, 4);
  const three = castMaiHoa(6, 4, 12);
  assert.deepEqual([two.primary.id, two.changed.id, ...two.moving], [3, 17, 3]);
  assert.deepEqual([three.primary.id, three.changed.id, ...three.moving], [3, 42, 5]);
  assert.equal(castMaiHoa(8, 8).primary.id, 2);
  const max = Number.MAX_SAFE_INTEGER;
  assert.equal(castMaiHoa(max, max).moving[0], (Number((BigInt(max) * BigInt(2)) % BigInt(6)) || 6) - 1);
  assert.throws(() => castMaiHoa(0, 4), RangeError);
  assert.throws(() => castMaiHoa(6, 4, max + 1), RangeError);
});

test('the seven reading branches and Vietnamese interpretation still work', () => {
  for (let count = 0; count <= 6; count++) {
    const result = cast([7, 7, 7, 7, 7, 7].map((value, index) => index < count ? 9 : value));
    const reading = read(result);
    assert.equal(reading.movingCount, count);
    const analysis = buildVietnameseReading(result, reading, 'Tôi cần cân nhắc gì về công việc mới?');
    assert.equal(analysis.topic, 'work');
    assert.equal(analysis.sourceTexts.length, reading.texts.length);
    assert.ok(analysis.answer);
  }
  assert.equal(read(cast(Array(6).fill(9))).special, 'yong9');
  assert.equal(read(cast(Array(6).fill(6))).special, 'yong6');
});
