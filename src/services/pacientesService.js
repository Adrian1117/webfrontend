import { api } from './api';

export const pacientesService = {
  listar: () => api.get('/pacientes'),
  obtener: (id) => api.get(`/pacientes/${id}`),
  crear: (datos) => api.post('/pacientes', datos),
  actualizar: (id, datos) => api.patch(`/pacientes/${id}`, datos),
  eliminar: (id) => api.delete(`/pacientes/${id}`),
};
