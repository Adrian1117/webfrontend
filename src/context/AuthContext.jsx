import { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../services/authService';
import { extraerMensajeError } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('odontologico_user');
    return guardado ? JSON.parse(guardado) : null;
  });

  const guardarSesion = useCallback((token, user) => {
    localStorage.setItem('odontologico_token', token);
    localStorage.setItem('odontologico_user', JSON.stringify(user));
    setUsuario(user);
  }, []);

  const login = useCallback(
    async (email, password) => {
      try {
        const { data } = await authService.login(email, password);
        guardarSesion(data.access_token, data.user);
        return { exito: true };
      } catch (error) {
        return { exito: false, mensaje: extraerMensajeError(error) };
      }
    },
    [guardarSesion],
  );

  const registrar = useCallback(
    async (datos) => {
      try {
        const { data } = await authService.register(datos);
        guardarSesion(data.access_token, data.user);
        return { exito: true };
      } catch (error) {
        return { exito: false, mensaje: extraerMensajeError(error) };
      }
    },
    [guardarSesion],
  );

  const logout = useCallback(() => {
    localStorage.removeItem('odontologico_token');
    localStorage.removeItem('odontologico_user');
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
