import axios from 'axios';

// sessionStorage: la sesión se cierra al cerrar la pestaña (los laboratorios usan PCs compartidos)
const TOKEN_KEY = 'sigelab_token';
export const guardarToken = (t) => sessionStorage.setItem(TOKEN_KEY, t);
export const leerToken = () => sessionStorage.getItem(TOKEN_KEY);
export const borrarToken = () => sessionStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

api.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !esLogin) {
      borrarToken();
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Mensaje legible para mostrar al usuario
export const mensajeError = (e) =>
  e.response?.data?.error || (e.request ? 'No hay conexión con el servidor' : 'Ocurrió un error inesperado');

export default api;
