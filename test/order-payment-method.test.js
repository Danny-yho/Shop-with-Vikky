const test = require('node:test');
const assert = require('node:assert/strict');
const schemas = require('../server/utils/schemas');

const order = {
  customer: {
    fullName: 'Test Shopper',
    email: 'shopper@example.com',
    phone: '+2348012345678',
    address: '12 Test Street, Lagos',
    city: 'Lagos',
    state: 'Lagos'
  },
  items: [{ productId: 1, quantity: 1 }]
};

test('defaults checkout payment to bank transfer and allows an omitted email', () => {
  const orderWithoutEmail = {
    ...order,
    customer: { ...order.customer, email: undefined }
  };
  const result = schemas.order.safeParse(orderWithoutEmail);

  assert.equal(result.success, true);
  assert.equal(result.data.paymentMethod, 'bank_transfer');
  assert.equal(result.data.customer.email, '');
});

test('rejects payment methods other than bank transfer', () => {
  const result = schemas.order.safeParse({
    ...order,
    paymentMethod: 'whatsapp'
  });

  assert.equal(result.success, false);
});

test('requires city and state for checkout delivery details', () => {
  const result = schemas.order.safeParse({
    ...order,
    customer: {
      fullName: 'Test Shopper',
      phone: '+2348012345678',
      address: '12 Test Street'
    }
  });

  assert.equal(result.success, false);
});
