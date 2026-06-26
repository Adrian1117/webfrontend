import axios from 'axios';

// Todo pasa por el API Gateway (puerto 3000), tal como esta disenado el sistema.
// El gateway reenvia cada peticion al microservicio correspondiente.
const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: GATEWAY_URL,
});

// Adjunta el token JWT guardado en localStorage a cada peticion saliente.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('odontologico_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el token expira o es invalido, el backend responde 401.
// Limpiamos la sesion local y mandamos al usuario al login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('odontologico_token');
      localStorage.removeItem('odontologico_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export function extraerMensajeError(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    'Ocurrio un error inesperado. Verifica que el servidor este disponible.'
  );
}
