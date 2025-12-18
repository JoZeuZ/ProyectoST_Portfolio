/**
 * API Cliente para servicios del backend
 * Con soporte para caché y gestión optimizada de promesas
 */

// Cache para peticiones GET
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos en ms

// URL base de la API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

/**
 * Transformar un objeto de parámetros en una cadena de consulta URL
 * @param {Object} params - Objeto con los parámetros
 * @returns {String} Cadena de consulta URL
 */
const buildQueryString = (params) => {
  if (!params || Object.keys(params).length === 0) return '';
  
  return '?' + Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
};

/**
 * Crear clave única para la caché basada en la URL y los parámetros
 * @param {String} url - URL de la petición
 * @param {Object} params - Parámetros de la petición
 * @returns {String} Clave para la caché
 */
const getCacheKey = (url, params) => {
  return url + buildQueryString(params);
};

/**
 * Verificar si una entrada de caché es válida
 * @param {Object} cacheEntry - Entrada de la caché
 * @returns {Boolean} Verdadero si la caché es válida
 */
const isCacheValid = (cacheEntry) => {
  return cacheEntry && Date.now() - cacheEntry.timestamp < CACHE_DURATION;
};

/**
 * Cliente base para hacer peticiones HTTP
 */
class ApiClient {
  /**
   * Obtener headers con autenticación si existe token
   * @param {Boolean} isFormData - Si la petición es FormData (no debe incluir Content-Type)
   * @returns {Object} Headers para la petición
   */
  _getHeaders(isFormData = false) {
    const headers = {};
    
    // Solo agregar Content-Type si NO es FormData
    // El navegador lo establecerá automáticamente con el boundary correcto
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    
    const token = localStorage.getItem('accessToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  /**
   * Hacer una petición GET con soporte para caché
   * @param {String} endpoint - Endpoint de la API
   * @param {Object} params - Parámetros para la consulta
   * @param {Boolean} useCache - Si se debe usar la caché
   * @returns {Promise} Promesa con la respuesta
   */
  async get(endpoint, params = {}, useCache = true) {
    const url = `${API_BASE_URL}${endpoint}`;
    const cacheKey = getCacheKey(url, params);
    
    // Intentar obtener de la caché si está habilitada
    if (useCache) {
      const cachedData = cache.get(cacheKey);
      if (isCacheValid(cachedData)) {
        return cachedData.data;
      }
    }
    
    try {
      const response = await fetch(url + buildQueryString(params), {
        method: 'GET',
        headers: this._getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Error en petición: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Guardar en caché si está habilitada
      if (useCache) {
        cache.set(cacheKey, {
          data,
          timestamp: Date.now()
        });
      }
      
      return data;
    } catch (error) {
      console.error(`Error en GET ${endpoint}:`, error);
      throw error;
    }
  }
  
  /**
   * Hacer una petición POST
   * @param {String} endpoint - Endpoint de la API
   * @param {Object|FormData} data - Datos para enviar
   * @returns {Promise} Promesa con la respuesta
   */
  async post(endpoint, data = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Detectar si es FormData
    const isFormData = data instanceof FormData;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this._getHeaders(isFormData),
        // Si es FormData, enviar directamente; si no, hacer JSON.stringify
        body: isFormData ? data : JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`Error en petición: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Limpiar caché relacionada con este endpoint
      this.clearCache(endpoint.split('/')[1] ? `/${endpoint.split('/')[1]}` : endpoint);
      
      return result;
    } catch (error) {
      console.error(`Error en POST ${endpoint}:`, error);
      throw error;
    }
  }
  
  /**
   * Hacer una petición PUT
   * @param {String} endpoint - Endpoint de la API
   * @param {Object} data - Datos para enviar
   * @returns {Promise} Promesa con la respuesta
   */
  async put(endpoint, data = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: this._getHeaders(),
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`Error en petición: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Limpiar caché relacionada con este endpoint
      this.clearCache(endpoint.split('/')[1] ? `/${endpoint.split('/')[1]}` : endpoint);
      
      return result;
    } catch (error) {
      console.error(`Error en PUT ${endpoint}:`, error);
      throw error;
    }
  }
  
  /**
   * Hacer una petición DELETE
   * @param {String} endpoint - Endpoint de la API
   * @returns {Promise} Promesa con la respuesta
   */
  async delete(endpoint) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method: 'DELETE',
        headers: this._getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Error en petición: ${response.status} ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Limpiar caché relacionada con este endpoint
      this.clearCache(endpoint.split('/')[1] ? `/${endpoint.split('/')[1]}` : endpoint);
      
      return result;
    } catch (error) {
      console.error(`Error en DELETE ${endpoint}:`, error);
      throw error;
    }
  }
  
  /**
   * Limpiar entradas específicas o toda la caché
   * @param {String} endpoint - Endpoint específico para limpiar (opcional)
   */
  clearCache(endpoint = null) {
    if (endpoint) {
      const prefix = `${API_BASE_URL}${endpoint}`;
      
      for (const key of cache.keys()) {
        if (key.startsWith(prefix)) {
          cache.delete(key);
        }
      }
    } else {
      cache.clear();
    }
  }
}

// Crear instancia del cliente
const client = new ApiClient();

// Cliente API para servicios
const api = {
  // Métodos HTTP directos (para compatibilidad con componentes admin)
  get: (endpoint, params, useCache) => client.get(endpoint, params, useCache),
  post: (endpoint, data) => client.post(endpoint, data),
  put: (endpoint, data) => client.put(endpoint, data),
  delete: (endpoint) => client.delete(endpoint),
  
  // Servicios (endpoints estructurados)
  servicios: {
    getAll: (params) => client.get('/servicios', params),
    getById: (id) => client.get(`/servicios/${id}`),
    create: (data) => client.post('/servicios', data),
    update: (id, data) => client.put(`/servicios/${id}`, data),
    delete: (id) => client.delete(`/servicios/${id}`),
  },
  
  // Solicitudes (endpoints estructurados)
  solicitudes: {
    getAll: (params) => client.get('/solicitudes', params),
    getById: (id) => client.get(`/solicitudes/${id}`),
    getByCliente: (email) => client.get(`/solicitudes/cliente/${email}`),
    create: (data) => client.post('/solicitudes', data),
    update: (id, data) => client.put(`/solicitudes/${id}`, data),
    updateEstado: (id, estado) => client.put(`/solicitudes/${id}/estado`, { estado }),
    delete: (id) => client.delete(`/solicitudes/${id}`),
  },
  
  // Funciones de utilidad
  utils: {
    clearCache: (endpoint) => client.clearCache(endpoint),
  }
};

export default api;