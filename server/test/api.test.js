import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { app } from '../server.js';

let mongo;
let ownerToken;
let otherToken;
let ownerId;
let postId;
let publishedSlug;

before(async () => {
  process.env.JWT_SECRET = 'integration-test-secret';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('health endpoint responds', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
});

test('registration, login, and protected profile work', async () => {
  const registered = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Ada Lovelace', email: 'ada@example.com', password: 'password123' });
  assert.equal(registered.status, 201);
  ownerToken = registered.body.token;
  ownerId = registered.body.user.id;

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'ada@example.com', password: 'password123' });
  assert.equal(login.status, 200);

  const me = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.name, 'Ada Lovelace');

  const other = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Grace Hopper', email: 'grace@example.com', password: 'password123' });
  assert.equal(other.status, 201);
  otherToken = other.body.token;
});

test('post CRUD, draft visibility, and ownership enforcement work', async () => {
  const draft = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      title: 'Private Draft',
      content: '# Draft',
      tags: ['javascript'],
      status: 'draft',
    });
  assert.equal(draft.status, 201);

  const published = await request(app)
    .post('/api/posts')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      title: 'Building a REST API',
      content: '# REST API\n\n```js\nconsole.log("ok")\n```',
      tags: ['javascript', 'mongodb'],
      status: 'published',
    });
  assert.equal(published.status, 201);
  postId = published.body.post._id;
  publishedSlug = published.body.post.slug;

  const feed = await request(app).get('/api/posts');
  assert.equal(feed.status, 200);
  assert.equal(feed.body.posts.length, 1);
  assert.equal(feed.body.posts[0].title, 'Building a REST API');

  const detail = await request(app).get(`/api/posts/${publishedSlug}`);
  assert.equal(detail.status, 200);
  assert.equal(detail.body.post.author.name, 'Ada Lovelace');

  const mine = await request(app)
    .get('/api/posts/mine')
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(mine.status, 200);
  assert.equal(mine.body.posts.length, 2);

  const forbidden = await request(app)
    .put(`/api/posts/${postId}`)
    .set('Authorization', `Bearer ${otherToken}`)
    .send({ title: 'Not allowed' });
  assert.equal(forbidden.status, 403);

  const updated = await request(app)
    .put(`/api/posts/${postId}`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ title: 'Building a REST API with Express', status: 'published' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.post.slug, 'building-a-rest-api-with-express');

  const deleted = await request(app)
    .delete(`/api/posts/${postId}`)
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(deleted.status, 200);
});

test('tag filtering and public profile routes work', async () => {
  const tags = await request(app).get('/api/tags');
  assert.equal(tags.status, 200);
  assert.ok(tags.body.tags.some((tag) => tag.name === 'javascript'));

  const tagPosts = await request(app).get('/api/tags/javascript/posts');
  assert.equal(tagPosts.status, 200);
  assert.equal(tagPosts.body.posts.length, 0);

  const profile = await request(app).get(`/api/users/${ownerId}`);
  assert.equal(profile.status, 200);
  assert.equal(profile.body.user.name, 'Ada Lovelace');
  assert.equal(profile.body.user.email, undefined);

  const settings = await request(app)
    .put('/api/users/me')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ name: 'Ada Byron', bio: 'Mathematician and programmer', avatarUrl: '' });
  assert.equal(settings.status, 200);
  assert.equal(settings.body.user.name, 'Ada Byron');
});
