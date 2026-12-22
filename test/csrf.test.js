const test = require('node:test');
const assert = require('node:assert/strict');
const { issueToken, protect } = require('../server/middleware/csrf');

function responseMock() {
  return {
    cookieValue: null,
    body: null,
    cookie(name, value) {
      assert.equal(name, 'shop_csrf');
      this.cookieValue = value;
    },
    json(body) {
      this.body = body;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    }
  };
}

test('reuses a valid CSRF token so another tab does not invalidate it', () => {
  const token = 'a'.repeat(64);
  const response = responseMock();

  issueToken({ cookies: { shop_csrf: token } }, response);

  assert.equal(response.cookieValue, token);
  assert.equal(response.body.csrfToken, token);
});

test('replaces an invalid CSRF cookie with a valid token', () => {
  const response = responseMock();

  issueToken({ cookies: { shop_csrf: 'invalid' } }, response);

  assert.match(response.cookieValue, /^[0-9a-f]{64}$/);
  assert.equal(response.body.csrfToken, response.cookieValue);
});

test('rejects malformed CSRF headers without throwing', () => {
  const response = responseMock();
  let nextCalled = false;

  protect(
    {
      method: 'PATCH',
      path: '/api/admin/orders/1/payment',
      cookies: { shop_csrf: 'a'.repeat(64) },
      get: () => 'not-a-valid-token'
    },
    response,
    () => { nextCalled = true; }
  );

  assert.equal(response.statusCode, 403);
  assert.equal(response.body.error, 'CSRF token missing or invalid');
  assert.equal(nextCalled, false);
});
