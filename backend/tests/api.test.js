import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { createCsrfProtection } = await import('../src/middleware/csrf.middleware.js');
const { createRateLimiter } = await import('../src/middleware/rateLimit.middleware.js');
const { User } = await import('../src/modules/auth/user.model.js');
const { Post } = await import('../src/modules/posts/post.model.js');

const AUTH_USER_ID = new mongoose.Types.ObjectId();
const POST_ID = new mongoose.Types.ObjectId();

const makeAuthCookie = (userId = AUTH_USER_ID, username = 'real_user') => {
  const token = jwt.sign({ sub: String(userId), username }, env.jwtSecret, { expiresIn: '1h' });
  return `${env.cookieName}=${token}`;
};

const stubMethod = (target, method, impl) => {
  const original = target[method];
  target[method] = impl;
  return () => {
    target[method] = original;
  };
};

const stubAuthUserLookup = (user = { _id: AUTH_USER_ID, username: 'real_user', email: 'real@orbit.app' }) =>
  stubMethod(User, 'findById', () => ({
    select: () => ({
      lean: async () => user,
    }),
  }));

test('Mongoose defines strictly two collections: users and posts', () => {
  const modelNames = mongoose.modelNames().sort();
  assert.deepEqual(modelNames, ['Post', 'User']);
  assert.equal(User.collection.collectionName, 'users');
  assert.equal(Post.collection.collectionName, 'posts');
  assert.equal(User.schema.path('email').options.unique, true);
  assert.equal(User.schema.path('email').options.lowercase, true);
  assert.ok(Post.schema.path('likes'));
  assert.ok(Post.schema.path('comments'));

  const indexSpecs = Post.schema.indexes().map(([fields]) => fields);
  assert.ok(
    indexSpecs.some((fields) => fields.createdAt === -1),
    'Post schema should retain createdAt descending index for feed sorting'
  );
  assert.equal(
    indexSpecs.some((fields) => fields._id === 1 && fields['likes.userId'] === 1),
    false,
    'Redundant {_id: 1, likes.userId: 1} compound index should be removed'
  );
});

test('User toJSON strips passwordHash and __v', () => {
  const doc = new User({
    username: 'alice',
    email: 'ALICE@Example.com',
    passwordHash: '$2a$12$hashed',
  });
  const json = doc.toJSON();
  assert.equal(json.email, 'alice@example.com');
  assert.equal(json.passwordHash, undefined);
  assert.equal(json.__v, undefined);
  assert.ok(json.id);
});

test('GET /api/health returns consistent JSON payload', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.status, 'ok');
  assert.equal(typeof res.body.data.cloudinaryConfigured, 'boolean');
});

test('Unknown routes return consistent 404 JSON', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('CORS rejects disallowed browser origins', async () => {
  const res = await request(app).get('/api/health').set('Origin', 'https://untrusted.example.com');
  assert.equal(res.status, 403);
  assert.equal(res.body.success, false);
});

test('Auth validation rejects malformed signup and login payloads', async () => {
  const signupRes = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'a', email: 'not-an-email', password: '123' });
  assert.equal(signupRes.status, 400);
  assert.equal(signupRes.body.success, false);

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: 'bad', password: '' });
  assert.equal(loginRes.status, 400);
  assert.equal(loginRes.body.success, false);
});

test('POST /api/auth/logout clears cookie cleanly', async () => {
  const res = await request(app).post('/api/auth/logout');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  const setCookie = res.headers['set-cookie']?.[0] || '';
  assert.match(setCookie, new RegExp(`^${env.cookieName}=;`));
});

test('Protected endpoints reject unauthenticated and tampered requests with 401', async () => {
  const endpoints = [
    ['get', '/api/auth/me'],
    ['post', '/api/posts'],
    ['post', `/api/posts/${POST_ID}/like`],
    ['delete', `/api/posts/${POST_ID}/like`],
    ['post', `/api/posts/${POST_ID}/comments`],
  ];

  for (const [method, path] of endpoints) {
    const unauth = await request(app)[method](path);
    assert.equal(unauth.status, 401, `${method.toUpperCase()} ${path} should require auth`);

    const tampered = await request(app)
      [method](path)
      .set('Cookie', `${env.cookieName}=invalid.jwt.token`);
    assert.equal(tampered.status, 401, `${method.toUpperCase()} ${path} should reject invalid JWT`);
  }
});

