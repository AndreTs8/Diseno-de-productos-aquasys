import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8081/api', // Esta es la dirección de tu Backend
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;