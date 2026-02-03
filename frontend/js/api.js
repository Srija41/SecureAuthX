const API_BASE = 'http://localhost:5000/api/v1';

const storage = {
    getToken: () => localStorage.getItem('token'),
    setToken: (token) => localStorage.setItem('token', token),
    getUser: () => JSON.parse(localStorage.getItem('user')),
    setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
    clear: () => localStorage.clear()
};

const api = {
    async request(endpoint, options = {}) {
        const token = storage.getToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers
        };

        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Request failed');
        }

        return data;
    },

    auth: {
        login: (credentials) => api.request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
        register: (details) => api.request('/auth/register', { method: 'POST', body: JSON.stringify(details) })
    },

    tasks: {
        getAll: () => api.request('/tasks'),
        create: (task) => api.request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
        update: (id, updates) => api.request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),
        delete: (id) => api.request(`/tasks/${id}`, { method: 'DELETE' })
    }
};
