import axios from 'axios';

// Cambiar según proyecto:
// 8081 -> Nómada Austral
// 8082 -> AndesDrive
// 8083 -> Pulso Urbano Gym
const PUERTO_BACKEND = 8082;

const apiClient = axios.create({
  baseURL: `http://localhost:${PUERTO_BACKEND}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    let mensajeLegible = 'Error de conexión con el servidor.';

    if (data) {
      if (data.detalles) {
        // Errores de @Valid (MethodArgumentNotValidException)
        mensajeLegible = Object.entries(data.detalles)
          .map(([campo, msg]) => `${campo}: ${msg}`)
          .join(' | ');
      } else if (data.mensaje) {
        // Errores de regla de negocio (RuntimeException)
        mensajeLegible = data.mensaje;
      }
    }

    return Promise.reject(new Error(mensajeLegible));
  }
);

export default apiClient;