// Gestion de l'authentification
const Auth = {
  async login(email, password) {
    try {
      const data = await api.post(CONFIG.ENDPOINTS.AUTH.LOGIN, { email, password });

      if (data.success) {
        // Stocker les tokens et infos user
        localStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, data.data.tokens.access_token);
        localStorage.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, data.data.tokens.refresh_token);
        localStorage.setItem(CONFIG.STORAGE_KEYS.TENANT_ID, data.data.user.tenantMemberships[0].tenant_id);
        localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(data.data.user));

        return { success: true, data: data.data };
      }

      return { success: false, error: data.message };

    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async register(userData) {
    try {
      const data = await api.post(CONFIG.ENDPOINTS.AUTH.REGISTER, userData);

      if (data.success) {
        // Auto-login après inscription
        return await this.login(userData.email, userData.password);
      }

      return { success: false, error: data.message };

    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async logout() {
    try {
      // Appeler l'endpoint logout si connecté
      if (this.isAuthenticated()) {
        await api.post(CONFIG.ENDPOINTS.AUTH.LOGOUT, {});
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Nettoyer le stockage local
      localStorage.clear();
      window.location.href = '/index.html';
    }
  },

  isAuthenticated() {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    return !!token;
  },

  getUser() {
    const userStr = localStorage.getItem(CONFIG.STORAGE_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  getTenantId() {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.TENANT_ID);
  }
};
