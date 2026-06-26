import { api } from './api';

export const dashboardService = {
  resumen: () => api.get('/dashboard/resumen'),
};

export const chatbotService = {
  enviarMensaje: (mensaje) => api.post('/chatbot/mensaje', { mensaje }),
};
