// Debug Console Script for Sistem Keuangan
// Copy and paste this entire script into browser console to debug API issues

(function() {
    console.log('🔍 Debug Console Script Loaded');
    console.log('Available commands:');
    console.log('  debug.checkAuth() - Check authentication status');
    console.log('  debug.testAPI() - Test /api/user/me endpoint');
    console.log('  debug.testAll() - Test all endpoints');
    console.log('  debug.showStorage() - Show localStorage data');
    console.log('  debug.clearStorage() - Clear localStorage');
    console.log('  debug.testLogin() - Test login with user credentials');
    console.log('  debug.createUser() - Create test user');
    console.log('  debug.quickFix() - Run quick diagnostic');

    window.debug = {
        API_BASE: "https://website-keuangan.onrender.com",
        
        log: function(message, type = 'info') {
            const timestamp = new Date().toLocaleTimeString();
            const color = type === 'success' ? 'green' : 
                         type === 'error' ? 'red' : 
                         type === 'warning' ? 'orange' : 'blue';
            console.log(`%c[${timestamp}] ${message}`, `color: ${color}; font-weight: bold;`);
        },

        checkAuth: function() {
            this.log('=== AUTHENTICATION CHECK ===', 'info');
            
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');
            const username = localStorage.getItem('username');
            const role = localStorage.getItem('role');
            const nama = localStorage.getItem('nama');
            
            console.table({
                'Token': token ? 'Present' : 'Missing',
                'User ID': userId || 'Missing',
                'Username': username || 'Missing',
                'Role': role || 'Missing',
                'Nama': nama || 'Missing'
            });
            
            if (token) {
                try {
                    const parts = token.split('.');
                    if (parts.length === 3) {
                        const payload = JSON.parse(atob(parts[1]));
                        const now = Math.floor(Date.now() / 1000);
                        const isValid = !payload.exp || payload.exp > now;
                        
                        console.log('Token Details:', {
                            'Format': 'Valid JWT',
                            'Expired': isValid ? 'No' : 'Yes',
                            'Payload': payload
                        });
                        
                        this.log('Token validation successful', 'success');
                    } else {
                        this.log('Token format invalid (not JWT)', 'error');
                    }
                } catch (error) {
                    this.log(`Token decode error: ${error.message}`, 'error');
                }
            } else {
                this.log('No token found - user not authenticated', 'warning');
            }
        },

        testAPI: async function() {
            this.log('=== TESTING /api/user/me ===', 'info');
            
            const token = localStorage.getItem('token');
            if (!token) {
                this.log('No token found - cannot test API', 'error');
                return;
            }
            
            try {
                const startTime = Date.now();
                const response = await fetch(`${this.API_BASE}/api/user/me`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });
                const time = Date.now() - startTime;
                
                console.log('API Response:', {
                    'Status': response.status,
                    'Status Text': response.statusText,
                    'Time': `${time}ms`,
                    'OK': response.ok
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('Response Data:', data);
                    this.log('API test successful', 'success');
                } else {
                    const errorText = await response.text();
                    console.log('Error Response:', errorText);
                    this.log(`API test failed: ${response.status} ${response.statusText}`, 'error');
                }
            } catch (error) {
                this.log(`Network error: ${error.message}`, 'error');
            }
        },

        testAll: async function() {
            this.log('=== TESTING ALL ENDPOINTS ===', 'info');
            
            const endpoints = [
                { path: '/api/user/me', name: 'User Profile' },
                { path: '/api/user/users', name: 'User List' },
                { path: '/api/anggaran', name: 'Anggaran List' },
                { path: '/api/anggaran/statistik/dashboard', name: 'Dashboard Stats' },
                { path: '/api/anggaran/laporan/rekap', name: 'Rekap Report' },
                { path: '/api/auth/login', name: 'Login' }
            ];
            
            const results = [];
            
            for (const endpoint of endpoints) {
                const result = await this.testEndpoint(endpoint);
                results.push({
                    'Endpoint': endpoint.name,
                    'Path': endpoint.path,
                    'Status': result.status,
                    'Code': result.statusCode,
                    'Time': `${result.time}ms`,
                    'Message': result.message
                });
            }
            
            console.table(results);
            this.log('All endpoints test completed', 'info');
        },

        testEndpoint: async function(endpoint) {
            const startTime = Date.now();
            
            try {
                const url = `${this.API_BASE}${endpoint.path}`;
                const options = {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                };
                
                if (endpoint.path !== '/api/auth/login') {
                    const token = localStorage.getItem('token');
                    if (token) {
                        options.headers['Authorization'] = `Bearer ${token}`;
                    } else {
                        return {
                            status: 'warning',
                            statusCode: '401',
                            message: 'No token provided',
                            time: Date.now() - startTime
                        };
                    }
                }
                
                const response = await fetch(url, options);
                const time = Date.now() - startTime;
                
                if (response.ok) {
                    return {
                        status: 'success',
                        statusCode: response.status,
                        message: 'OK',
                        time
                    };
                } else if (response.status === 401) {
                    return {
                        status: 'warning',
                        statusCode: response.status,
                        message: 'Unauthorized',
                        time
                    };
                } else if (response.status === 403) {
                    return {
                        status: 'warning',
                        statusCode: response.status,
                        message: 'Forbidden (Role access)',
                        time
                    };
                } else if (response.status === 404) {
                    return {
                        status: 'error',
                        statusCode: response.status,
                        message: 'Not Found',
                        time
                    };
                } else {
                    return {
                        status: 'error',
                        statusCode: response.status,
                        message: response.statusText,
                        time
                    };
                }
            } catch (error) {
                return {
                    status: 'error',
                    statusCode: 'NETWORK',
                    message: error.message,
                    time: Date.now() - startTime
                };
            }
        },

        showStorage: function() {
            this.log('=== LOCALSTORAGE DATA ===', 'info');
            
            const data = {
                token: localStorage.getItem('token'),
                userId: localStorage.getItem('userId'),
                username: localStorage.getItem('username'),
                role: localStorage.getItem('role'),
                nama: localStorage.getItem('nama')
            };
            
            console.table(data);
        },

        clearStorage: function() {
            localStorage.clear();
            this.log('LocalStorage cleared', 'warning');
            console.log('Please refresh the page after clearing storage');
        },

        testLogin: async function() {
            this.log('=== TESTING LOGIN ===', 'info');
            
            try {
                const response = await fetch(`${this.API_BASE}/api/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        username: 'user',
                        password: 'user123'
                    })
                });
                
                const data = await response.json();
                
                console.log('Login Response:', {
                    'Status': response.status,
                    'OK': response.ok,
                    'Data': data
                });
                
                if (response.ok) {
                    this.log('Login test successful', 'success');
                } else {
                    this.log(`Login test failed: ${data.message || data.error}`, 'error');
                }
            } catch (error) {
                this.log(`Login test error: ${error.message}`, 'error');
            }
        },

        createUser: async function() {
            this.log('=== CREATING TEST USER ===', 'info');
            
            try {
                const response = await fetch(`${this.API_BASE}/api/auth/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        username: 'testuser',
                        password: 'test123',
                        nama: 'Test User',
                        role: 'user'
                    })
                });
                
                const data = await response.json();
                
                console.log('Create User Response:', {
                    'Status': response.status,
                    'OK': response.ok,
                    'Data': data
                });
                
                if (response.ok) {
                    this.log('Test user created successfully', 'success');
                    console.log('Credentials: username=testuser, password=test123');
                } else {
                    this.log(`Failed to create test user: ${data.message}`, 'error');
                }
            } catch (error) {
                this.log(`Error creating test user: ${error.message}`, 'error');
            }
        },

        quickFix: function() {
            this.log('=== QUICK DIAGNOSTIC ===', 'info');
            
            // Check authentication
            this.checkAuth();
            
            // Show storage
            this.showStorage();
            
            // Test API if token exists
            const token = localStorage.getItem('token');
            if (token) {
                setTimeout(() => this.testAPI(), 1000);
            } else {
                this.log('No token found - run debug.testLogin() to test login', 'warning');
            }
        }
    };

    // Auto-run quick diagnostic
    setTimeout(() => {
        console.log('🔍 Running auto-diagnostic...');
        debug.quickFix();
    }, 500);

})(); 