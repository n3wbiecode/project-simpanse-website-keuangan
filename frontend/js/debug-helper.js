// Debug Helper for Sistem Keuangan
// Include this script in any page to enable debugging

class DebugHelper {
    constructor() {
        this.API_BASE = "https://website-keuangan.onrender.com";
        this.logs = [];
        this.isEnabled = false;
        this.init();
    }

    init() {
        // Enable debug if URL has debug parameter
        if (window.location.search.includes('debug=true')) {
            this.enable();
        }
        
        // Add debug button to page
        this.addDebugButton();
    }

    enable() {
        this.isEnabled = true;
        this.log('Debug mode enabled', 'info');
        this.createDebugPanel();
        this.runDiagnostic();
    }

    disable() {
        this.isEnabled = false;
        this.log('Debug mode disabled', 'info');
        const panel = document.getElementById('debugPanel');
        if (panel) panel.remove();
    }

    log(message, type = 'info') {
        if (!this.isEnabled) return;
        
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = { timestamp, message, type };
        this.logs.push(logEntry);
        
        console.log(`[${timestamp}] [${type.toUpperCase()}] ${message}`);
        this.showInPanel(logEntry);
    }

    showInPanel(logEntry) {
        const panel = document.getElementById('debugPanel');
        if (!panel) return;
        
        const content = panel.querySelector('.debug-content');
        if (!content) return;
        
        const logElement = document.createElement('div');
        logElement.className = `debug-log debug-${logEntry.type}`;
        logElement.innerHTML = `
            <span class="debug-time">[${logEntry.timestamp}]</span>
            <span class="debug-message">${logEntry.message}</span>
        `;
        content.appendChild(logElement);
        content.scrollTop = content.scrollHeight;
    }

    addDebugButton() {
        const button = document.createElement('button');
        button.innerHTML = '🐛 Debug';
        button.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            padding: 8px 12px;
            cursor: pointer;
            font-size: 12px;
        `;
        button.onclick = () => this.enable();
        document.body.appendChild(button);
    }

    createDebugPanel() {
        if (document.getElementById('debugPanel')) return;
        
        const panel = document.createElement('div');
        panel.id = 'debugPanel';
        panel.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 450px;
            height: 350px;
            background: white;
            border: 2px solid #007bff;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            z-index: 9999;
            font-family: monospace;
            font-size: 11px;
            overflow: hidden;
        `;
        
        panel.innerHTML = `
            <div class="debug-header" style="
                background: #007bff;
                color: white;
                padding: 8px 12px;
                font-weight: bold;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <span>🐛 Debug Panel</span>
                <div>
                    <button onclick="debugHelper.runDiagnostic()" style="background: #28a745; border: none; color: white; padding: 4px 8px; border-radius: 3px; margin-right: 5px; cursor: pointer;">Test</button>
                    <button onclick="debugHelper.clearLogs()" style="background: #ffc107; border: none; color: white; padding: 4px 8px; border-radius: 3px; margin-right: 5px; cursor: pointer;">Clear</button>
                    <button onclick="debugHelper.disable()" style="background: #dc3545; border: none; color: white; padding: 4px 8px; border-radius: 3px; cursor: pointer;">✕</button>
                </div>
            </div>
            <div class="debug-content" style="
                height: calc(100% - 40px);
                overflow-y: auto;
                padding: 8px;
                background: #f8f9fa;
            "></div>
        `;
        
        document.body.appendChild(panel);
    }

    async runDiagnostic() {
        this.log('=== DIAGNOSTIC START ===', 'info');
        
        // Check localStorage
        this.checkLocalStorage();
        
        // Check authentication
        this.checkAuthentication();
        
        // Test API endpoints
        await this.testEndpoints();
        
        this.log('=== DIAGNOSTIC END ===', 'info');
    }

