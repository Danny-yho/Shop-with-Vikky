const test = require('node:test');
const assert = require('node:assert/strict');
const schemas = require('../server/utils/schemas');

const order = {
  customer: {
    fullName: 'Test Shopper',
    email: 'shopper@example.com',
    phone: '+2348012345678',
    address: '12 Test Street, Lagos'
  },
  items: [{ productId: 1, quantity: 1 }]
};

test('defaults checkout payment to WhatsApp', () => {
  const result = schemas.order.safeParse(order);

  assert.equal(result.success, true);
  assert.equal(result.data.paymentMethod, 'whatsapp');
});

test('rejects payment methods other than WhatsApp', () => {
  const result = schemas.order.safeParse({ ...order, paymentMethod: 'bank' });

  assert.equal(result.success, false);
});
