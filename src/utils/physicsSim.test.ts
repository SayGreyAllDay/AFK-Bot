import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bubbleColumnPushBroken,
  bubbleColumnPushPatched,
  simulateBubbleUp,
  simulateWaterLedge,
  simulateMagmaDown,
  simulateIronDoor,
  simulateManualOverride,
} from './physicsSim';

test('bubble column surface launch beats submerged cap', () => {
  let sub = 0;
  let surf = 0;
  for (let i = 0; i < 20; i++) {
    sub = bubbleColumnPushBroken(sub, false);
    surf = bubbleColumnPushPatched(surf, false, true);
  }
  assert.ok(sub <= 0.7);
  assert.ok(surf > 0.7 && surf <= 1.8);
});

test('soul sand elevator clears exit ledge only when patched', () => {
  const res = simulateBubbleUp();
  assert.equal(res.brokenPassed, false);
  assert.equal(res.patchedPassed, true);
});

test('water basin exit climbs bank only when patched', () => {
  const res = simulateWaterLedge();
  assert.equal(res.brokenPassed, false);
  assert.equal(res.patchedPassed, true);
});

test('magma column surface pull exceeds broken cap', () => {
  const res = simulateMagmaDown();
  assert.equal(res.brokenPassed, false);
  assert.equal(res.patchedPassed, true);
});

test('iron door traversal passes open doorway only when patched', () => {
  const res = simulateIronDoor();
  assert.equal(res.brokenPassed, false);
  assert.equal(res.patchedPassed, true);
});

test('manual thumbstick input immediately cancels door lock', () => {
  const res = simulateManualOverride();
  assert.equal(res.brokenPassed, false);
  assert.equal(res.patchedPassed, true);
  assert.equal(res.patched[8].y, 0);
});
