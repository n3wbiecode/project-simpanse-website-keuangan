// Debug utility for Sistem Keuangan
class DebugUtil {
    constructor() {
        this.API_BASE = "https://website-keuangan.onrender.com";
        this.logs = [];
        this.isDebugMode = localStorage.getItem('debugMode') === 'true';
    }

    // Enable debug mode
    enableDebug() {
        this.isDebugMode = true;
        localStorage.setItem('debugMode', 'true');
        this.log('Debug mode enabled', 'info');
    }

    // Disable debug mode
    disableDebug() {
        this.isDebugMode = false;
        localStorage.setItem('debugMode', 'false');
        this.log('Debug mode disabled', 'info');
    }

    // Log message
    log(message, type = 'info') {
        if (!this.isDebugMode) return;
        
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = {
            timestamp,
            message,
            type
        };
        
        this.logs.push(logEntry);
        console.log(`[${timestamp}] [${type.toUpperCase()}] ${message}`);
        
        // Also show in UI if debug panel exists
        this.showInUI(logEntry);
    }

    // Show log in UI
    showInUI(logEntry) {
        const debugPanel = document.getElementById('debugPanel');
        if (debugPanel) {
            const logElement = document.createElement('div');
            logElement.className = `debug-log debug-${logEntry.type}`;
            logElement.innerHTML = `
                <span class="debug-time">[${logEntry.timestamp}]</span>
                <span class="debug-message">${logEntry.message}</span>
            `;
            debugPanel.appendChild(logElement);
            debugPanel.scrollTop = debugPanel.scrollHeight;
        }
    }

    // Check authentication status
    checkAuth() {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const role = localStorage.getItem('role');
        
        this.log(`Auth check - Token: ${token ? 'Present' : 'Missing'}, UserID: ${userId || 'Missing'}, Role: ${role || 'Missing'}`, 'info');
        
        return {
            isAuthenticated: !!token,
            token,
            userId,
            role
        };
    }