test('POST /api/posts rejects empty/whitespace-only posts without image', async () => {
  const restoreAuth = stubAuthUserLookup();
  try {
    const res = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .send({ text: '    ' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  } finally {
    restoreAuth();
  }
});

test('POST /api/posts trusts req.user identity over client-supplied userId/username', async () => {
  const restoreAuth = stubAuthUserLookup();
  let capturedCreatePayload = null;
  const restoreCreate = stubMethod(Post, 'create', async (payload) => {
    capturedCreatePayload = payload;
    return {
      toObject: () => ({
        _id: POST_ID,
        ...payload,
        likes: [],
        comments: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    };
  });

  try {
    const spoofedId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .send({
        userId: String(spoofedId),
        username: 'spoofed_admin',
        text: 'Editorial post from Orbit',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(String(capturedCreatePayload.userId), String(AUTH_USER_ID));
    assert.equal(capturedCreatePayload.username, 'real_user');
    assert.equal(res.body.data.post.username, 'real_user');
  } finally {
    restoreCreate();
    restoreAuth();
  }
});

test('POST /api/posts rejects spoofed image content and handles unconfigured Cloudinary', async () => {
  const restoreAuth = stubAuthUserLookup();
  const savedCloudinary = { ...env.cloudinary };
  try {
    // Fake text file claiming to be PNG
    const spoofedImgRes = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .attach('image', Buffer.from('not-actually-a-png-file'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    assert.equal(spoofedImgRes.status, 400);

    // Valid PNG magic header, simulate unconfigured Cloudinary credentials
    env.cloudinary.cloudName = '';
    env.cloudinary.apiKey = '';
    env.cloudinary.apiSecret = '';

    const pngSignature = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const noCloudinaryRes = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .attach('image', pngSignature, {
        filename: 'valid.png',
        contentType: 'image/png',
      });
    assert.equal(noCloudinaryRes.status, 503);
    assert.equal(noCloudinaryRes.body.success, false);
  } finally {
    Object.assign(env.cloudinary, savedCloudinary);
    restoreAuth();
  }
});

test('Like and unlike endpoints use atomic queries and reject invalid post IDs', async () => {
  const restoreAuth = stubAuthUserLookup();
  let capturedFilter = null;
  let capturedUpdate = null;

  const restoreUpdate = stubMethod(Post, 'findOneAndUpdate', (filter, update) => {
    capturedFilter = filter;
    capturedUpdate = update;
    return {
      lean: async () => null,
    };
  });

  const restoreFindById = stubMethod(Post, 'findById', () => ({
    lean: async () => ({
      _id: POST_ID,
      userId: AUTH_USER_ID,
      username: 'real_user',
      text: 'Existing post',
      likes: [{ userId: AUTH_USER_ID, username: 'real_user', createdAt: new Date() }],
      comments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  }));

  try {
    const invalidIdRes = await request(app)
      .post('/api/posts/not-an-object-id/like')
      .set('Cookie', makeAuthCookie());
    assert.equal(invalidIdRes.status, 400);

    // Idempotent like when already liked (findOneAndUpdate filter did not match, findById found post)
    const alreadyLikedRes = await request(app)
      .post(`/api/posts/${POST_ID}/like`)
      .set('Cookie', makeAuthCookie());
    assert.equal(alreadyLikedRes.status, 200);
    assert.equal(alreadyLikedRes.body.message, 'Post already liked.');
    assert.ok(capturedFilter['likes.userId'].$ne);
    assert.equal(capturedUpdate.$push.likes.username, 'real_user');

    // Unlike when post is missing returns 404
    const missingUnlikeRes = await request(app)
      .delete(`/api/posts/${POST_ID}/like`)
      .set('Cookie', makeAuthCookie());
    assert.equal(missingUnlikeRes.status, 404);
    assert.ok(capturedUpdate.$pull.likes.userId);
  } finally {
    restoreFindById();
    restoreUpdate();
    restoreAuth();
  }
});

test('POST /api/posts/:id/comments validates input and stores authoritative username', async () => {
  const restoreAuth = stubAuthUserLookup();
  let capturedCommentUpdate = null;

  const restoreUpdate = stubMethod(Post, 'findByIdAndUpdate', (id, update) => {
    capturedCommentUpdate = update;
    return {
      lean: async () => ({
        _id: POST_ID,
        userId: AUTH_USER_ID,
        username: 'real_user',
        text: 'Post body',
        likes: [],
        comments: [
          {
            _id: new mongoose.Types.ObjectId(),
            ...update.$push.comments,
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    };
  });

  try {
    const emptyRes = await request(app)
      .post(`/api/posts/${POST_ID}/comments`)
      .set('Cookie', makeAuthCookie())
      .send({ text: '   ' });
    assert.equal(emptyRes.status, 400);

    const okRes = await request(app)
      .post(`/api/posts/${POST_ID}/comments`)
      .set('Cookie', makeAuthCookie())
      .send({ username: 'spoofed_commenter', text: 'Great insight!' });

    assert.equal(okRes.status, 201);
    assert.equal(capturedCommentUpdate.$push.comments.username, 'real_user');
    assert.equal(okRes.body.data.comment.username, 'real_user');
    assert.equal(okRes.body.data.comment.text, 'Great insight!');
  } finally {
    restoreUpdate();
    restoreAuth();
  }
});

test('CSRF protection blocks untrusted Origin/Referer/Sec-Fetch-Site and production cookie requests without origin', async () => {
  const restoreAuth = stubAuthUserLookup();
  try {
    const nullOriginRes = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .set('Origin', 'null')
      .send({ text: 'CSRF test' });
    assert.equal(nullOriginRes.status, 403);

    const badRefererRes = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .set('Referer', 'https://attacker.example.com/submit')
      .send({ text: 'CSRF test' });
    assert.equal(badRefererRes.status, 403);

    const crossSiteFetchRes = await request(app)
      .post('/api/posts')
      .set('Cookie', makeAuthCookie())
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ text: 'CSRF test' });
    assert.equal(crossSiteFetchRes.status, 403);
  } finally {
    restoreAuth();
  }

  // Unit-check production SameSite=None policy directly
  const prodCsrf = createCsrfProtection({
    allowedOrigins: ['https://orbit.vercel.app'],
    isProduction: true,
    cookieName: env.cookieName,
  });

  const runMiddleware = (headers = {}, cookies = {}) =>
    new Promise((resolve) => {
      const req = {
        method: 'POST',
        cookies,
        get: (name) => headers[name.toLowerCase()],
      };
      prodCsrf(req, {}, (err) => resolve(err || null));
    });

  const missingOriginErr = await runMiddleware({}, { [env.cookieName]: 'token' });
  assert.equal(missingOriginErr?.statusCode, 403);

  const trustedOriginErr = await runMiddleware(
    { origin: 'https://orbit.vercel.app' },
    { [env.cookieName]: 'token' }
  );
  assert.equal(trustedOriginErr, null);

  const customHeaderErr = await runMiddleware(
    { 'x-requested-with': 'Orbit' },
    { [env.cookieName]: 'token' }
  );
  assert.equal(customHeaderErr, null);
});

test('Rate limiter enforces limits and prunes expired entries from memory', async () => {
  const limiter = createRateLimiter({
    windowMs: 1000,
    max: 2,
    skipInTest: false,
    cleanupIntervalMs: 60_000,
  });

  try {
    const invoke = (ip) =>
      new Promise((resolve) => {
        const res = { set: () => {} };
        limiter({ ip }, res, (err) => resolve(err || null));
      });

    assert.equal(await invoke('10.0.0.1'), null);
    assert.equal(await invoke('10.0.0.1'), null);
    const blocked = await invoke('10.0.0.1');
    assert.equal(blocked?.statusCode, 429);
    assert.equal(limiter.size(), 1);

    // Nothing pruned before window expires
    assert.equal(limiter.pruneExpired(Date.now()), 0);
    assert.equal(limiter.size(), 1);

    // Expired entries are removed after window elapses
    assert.equal(limiter.pruneExpired(Date.now() + 5000), 1);
    assert.equal(limiter.size(), 0);
  } finally {
    limiter.stopCleanup();
  }
});
