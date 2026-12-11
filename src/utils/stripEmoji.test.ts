import test from 'node:test';
import assert from 'node:assert/strict';
import { stripEmoji } from './stripEmoji';

test('stripEmoji removes face, food, celebration, and variation selector emojis', () => {
  assert.equal(stripEmoji('Order & Eat. 😎'), 'Order & Eat.');
  assert.equal(stripEmoji('Let’s find quality food 😎'), 'Let’s find quality food');
  assert.equal(stripEmoji('Order placed! 🎉'), 'Order placed!');
  assert.equal(stripEmoji('🔥 640 Calories'), '640 Calories');
  assert.equal(stripEmoji('🍔🍕🍜🥗🍰🥤'), '');
  assert.equal(stripEmoji('🍽️'), '');
  assert.equal(stripEmoji('🧔'), '');
});

test('stripEmoji preserves regular text, punctuation, and Ghana cedi currency', () => {
  assert.equal(stripEmoji('GH₵ 8.50 — Chicken Teriyaki Bowl'), 'GH₵ 8.50 — Chicken Teriyaki Bowl');
  assert.equal(stripEmoji('Only today 25% OFF!'), 'Only today 25% OFF!');
  assert.equal(stripEmoji(undefined), '');
});
