import { api } from './api';

export const citasService = {
  listar: () => api.get('/citas'),
  obtener: (id) => api.get(`/citas/${id}`),
  crear: (datos) => api.post('/citas', datos),
  actualizar: (id, datos) => api.patch(`/citas/${id}`, datos),
  eliminar: (id) => api.delete(`/citas/${id}`),
  porPaciente: (pacienteId) => api.get(`/citas/paciente/${pacienteId}`),
};
