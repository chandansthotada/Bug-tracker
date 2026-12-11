process.env.JWT_SECRET = 'test_secret';
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');
const Issue = require('../models/Issue');

const user = { name: 'Test User', email: 'test@example.com', password: '123456' };
let token;
let issueId;

beforeAll(async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/bugtracker_test', {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('STEP 1: connected, state =', mongoose.connection.readyState);
    await User.init();
    console.log('STEP 2: User indexes ready');
    await User.deleteMany({});
    await Issue.deleteMany({});
    console.log('STEP 3: collections cleaned');
  } catch (err) {
    console.error('BEFOREALL FAILED:', err);
    throw err;
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

describe('Auth', () => {
  test('registers a user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.password).toBeUndefined();
  });

  test('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(400);
  });

  test('rejects short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'a@b.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: user.password });
    expect(res.status).toBe(200);
    token = res.body.token;
  });
});

describe('Issues', () => {
  test('blocks access without a token', async () => {
    const res = await request(app).get('/api/issues');
    expect(res.status).toBe(401);
  });

  test('creates an issue', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Login button broken', priority: 'High' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Open');
    issueId = res.body._id;
  });

  test('rejects invalid priority', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Bad', priority: 'Urgent' });
    expect(res.status).toBe(400);
  });

  test('rejects empty title', async () => {
    const res = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '   ' });
    expect(res.status).toBe(400);
  });

  test('lists and filters issues', async () => {
    const all = await request(app).get('/api/issues').set('Authorization', `Bearer ${token}`);
    expect(all.body.length).toBe(1);

    const none = await request(app)
      .get('/api/issues?status=Closed')
      .set('Authorization', `Bearer ${token}`);
    expect(none.body.length).toBe(0);

    const found = await request(app)
      .get('/api/issues?search=login')
      .set('Authorization', `Bearer ${token}`);
    expect(found.body.length).toBe(1);

    const priority = await request(app)
      .get('/api/issues?priority=Low')
      .set('Authorization', `Bearer ${token}`);
    expect(priority.body).toHaveLength(0);

    const stats = await request(app)
      .get('/api/issues/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(stats.status).toBe(200);
    expect(stats.body).toEqual([{ _id: 'Open', count: 1 }]);
  });

  test('updates an issue status', async () => {
    const res = await request(app)
      .put(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Resolved' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Resolved');
  });

  test('returns 400 for an invalid id', async () => {
    const res = await request(app)
      .get('/api/issues/not-an-id')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  test("another user cannot modify someone else's issue", async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other@example.com', password: '123456' });

    const otherIssue = await request(app)
      .post('/api/issues')
      .set('Authorization', `Bearer ${other.body.token}`)
      .send({ title: 'Private issue' });
    expect(otherIssue.status).toBe(201);

    const res = await request(app)
      .put(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${other.body.token}`)
      .send({ status: 'Closed' });
    expect(res.status).toBe(403);

    const privateIssue = await request(app)
      .get(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${other.body.token}`);
    expect(privateIssue.status).toBe(404);

    const ownerIssues = await request(app).get('/api/issues').set('Authorization', `Bearer ${token}`);
    expect(ownerIssues.body).toHaveLength(1);
    expect(ownerIssues.body[0].title).toBe('Login button broken');
  });

  test('deletes an issue', async () => {
    const res = await request(app)
      .delete(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