    // Test API endpoint
    async testEndpoint(endpoint, options = {}) {
        const startTime = Date.now();
        
        try {
            const url = endpoint.startsWith('http') ? endpoint : `${this.API_BASE}${endpoint}`;
            this.log(`Testing endpoint: ${options.method || 'GET'} ${url}`, 'info');
            
            const fetchOptions = {
                method: options.method || 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            };

            // Add auth token if available
            const token = localStorage.getItem('token');
            if (token && !options.skipAuth) {
                fetchOptions.headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(url, fetchOptions);
            const time = Date.now() - startTime;
            
            let responseData;
            try {
                responseData = await response.json();
            } catch {
                responseData = await response.text();
            }

            const result = {
                success: response.ok,
                status: response.status,
                statusText: response.statusText,
                data: responseData,
                time,
                url
            };

            if (response.ok) {
                this.log(`✅ ${url} - ${response.status} (${time}ms)`, 'success');
            } else {
                this.log(`❌ ${url} - ${response.status} ${response.statusText} (${time}ms)`, 'error');
                this.log(`Response: ${JSON.stringify(responseData)}`, 'error');
            }

            return result;
        } catch (error) {
            const time = Date.now() - startTime;
            this.log(`❌ ${endpoint} - Network Error: ${error.message} (${time}ms)`, 'error');
            return {
                success: false,
                error: error.message,
                time,
                url: endpoint
            };
        }
    }

    // Test all critical endpoints
    async testAllEndpoints() {
        this.log('Starting comprehensive endpoint test...', 'info');
        
        const endpoints = [
            { path: '/api/user/me', method: 'GET', name: 'User Profile' },
            { path: '/api/user/users', method: 'GET', name: 'User List' },
            { path: '/api/anggaran', method: 'GET', name: 'Anggaran List' },
            { path: '/api/anggaran/statistik/dashboard', method: 'GET', name: 'Dashboard Stats' },
            { path: '/api/anggaran/laporan/rekap', method: 'GET', name: 'Rekap Report' },
            { path: '/api/auth/login', method: 'POST', name: 'Login', skipAuth: true }
        ];

        const results = [];
        
        for (const endpoint of endpoints) {
            const result = await this.testEndpoint(endpoint.path, {
                method: endpoint.method,
                skipAuth: endpoint.skipAuth
            });
            results.push({
                name: endpoint.name,
                ...result
            });
        }

        this.log('Endpoint test completed', 'info');
        return results;
    }

    // Check localStorage data
    checkLocalStorage() {
        const data = {
            token: localStorage.getItem('token'),
            userId: localStorage.getItem('userId'),
            username: localStorage.getItem('username'),
            role: localStorage.getItem('role'),
            nama: localStorage.getItem('nama')
        };
        
        this.log('LocalStorage data:', 'info');
        Object.entries(data).forEach(([key, value]) => {
            this.log(`  ${key}: ${value || 'null'}`, 'info');
        });
        
        return data;
    }

    // Validate token format
    validateToken() {
        const token = localStorage.getItem('token');
        if (!token) {
            this.log('No token found', 'error');
            return false;
        }

        // Check if token looks like a JWT
        const parts = token.split('.');
        if (parts.length !== 3) {
            this.log('Token format invalid (not JWT)', 'error');
            return false;
        }

        try {
            // Try to decode the payload
            const payload = JSON.parse(atob(parts[1]));
            const now = Math.floor(Date.now() / 1000);
            
            if (payload.exp && payload.exp < now) {
                this.log('Token has expired', 'error');
                return false;
            }
            
            this.log('Token appears valid', 'success');
            this.log(`Token payload: ${JSON.stringify(payload)}`, 'info');
            return true;
        } catch (error) {
            this.log(`Token decode error: ${error.message}`, 'error');
            return false;
        }
    }

    // Create debug panel in current page
    createDebugPanel() {
        if (document.getElementById('debugPanel')) return;
        
        const panel = document.createElement('div');
        panel.id = 'debugPanel';
        panel.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 400px;
            height: 300px;
            background: #fff;
            border: 2px solid #007bff;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            z-index: 9999;
            font-family: monospace;
            font-size: 12px;
            overflow: hidden;
        `;
        
        const header = document.createElement('div');
        header.style.cssText = `
            background: #007bff;
            color: #fff;
            padding: 8px 12px;
            font-weight: bold;
            cursor: move;
            display: flex;
            justify-content: space-between;
            align-items: center;
        `;
        header.innerHTML = `
            <span>🐛 Debug Panel</span>
            <button onclick="document.getElementById('debugPanel').remove()" style="background: none; border: none; color: #fff; cursor: pointer;">✕</button>
        `;
        
        const content = document.createElement('div');
        content.style.cssText = `
            height: calc(100% - 40px);
            overflow-y: auto;
            padding: 8px;
            background: #f8f9fa;
        `;
        
        panel.appendChild(header);
        panel.appendChild(content);
        document.body.appendChild(panel);
        
        // Make panel draggable
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;
        
        header.addEventListener('mousedown', (e) => {
            isDragging = true;
            initialX = e.clientX - panel.offsetLeft;
            initialY = e.clientY - panel.offsetTop;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                panel.style.left = currentX + 'px';
                panel.style.top = currentY + 'px';
            }
        });
        
        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    }

    // Quick diagnostic
    async quickDiagnostic() {
        this.log('=== QUICK DIAGNOSTIC START ===', 'info');
        
        // Check localStorage
        this.checkLocalStorage();
        
        // Check auth
        const auth = this.checkAuth();
        
        // Validate token
        if (auth.isAuthenticated) {
            this.validateToken();
        }
        
        // Test critical endpoints
        await this.testEndpoint('/api/user/me');
        
        this.log('=== QUICK DIAGNOSTIC END ===', 'info');
    }

    // Get all logs
    getLogs() {
        return this.logs;
    }

    // Clear logs
    clearLogs() {
        this.logs = [];
        const debugPanel = document.getElementById('debugPanel');
        if (debugPanel) {
            debugPanel.innerHTML = '';
        }
    }
}

// Create global debug instance
window.debugUtil = new DebugUtil();

// Auto-enable debug if URL has debug parameter
if (window.location.search.includes('debug=true')) {
    window.debugUtil.enableDebug();
    window.debugUtil.createDebugPanel();
    window.debugUtil.quickDiagnostic();
}

// Add debug commands to console
console.log('🐛 Debug utility loaded. Available commands:');
console.log('  debugUtil.enableDebug() - Enable debug mode');
console.log('  debugUtil.disableDebug() - Disable debug mode');
console.log('  debugUtil.quickDiagnostic() - Run quick diagnostic');
console.log('  debugUtil.testAllEndpoints() - Test all endpoints');
console.log('  debugUtil.createDebugPanel() - Create debug panel');
console.log('  debugUtil.checkAuth() - Check authentication');
console.log('  debugUtil.validateToken() - Validate JWT token'); 