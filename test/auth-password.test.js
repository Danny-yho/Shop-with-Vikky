const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const db = require('../server/db');
const config = require('../server/utils/config');
const app = require('../server/app');
const authController = require('../server/controllers/auth-controller');
const { authenticate } = require('../server/middleware/auth');
const schemas = require('../server/utils/schemas');

function responseMock() {
  return {
    statusCode: 200,
    body: null,
    cookies: {},
    clearedCookies: [],
    cookie(name, value, options) {
      this.cookies[name] = { value, options };
      return this;
    },
    clearCookie(name, options) {
      this.clearedCookies.push({ name, options });
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('login creates a persistent session tied to the current password version', async () => {
  const originalOne = db.one;
  const originalQuery = db.query;
  let sessionParams;
  db.one = async () => ({
    id: 12,
    name: 'Shop Admin',
    email: 'admin@example.com',
    password_hash: bcrypt.hashSync('CurrentPass!2026', 4),
    role: 'admin',
    authVersion: 3
  });
  db.query = async (query, params) => {
    assert.match(query, /INSERT INTO admin_sessions/);
    sessionParams = params;
  };

  try {
    const response = responseMock();
    await authController.login({
      body: { email: 'admin@example.com', password: 'CurrentPass!2026' }
    }, response);

    const token = response.cookies.shop_auth.value;
    assert.match(token, /^[0-9a-f]{64}$/);
    assert.equal(sessionParams[0], crypto.createHash('sha256').update(token).digest('hex'));
    assert.equal(sessionParams[1], 12);
    assert.equal(sessionParams[2], 3);
    assert.equal(response.cookies.shop_auth.options.maxAge, 365 * 24 * 60 * 60 * 1000);
    assert.equal(response.body.user.email, 'admin@example.com');
  } finally {
    db.one = originalOne;
    db.query = originalQuery;
  }
});

test('password change verifies the current password and revokes older sessions', async () => {
  const originalOne = db.one;
  const originalQuery = db.query;
  const passwordHash = bcrypt.hashSync('CurrentPass!2026', 4);
  let updateParams;
  let sessionParams;
  db.one = async (query, params) => {
    if (query.startsWith('SELECT id, email, password_hash')) {
      return {
        id: 12,
        email: 'admin@example.com',
        password_hash: passwordHash,
        role: 'admin',
        authVersion: 0
      };
    }
    updateParams = params;
    return { authVersion: 1 };
  };
  db.query = async (query, params) => {
    assert.match(query, /INSERT INTO admin_sessions/);
    sessionParams = params;
  };

  try {
    const response = responseMock();
    await authController.changePassword({
      user: { id: 12 },
      body: {
        currentPassword: 'CurrentPass!2026',
        newPassword: 'ReplacementPass!2026',
        confirmPassword: 'ReplacementPass!2026'
      }
    }, response);

    assert.equal(response.statusCode, 200);
    assert.match(response.body.message, /other admin sessions have been signed out/i);
    assert.equal(await bcrypt.compare('ReplacementPass!2026', updateParams[0]), true);
    assert.match(updateParams[0], /^\$2/);
    assert.equal(sessionParams[2], 1);
    assert.match(response.cookies.shop_auth.value, /^[0-9a-f]{64}$/);
  } finally {
    db.one = originalOne;
    db.query = originalQuery;
  }
});

test('password change endpoint requires a valid admin session and CSRF token', async () => {
  const originalOne = db.one;
  const originalQuery = db.query;
  const passwordHash = bcrypt.hashSync('CurrentPass!2026', 4);
  let updateParams;
  db.one = async (query, params) => {
    if (query.includes('SELECT auth_version AS "authVersion"')) {
      return { authVersion: 0 };
    }
    if (query.startsWith('SELECT id, email, password_hash')) {
      return {
        id: 12,
        email: 'admin@example.com',
        password_hash: passwordHash,
        role: 'admin',
        authVersion: 0
      };
    }
    updateParams = params;
    return { authVersion: 1 };
  };
  db.query = async () => ({});

  try {
    const authToken = jwt.sign({
      id: 12,
      email: 'admin@example.com',
      role: 'admin',
      authVersion: 0
    }, config.jwtSecret);
    const csrfToken = 'a'.repeat(64);
    const response = await request(app)
      .put('/api/admin/password')
      .set('Cookie', `shop_auth=${authToken}; shop_csrf=${csrfToken}`)
      .set('X-CSRF-Token', csrfToken)
      .send({
        currentPassword: 'CurrentPass!2026',
        newPassword: 'ReplacementPass!2026',
        confirmPassword: 'ReplacementPass!2026'
      });

    assert.equal(response.status, 200);
    assert.equal(await bcrypt.compare('ReplacementPass!2026', updateParams[0]), true);
    assert.match(response.headers['set-cookie'].join(';'), /shop_auth=/);
  } finally {
    db.one = originalOne;
    db.query = originalQuery;
  }
});

test('login-page password change verifies the current credentials and CSRF token', async () => {
  const originalOne = db.one;
  const passwordHash = bcrypt.hashSync('CurrentPass!2026', 4);
  let updateParams;
  db.one = async (query, params) => {
    if (query.startsWith('SELECT id, email, password_hash') && query.includes('LOWER(email)')) {
      assert.equal(params[0], 'admin@example.com');
      return {
        id: 12,
        email: 'admin@example.com',
        password_hash: passwordHash,
        role: 'admin',
        authVersion: 0
      };
    }
    updateParams = params;
    return { authVersion: 1 };
  };

  try {
    const csrfToken = 'b'.repeat(64);
    const response = await request(app)
      .put('/api/auth/change-password')
      .set('Cookie', `shop_csrf=${csrfToken}`)
      .set('X-CSRF-Token', csrfToken)
      .send({
        email: 'admin@example.com',
        currentPassword: 'CurrentPass!2026',
        newPassword: 'ReplacementPass!2026',
        confirmPassword: 'ReplacementPass!2026'
      });

    assert.equal(response.status, 200);
    assert.match(response.body.message, /sign in with your new password/i);
    assert.equal(await bcrypt.compare('ReplacementPass!2026', updateParams[0]), true);
    assert.equal((response.headers['set-cookie'] || []).some((cookie) => cookie.startsWith('shop_auth=')), false);
  } finally {
    db.one = originalOne;
  }
});

test('login-page password change is rejected without CSRF protection', async () => {
  const originalOne = db.one;
  let databaseCalled = false;
  db.one = async () => {
    databaseCalled = true;
    throw new Error('Database must not be queried without CSRF');
  };

  try {
    const response = await request(app)
      .put('/api/auth/change-password')
      .send({
        email: 'admin@example.com',
        currentPassword: 'CurrentPass!2026',
        newPassword: 'ReplacementPass!2026',
        confirmPassword: 'ReplacementPass!2026'
      });

    assert.equal(response.status, 403);
    assert.equal(response.body.error, 'CSRF token missing or invalid');
    assert.equal(databaseCalled, false);
  } finally {
    db.one = originalOne;
  }
});

test('password change rejects an incorrect current password without updating it', async () => {
  const originalOne = db.one;
  db.one = async () => ({
    id: 12,
    email: 'admin@example.com',
    password_hash: bcrypt.hashSync('CurrentPass!2026', 4),
    role: 'admin',
    authVersion: 0
  });

  try {
    const response = responseMock();
    await authController.changePassword({
      user: { id: 12 },
      body: {
        currentPassword: 'incorrect',
        newPassword: 'ReplacementPass!2026',
        confirmPassword: 'ReplacementPass!2026'
      }
    }, response);

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.error, 'Current password is incorrect');
  } finally {
    db.one = originalOne;
  }
});

test('authentication rejects a session after the password version changes', async () => {
  const originalOne = db.one;
  db.one = async () => ({ authVersion: 1 });

  try {
    const response = responseMock();
    const token = jwt.sign({
      id: 12,
      email: 'admin@example.com',
      role: 'admin',
      authVersion: 0
    }, config.jwtSecret);
    let nextCalled = false;

    await authenticate(
      { cookies: { shop_auth: token } },
      response,
      () => { nextCalled = true; }
    );

    assert.equal(response.statusCode, 401);
    assert.equal(response.clearedCookies[0].name, 'shop_auth');
    assert.equal(nextCalled, false);
  } finally {
    db.one = originalOne;
  }
});

test('authentication accepts a session with the current password version', async () => {
  const originalOne = db.one;
  db.one = async () => ({ authVersion: 0 });

  try {
    const response = responseMock();
    const token = jwt.sign({
      id: 12,
      email: 'admin@example.com',
      role: 'admin',
      authVersion: 0
    }, config.jwtSecret);
    const request = { cookies: { shop_auth: token } };
    let nextCalled = false;

    await authenticate(request, response, () => { nextCalled = true; });

    assert.equal(nextCalled, true);
    assert.equal(request.user.authVersion, 0);
  } finally {
    db.one = originalOne;
  }
});

test('authentication accepts and renews a persistent session token', async () => {
  const originalOne = db.one;
  const token = crypto.randomBytes(32).toString('hex');
  let queryParams;
  db.one = async (query, params) => {
    assert.match(query, /FROM admin_sessions/);
    queryParams = params;
    return {
      id: 12,
      authVersion: 2,
      currentAuthVersion: 2,
      email: 'admin@example.com',
      role: 'admin'
    };
  };

  try {
    const response = responseMock();
    const request = { cookies: { shop_auth: token } };
    let nextCalled = false;

    await authenticate(request, response, () => { nextCalled = true; });

    assert.equal(nextCalled, true);
    assert.equal(request.user.id, 12);
    assert.equal(request.authSessionHash, crypto.createHash('sha256').update(token).digest('hex'));
    assert.equal(queryParams[0], request.authSessionHash);
    assert.equal(response.cookies.shop_auth.value, token);
    assert.equal(response.cookies.shop_auth.options.maxAge, 365 * 24 * 60 * 60 * 1000);
  } finally {
    db.one = originalOne;
  }
});

test('logout deletes the persistent session and clears its cookie', async () => {
  const originalQuery = db.query;
  let deletedHash;
  db.query = async (query, params) => {
    assert.match(query, /DELETE FROM admin_sessions/);
    deletedHash = params[0];
  };

  try {
    const response = responseMock();
    await authController.logout({ authSessionHash: 'session-hash' }, response);

    assert.equal(deletedHash, 'session-hash');
    assert.equal(response.clearedCookies[0].name, 'shop_auth');
    assert.deepEqual(response.body, { message: 'Signed out' });
  } finally {
    db.query = originalQuery;
  }
});

test('password schema requires a strong password and matching confirmation', () => {
  const valid = {
    currentPassword: 'CurrentPass!2026',
    newPassword: 'ReplacementPass!2026',
    confirmPassword: 'ReplacementPass!2026'
  };

  assert.equal(schemas.changePassword.safeParse(valid).success, true);
  assert.equal(
    schemas.changePassword.safeParse({ ...valid, newPassword: 'short', confirmPassword: 'short' }).success,
    false
  );
  assert.equal(
    schemas.changePassword.safeParse({ ...valid, confirmPassword: 'DifferentPass!2026' }).success,
    false
  );
});
