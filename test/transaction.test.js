'use strict';

const expect = require('chai').expect;
const Transaction = require('./../lib/transaction');

describe('Transaction.notification()', () => {
  it('does not call status() when notification JSON string is invalid', () => {
    let statusCalled = false;
    const mockParent = {
      apiConfig: {
        getCoreApiBaseUrl: () => 'https://api.sandbox.midtrans.com',
        get: () => ({ serverKey: 'test-server-key' }),
      },
      httpClient: {
        request: () => {
          statusCalled = true;
          return Promise.resolve({});
        },
      },
    };
    const transaction = new Transaction(mockParent);

    return transaction.notification('{invalid-json').then(
      () => {
        throw new Error('Expected notification() to reject on invalid JSON');
      },
      (err) => {
        expect(err.message).to.include('fail to parse');
        expect(statusCalled).to.be.false;
      }
    );
  });

  it('still requests the transaction status for a valid JSON notification', async () => {
    const requests = [];
    const transaction = new Transaction({
      apiConfig: {
        getCoreApiBaseUrl: () => 'https://example.invalid',
        get: () => ({ serverKey: 'test-server-key' }),
      },
      httpClient: {
        request: (method, serverKey, url) => {
          requests.push({ method, url });
          return Promise.resolve({ transaction_status: 'pending' });
        },
      },
    });

    const result = await transaction.notification(JSON.stringify({ transaction_id: 'order-1' }));
    expect(result).to.deep.equal({ transaction_status: 'pending' });
    expect(requests).to.deep.equal([
      { method: 'get', url: 'https://example.invalid/v2/order-1/status' },
    ]);
  });
});
