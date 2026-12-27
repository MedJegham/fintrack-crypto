import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

// Instance Axios unique : l'adresse de l'API est écrite à un seul endroit
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Avant chaque requête : ajoute le jeton dans l'en-tête Authorization
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Après chaque réponse : un 401 veut dire que la session n'est plus valide.
// On vide la session, puis ProtectedRoute renvoie vers /login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

// Message à afficher : celui de l'API, sinon un message général
export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Impossible de contacter le serveur';

export default api;
