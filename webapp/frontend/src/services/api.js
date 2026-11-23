import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const processAPI = {
  getStatus: () => api.get('/processes/status'),
  start: (name) => api.post(`/processes/${name}/start`),
  stop: (name) => api.post(`/processes/${name}/stop`),
  runTest: () => api.post('/processes/test'),
  runOdlDemo: () => api.post('/testing/opendaylight-demo')
};

export const configAPI = {
  get: (program) => api.get(`/config/${program}`),
  update: (program, content) => api.put(`/config/${program}`, { content })
};

export const udmConfigAPI = {
  list: () => api.get('/udm-configs'),
  get: (id) => api.get(`/udm-configs/${id}`),
  update: (id, content) => api.put(`/udm-configs/${id}`, { content })
};

export const workflowAPI = {
  list: () => api.get('/workflows'),
  get: (category, name) => api.get(`/workflows/${category}/${name}`),
  create: (category, name, content) => api.post(`/workflows/${category}`, { name, content }),
  update: (category, name, content) => api.put(`/workflows/${category}/${name}`, { content }),
  delete: (category, name) => api.delete(`/workflows/${category}/${name}`)
};

export const moduleAPI = {
  getHealth: () => api.get('/modules/health')
};

export default api;
