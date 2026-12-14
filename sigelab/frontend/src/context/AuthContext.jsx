import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { borrarToken, guardarToken, leerToken } from '../api/client';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(Boolean(leerToken()));

  // Si hay un token guardado, lo valida con el servidor al abrir la app
  useEffect(() => {
    if (!leerToken()) return;
    api.get('/auth/me')
      .then(({ data }) => setUsuario(data))
      .catch(() => borrarToken())
      .finally(() => setCargando(false));
  }, []);

  const login = useCallback(async (correo, password) => {
    const { data } = await api.post('/auth/login', { correo, password });
    guardarToken(data.token);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const logout = useCallback(() => {
    borrarToken();
    setUsuario(null);
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