    checkLocalStorage() {
        this.log('Checking localStorage...', 'info');
        
        const data = {
            token: localStorage.getItem('token'),
            userId: localStorage.getItem('userId'),
            username: localStorage.getItem('username'),
            role: localStorage.getItem('role'),
            nama: localStorage.getItem('nama')
        };
        
        Object.entries(data).forEach(([key, value]) => {
            if (value) {
                this.log(`✅ ${key}: ${value}`, 'success');
            } else {
                this.log(`❌ ${key}: missing`, 'error');
            }
        });
    }

    checkAuthentication() {
        this.log('Checking authentication...', 'info');
        
        const token = localStorage.getItem('token');
        if (!token) {
            this.log('❌ No token found - User not authenticated', 'error');
            return false;
        }
        
        this.log('✅ Token found', 'success');
        
        // Validate token format
        const parts = token.split('.');
        if (parts.length !== 3) {
            this.log('❌ Token format invalid (not JWT)', 'error');
            return false;
        }
        
        try {
            const payload = JSON.parse(atob(parts[1]));
            const now = Math.floor(Date.now() / 1000);
            
            if (payload.exp && payload.exp < now) {
                this.log('❌ Token has expired', 'error');
                return false;
            }
            
            this.log('✅ Token appears valid', 'success');
            this.log(`Token payload: ${JSON.stringify(payload)}`, 'info');
            return true;
        } catch (error) {
            this.log(`❌ Token decode error: ${error.message}`, 'error');
            return false;
        }
    }

    async testEndpoints() {
        this.log('Testing API endpoints...', 'info');
        
        const endpoints = [
            { path: '/api/user/me', name: 'User Profile', auth: true },
            { path: '/api/user/users', name: 'User List', auth: true },
            { path: '/api/anggaran', name: 'Anggaran List', auth: true },
            { path: '/api/anggaran/statistik/dashboard', name: 'Dashboard Stats', auth: true },
            { path: '/api/anggaran/laporan/rekap', name: 'Rekap Report', auth: true }
        ];
        
        for (const endpoint of endpoints) {
            await this.testEndpoint(endpoint);
        }
    }

    async testEndpoint(endpoint) {
        const startTime = Date.now();
        
        try {
            const url = `${this.API_BASE}${endpoint.path}`;
            this.log(`Testing ${endpoint.name}: ${url}`, 'info');
            
            const options = {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            
            if (endpoint.auth) {
                const token = localStorage.getItem('token');
                if (token) {
                    options.headers['Authorization'] = `Bearer ${token}`;
                } else {
                    this.log(`❌ ${endpoint.name}: No token for auth endpoint`, 'error');
                    return;
                }
            }
            
            const response = await fetch(url, options);
            const time = Date.now() - startTime;
            
            if (response.ok) {
                this.log(`✅ ${endpoint.name}: ${response.status} (${time}ms)`, 'success');
            } else if (response.status === 401) {
                this.log(`⚠️ ${endpoint.name}: Unauthorized (${time}ms)`, 'warning');
            } else if (response.status === 403) {
                this.log(`⚠️ ${endpoint.name}: Forbidden - Role access (${time}ms)`, 'warning');
            } else if (response.status === 404) {
                this.log(`❌ ${endpoint.name}: Not Found (${time}ms)`, 'error');
            } else {
                this.log(`❌ ${endpoint.name}: ${response.status} ${response.statusText} (${time}ms)`, 'error');
            }
            
        } catch (error) {
            this.log(`❌ ${endpoint.name}: Network Error - ${error.message}`, 'error');
        }
    }

    clearLogs() {
        this.logs = [];
        const panel = document.getElementById('debugPanel');
        if (panel) {
            const content = panel.querySelector('.debug-content');
            if (content) content.innerHTML = '';
        }
    }

    getLogs() {
        return this.logs;
    }
}

// Create global debug helper instance
window.debugHelper = new DebugHelper();

// Add to console for easy access
console.log('🐛 Debug Helper loaded!');
console.log('Use debugHelper.enable() to start debugging');
console.log('Or add ?debug=true to URL'); 