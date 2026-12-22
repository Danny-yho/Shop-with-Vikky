const test = require('node:test');
const assert = require('node:assert/strict');
const db = require('../server/db');
const controller = require('../server/controllers/admin-controller');
const schemas = require('../server/utils/schemas');

function responseMock() {
  return {
    statusCode: 200,
    body: null,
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

test('admin can mark an unpaid, active order as paid', async () => {
  const originalOne = db.one;
  const queries = [];
  db.one = async (query, params) => {
    queries.push({ query, params });
    return { id: 8, trackingCode: 'A1B2C3D4E5F6789012', paymentStatus: 'paid' };
  };

  try {
    const response = responseMock();
    await controller.markOrderPaid({ params: { id: '8' } }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.order.paymentStatus, 'paid');
    assert.deepEqual(queries[0].params, ['8']);
    assert.match(queries[0].query, /payment_status='unpaid'/);
    assert.match(queries[0].query, /status <> 'cancelled'/);
    assert.equal(schemas.markOrderPaid.safeParse({ paymentStatus: 'paid' }).success, true);
    assert.equal(schemas.markOrderPaid.safeParse({ paymentStatus: 'unpaid' }).success, false);
  } finally {
    db.one = originalOne;
  }
});

test('admin cannot mark a cancelled unpaid order as paid', async () => {
  const originalOne = db.one;
  db.one = async (query) => {
    if (query.startsWith('UPDATE orders')) return undefined;
    return { id: 8, trackingCode: 'A1B2C3D4E5F6789012', status: 'cancelled', paymentStatus: 'unpaid' };
  };

  try {
    const response = responseMock();
    await controller.markOrderPaid({ params: { id: '8' } }, response);

    assert.equal(response.statusCode, 409);
    assert.match(response.body.error, /Cancelled orders/);
  } finally {
    db.one = originalOne;
  }
});

test('marking an already-paid order is idempotent', async () => {
  const originalOne = db.one;
  db.one = async (query) => {
    if (query.startsWith('UPDATE orders')) return undefined;
    return { id: 8, trackingCode: 'A1B2C3D4E5F6789012', status: 'processing', paymentStatus: 'paid' };
  };

  try {
    const response = responseMock();
    await controller.markOrderPaid({ params: { id: '8' } }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.order.paymentStatus, 'paid');
  } finally {
    db.one = originalOne;
  }
});
