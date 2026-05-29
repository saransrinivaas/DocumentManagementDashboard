const test = require('node:test');
const assert = require('node:assert');

const API_BASE = 'http://localhost:5000';

test('SWS Backend API Testing Suite', async (t) => {

  // 1. Health Check Endpoint Test
  await t.test('GET /api/health - Verification of backend online status', async () => {
    try {
      const res = await fetch(`${API_BASE}/api/health`);
      assert.strictEqual(res.status, 200, 'Health check should respond with a 200 OK status.');
      
      const data = await res.json();
      assert.strictEqual(data.status, 'OK', 'Response status property should equal "OK".');
      assert.strictEqual(data.message, 'SWS API Server running.', 'Response message should match expected server string.');
      console.log('✔ GET /api/health passed.');
    } catch (err) {
      assert.fail(`Backend server is not running on ${API_BASE}. Run node server.js first! Error: ${err.message}`);
    }
  });

  // 2. Fetch Document List Endpoint Test
  await t.test('GET /api/documents - Retrieve document library array', async () => {
    const res = await fetch(`${API_BASE}/api/documents`);
    assert.strictEqual(res.status, 200, 'Document list endpoint should respond with a 200 OK status.');
    
    const docs = await res.json();
    assert.ok(Array.isArray(docs), 'Response payload should be a valid JSON array.');
    console.log(`✔ GET /api/documents passed. Total documents found: ${docs.length}`);
  });

  // 3. Edge Case: Empty Upload (No File Attached)
  await t.test('POST /api/documents - Reject empty upload attempt with 400 Bad Request', async () => {
    const res = await fetch(`${API_BASE}/api/documents`, {
      method: 'POST'
      // No multipart form data attached
    });
    
    assert.strictEqual(res.status, 400, 'Empty upload should be rejected with a 400 status.');
    const data = await res.json();
    assert.strictEqual(data.error, 'No file received.', 'Error message should explicitly specify "No file received."');
    console.log('✔ POST /api/documents empty upload edge case passed.');
  });

  // 4. Edge Case: Invalid Mongo ID Download
  await t.test('GET /api/documents/:id/download - Invalid Mongo ID returns 404 Not Found', async () => {
    const fakeId = '6a1959f05652dd76970e681b'; // ID not present in DB
    const res = await fetch(`${API_BASE}/api/documents/${fakeId}/download`);
    
    assert.strictEqual(res.status, 404, 'Downloading non-existent document ID should return 404.');
    const data = await res.json();
    assert.strictEqual(data.error, 'Document not found.', 'Error response should indicate "Document not found."');
    console.log('✔ GET /api/documents/:id/download 404 edge case passed.');
  });

  // 5. Edge Case: Invalid Delete Attempt
  await t.test('DELETE /api/documents/:id - Deleting non-existent ID returns 404 Not Found', async () => {
    const fakeId = '6a1959f05652dd76970e681b'; // ID not present in DB
    const res = await fetch(`${API_BASE}/api/documents/${fakeId}`, {
      method: 'DELETE'
    });
    
    assert.strictEqual(res.status, 404, 'Deleting non-existent ID should return 404 status.');
    const data = await res.json();
    assert.strictEqual(data.error, 'Document not found.', 'Error response should specify "Document not found."');
    console.log('✔ DELETE /api/documents/:id 404 edge case passed.');
  });
});
