import { api } from './api';

export const historialService = {
  porPaciente: (pacienteId) => api.get(`/historial/paciente/${pacienteId}`),
  crear: (datos) => api.post('/historial', datos),
};
