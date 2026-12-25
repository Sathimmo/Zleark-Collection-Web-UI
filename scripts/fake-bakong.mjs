// Local tests only: stands in for the Bakong Open API and always answers "not paid yet".
// Confirm a payment with the dev-only endpoint POST /api/v1/admin/payments/orders/{orderId}/simulate-success.
import { createServer } from 'node:http';

createServer((request, response) => {
  request.resume();
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ responseCode: 1, responseMessage: 'Transaction not found (local stand-in)', errorCode: 1, data: null }));
}).listen(8999, '127.0.0.1');
