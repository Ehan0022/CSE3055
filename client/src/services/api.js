import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Game servisleri
export const gameService = {
    getAll: () => api.get('/games'),
    getById: (id) => api.get(`/games/${id}`),
    create: (data) => api.post('/games', data),
    update: (id, data) => api.put(`/games/${id}`, data),
    delete: (id) => api.delete(`/games/${id}`)
};

// Player servisleri
export const playerService = {
    getAll: () => api.get('/players'),
    getById: (id) => api.get(`/players/${id}`),
    create: (data) => api.post('/players', data),
    update: (id, data) => api.put(`/players/${id}`, data),
    delete: (id) => api.delete(`/players/${id}`)
};

// Item servisleri
export const itemService = {
    getAll: () => api.get('/items'),
    getById: (id) => api.get(`/items/${id}`),
    create: (data) => api.post('/items', data),
    update: (id, data) => api.put(`/items/${id}`, data),
    delete: (id) => api.delete(`/items/${id}`)
};

// InGamePurchase servisleri
export const inGamePurchaseService = {
    getAll: () => api.get('/purchases'),
    getById: (id) => api.get(`/purchases/${id}`),
    create: (data) => api.post('/purchases', data),
    update: (id, data) => api.put(`/purchases/${id}`, data),
    delete: (id) => api.delete(`/purchases/${id}`)
};

// Financial servisleri
export const financialService = {
    getAll: () => api.get('/financials'),
    getById: (id) => api.get(`/financials/${id}`),
    create: (data) => api.post('/financials', data),
    update: (id, data) => api.put(`/financials/${id}`, data),
    delete: (id) => api.delete(`/financials/${id}`)
};

// GameMode servisleri
export const gameModeService = {
    getAll: () => api.get('/gamemodes'),
    getById: (id) => api.get(`/gamemodes/${id}`),
    create: (data) => api.post('/gamemodes', data),
    update: (id, data) => api.put(`/gamemodes/${id}`, data),
    delete: (id) => api.delete(`/gamemodes/${id}`)
};

// Department servisleri
export const departmentService = {
    getAll: () => api.get('/departments'),
    getById: (id) => api.get(`/departments/${id}`),
    create: (data) => api.post('/departments', data),
    update: (id, data) => api.put(`/departments/${id}`, data),
    delete: (id) => api.delete(`/departments/${id}`)
};

// Employee servisleri
export const employeeService = {
    getAll: () => api.get('/employees'),
    getById: (id) => api.get(`/employees/${id}`),
    create: (data) => api.post('/employees', data),
    update: (id, data) => api.put(`/employees/${id}`, data),
    delete: (id) => api.delete(`/employees/${id}`)
};

// Partner servisleri
export const partnerService = {
    getAll: () => api.get('/partners'),
    getById: (id) => api.get(`/partners/${id}`),
    create: (data) => api.post('/partners', data),
    update: (id, data) => api.put(`/partners/${id}`, data),
    delete: (id) => api.delete(`/partners/${id}`)
};

// Invoice servisleri
export const invoiceService = {
    getAll: () => api.get('/invoices'),
    getById: (id) => api.get(`/invoices/${id}`),
    create: (data) => api.post('/invoices', data),
    update: (id, data) => api.put(`/invoices/${id}`, data),
    delete: (id) => api.delete(`/invoices/${id}`)
};

// Error handler
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response) {
            console.error('API Error:', error.response.data);
            throw error.response.data;
        } else if (error.request) {
            console.error('Network Error:', error.request);
            throw new Error('Network error occurred');
        } else {
            console.error('Error:', error.message);
            throw error;
        }
    }
);

export default api;