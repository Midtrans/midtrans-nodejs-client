'use strict';

const expect = require('chai').expect;
const Transaction = require('../lib/transaction');

const baseUrl = 'https://api.sandbox.midtrans.com';

function transactionWithCapturedCalls() {
  const calls = [];
  const parent = {
    apiConfig: {
      getCoreApiBaseUrl: () => baseUrl,
      get: () => ({ serverKey: 'SB-Mid-server-test' }),
    },
    httpClient: {
      request: (method, serverKey, url, body) => {
        calls.push({ method, serverKey, url, body });
        return Promise.resolve({ status_code: '200' });
      },
    },
  };
  return { transaction: new Transaction(parent), calls };
}

describe('Transaction order id URL encoding', () => {
  const orderId = '00561/05/ADI-IL/24JKT';
  const encodedOrderId = '00561%2F05%2FADI-IL%2F24JKT';
  const methods = [
    ['status', 'status'],
    ['statusb2b', 'status/b2b'],
    ['approve', 'approve'],
    ['deny', 'deny'],
    ['cancel', 'cancel'],
    ['expire', 'expire'],
    ['refund', 'refund'],
    ['refundDirect', 'refund/online/direct'],
  ];

  for (const [method, path] of methods) {
    it(`${method} keeps the order id in one path segment`, async () => {
      const { transaction, calls } = transactionWithCapturedCalls();

      await transaction[method](orderId, {});

      expect(calls[0].url).to.equal(
        `${baseUrl}/v2/${encodedOrderId}/${path}`
      );
    });
  }
});
