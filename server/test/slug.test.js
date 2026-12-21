import assert from 'node:assert/strict';
import test from 'node:test';
import { slugify } from '../utils/slug.js';

test('slugify creates clean URL-safe slugs', () => {
  assert.equal(slugify('  Building a REST API!  '), 'building-a-rest-api');
  assert.equal(slugify('MongoDB & Express'), 'mongodb-express');
});
