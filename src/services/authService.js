import { api } from './api';

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),

  register: (datos) => api.post('/auth/register', datos),

  perfil: () => api.get('/auth/profile'),
};
