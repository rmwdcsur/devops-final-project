const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');
const session = require('express-session');

const previousMockDirectoryApi = process.env.MOCK_DIRECTORY_API;
process.env.MOCK_DIRECTORY_API = 'true';
const createApp = require('../src/app');
const { getEmergencyDashboardStats } = require('../src/lib/emergency-dashboard');

const app = createApp({ sessionStore: new session.MemoryStore() });
const server = app.listen(0, '127.0.0.1');

function get(path) {
    const address = server.address();
    return new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${address.port}${path}`, (response) => {
            let body = '';
            response.setEncoding('utf8');
            response.on('data', (chunk) => {
                body += chunk;
            });
            response.on('end', () => resolve({ status: response.statusCode, body }));
        }).on('error', reject);
    });
}

function postJson(path, payload) {
    const address = server.address();
    const body = JSON.stringify(payload);

    return new Promise((resolve, reject) => {
        const request = http.request({
            hostname: '127.0.0.1',
            port: address.port,
            path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body)
            }
        }, (response) => {
            let responseBody = '';
            response.setEncoding('utf8');
            response.on('data', (chunk) => {
                responseBody += chunk;
            });
            response.on('end', () => resolve({
                status: response.statusCode,
                body: JSON.parse(responseBody)
            }));
        });
        request.on('error', reject);
        request.end(body);
    });
}

test('health endpoint responds without requiring database access', async () => {
    const response = await get('/health');

    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(response.body), { status: 'ok' });
});

test('sign-in page renders through the Express application', async () => {
    const response = await get('/signin');

    assert.equal(response.status, 200);
    assert.match(response.body, /Usuario/);
    assert.match(response.body, /Entrar/);
});

test('mock directory API returns synthetic member details and doctors', async () => {
    const memberSearch = await postJson(
        '/BS.Med.Web/api/services/MedApp/CheckoutAppService/SearchMembers',
        {
            LastIndex: 0,
            ResultQuantity: 1,
            SearchByRegistrationNumber: true,
            SearchCriteria: '90001'
        }
    );
    assert.equal(memberSearch.status, 200);
    assert.equal(memberSearch.body.result.members[0].id, 900001);
    assert.equal(memberSearch.body.result.members[0].firstName, 'Socio');

    const missingMember = await postJson(
        '/BS.Med.Web/api/services/MedApp/CheckoutAppService/SearchMembers',
        {
            LastIndex: 0,
            ResultQuantity: 1,
            SearchByRegistrationNumber: true,
            SearchCriteria: '00000'
        }
    );
    assert.deepEqual(missingMember.body.result.members, []);

    const memberDetails = await postJson(
        '/BS.Med.Web/api/services/MedApp/MembersService/GetMember',
        { Id: 900001 }
    );
    assert.deepEqual(memberDetails.body.result, {
        category: 'BPS PASIVOS',
        status: true
    });

    const missingMemberDetails = await postJson(
        '/BS.Med.Web/api/services/MedApp/MembersService/GetMember',
        { Id: -1 }
    );
    assert.equal(missingMemberDetails.status, 404);

    const doctorSearch = await postJson(
        '/BS.Med.Web/api/services/MedApp/StaffService/SearchDoctors',
        {
            LastIndex: 0,
            ResultQuantity: 1,
            SearchByName: true,
            SearchCriteria: 'Ejemplo'
        }
    );
    assert.equal(doctorSearch.status, 200);
    assert.equal(doctorSearch.body.result.doctors[0].id, 970001);
});

test('unavailable emergency API reports missing stats without taking down the app', async () => {
    const previousFetch = global.fetch;
    const previousConsoleError = console.error;
    global.fetch = async () => {
        throw new Error('test API unavailable');
    };
    console.error = () => {};

    try {
        const stats = await getEmergencyDashboardStats();

        assert.deepEqual(stats, { emergencyStatsUnavailable: true });
        const healthResponse = await get('/health');
        assert.equal(healthResponse.status, 200);
    } finally {
        global.fetch = previousFetch;
        console.error = previousConsoleError;
    }
});

test('production app refuses to start without a session secret', () => {
    const previousNodeEnv = process.env.NODE_ENV;
    const previousSessionSecret = process.env.SESSION_SECRET;

    try {
        process.env.NODE_ENV = 'production';
        delete process.env.SESSION_SECRET;
        assert.throws(() => createApp(), /SESSION_SECRET must be set in production/);
    } finally {
        if (previousNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = previousNodeEnv;
        }
        if (previousSessionSecret === undefined) {
            delete process.env.SESSION_SECRET;
        } else {
            process.env.SESSION_SECRET = previousSessionSecret;
        }
    }
});

test.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    if (previousMockDirectoryApi === undefined) {
        delete process.env.MOCK_DIRECTORY_API;
    } else {
        process.env.MOCK_DIRECTORY_API = previousMockDirectoryApi;
    }
});
