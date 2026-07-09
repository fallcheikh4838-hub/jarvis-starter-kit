// Client API pour TIJARTI
class APIClient {
  constructor() {
    this.baseURL = CONFIG.API_URL;
    this.headers = { 'Content-Type': 'application/json' };
  }

  getAuthHeaders() {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    const tenantId = localStorage.getItem(CONFIG.STORAGE_KEYS.TENANT_ID);

    return {
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...(tenantId && { 'X-Tenant-ID': tenantId })
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.headers,
        ...this.getAuthHeaders(),
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Gestion erreur 401 (token expiré)
        if (response.status === 401 && !endpoint.includes('/auth/')) {
          // Tenter de rafraîchir le token
          const refreshSuccess = await this.refreshToken();
          if (refreshSuccess) {
            // Retry la requête originale
            return this.request(endpoint, options);
          } else {
            // Déconnecter l'utilisateur
            Auth.logout();
            throw new Error('Session expirée, veuillez vous reconnecter');
          }
        }

        throw new Error(data.message || `Erreur ${response.status}`);
      }

      return data;

    } catch (error) {
      console.error('API Error:', error);

      // Vérifier si hors ligne
      if (!navigator.onLine) {
        UI.showOfflineBanner();
        throw new Error('Vous êtes hors ligne');
      }

      throw error;
    }
  }

  async refreshToken() {
    try {
      const refreshToken = localStorage.getItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) return false;

      const response = await fetch(`${this.baseURL}${CONFIG.ENDPOINTS.AUTH.REFRESH}`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ refresh_token: refreshToken })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, data.data.access_token);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Refresh token error:', error);
      return false;
    }
  }

  // Méthodes HTTP
  get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  patch(endpoint, body) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

// Instance globale
const api = new APIClient();
