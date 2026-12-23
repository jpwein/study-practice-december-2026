const { test } = require('node:test');
const assert = require('node:assert/strict');
const { advance, reset } = require('../counter.cjs');
test('increment and reset', () => { assert.equal(advance(0), 1); assert.equal(advance(4), 5); assert.equal(reset(), 0); });
