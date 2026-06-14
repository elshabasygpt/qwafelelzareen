const http = require('http');

async function makeRequest(options, body) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                resolve({ status: res.statusCode, headers: res.headers, body: data });
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function main() {
    try {
        // Step 1: Login as admin
        console.log('Logging in as admin...');
        const loginRes = await makeRequest({
            hostname: '127.0.0.1',
            port: 3000,
            path: '/api/auth/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { username: 'admin', password: '123456' });

        console.log('Login response:', loginRes.status, loginRes.body);

        // Get session cookie
        const cookies = loginRes.headers['set-cookie'];
        if (!cookies) {
            console.log('No session cookie received');
            return;
        }
        const sessionCookie = cookies.find(c => c.includes('connect.sid'));
        console.log('Session cookie:', sessionCookie?.split(';')[0]);

        // Step 2: Create delegate
        console.log('\nCreating delegate...');
        const createRes = await makeRequest({
            hostname: '127.0.0.1',
            port: 3000,
            path: '/api/admin/delegates',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookie': sessionCookie?.split(';')[0]
            }
        }, {
            username: 'delegate1',
            password: '123456',
            fullName: 'محمد أحمد العتيبي',
            nationalId: '1234567890',
            phone: '0501234567',
            branch: 'الرياض',
            commissionRate: 10
        });

        console.log('Create delegate response:', createRes.status, createRes.body);

    } catch (error) {
        console.error('Error:', error);
    }
}

main();
