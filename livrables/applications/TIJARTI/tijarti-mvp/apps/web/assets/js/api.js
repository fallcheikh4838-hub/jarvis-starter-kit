// Client API pour TIJARTI
class APIClient {
  constructor() {
    this.baseURL = CONFIG.API_URL;
    this.headers = { 'Content-Type': 'application/json' };
    this.useMockData = typeof MOCK_MODE !== 'undefined' && MOCK_MODE;
  }

  getAuthHeaders() {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    const tenantId = localStorage.getItem(CONFIG.STORAGE_KEYS.TENANT_ID);

    return {
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...(tenantId && { 'X-Tenant-ID': tenantId })
    };
  }

  // Simuler un délai réseau pour le mode mock
  async mockDelay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Retourner des données mockées selon l'endpoint
  async getMockData(endpoint, method, body) {
    await this.mockDelay();

    // POST /auth/login
    if (endpoint.includes('/auth/login') && method === 'POST') {
      return {
        success: true,
        data: {
          tokens: {
            access_token: 'mock-access-token-' + Date.now(),
            refresh_token: 'mock-refresh-token-' + Date.now()
          },
          user: {
            id: 1,
            email: body.email,
            full_name: 'Utilisateur Démo',
            tenantMemberships: [{
              tenant_id: 'demo-tenant-1',
              role: 'owner'
            }]
          }
        }
      };
    }

    // POST /auth/register
    if (endpoint.includes('/auth/register') && method === 'POST') {
      return {
        success: true,
        data: {
          tokens: {
            access_token: 'mock-access-token-' + Date.now(),
            refresh_token: 'mock-refresh-token-' + Date.now()
          },
          user: {
            id: 1,
            email: body.email,
            full_name: body.full_name || 'Utilisateur Démo',
            tenantMemberships: [{
              tenant_id: 'demo-tenant-1',
              role: 'owner'
            }]
          }
        }
      };
    }

    // POST /auth/logout
    if (endpoint.includes('/auth/logout') && method === 'POST') {
      return { success: true, message: 'Déconnecté' };
    }

    // GET /products
    if (endpoint.includes('/products') && method === 'GET') {
      return {
        success: true,
        data: MOCK_DATA.products.map(p => ({
          id: p.id,
          name: p.name,
          selling_price: p.price,
          current_stock: p.stock_quantity,
          unit: p.unit,
          category: p.category
        }))
      };
    }

    // GET /customers
    if (endpoint.includes('/customers') && method === 'GET') {
      return {
        success: true,
        data: MOCK_DATA.customers.map(c => ({
          id: c.id,
          name: c.full_name,
          phone: c.phone,
          credit_balance: c.credit_balance,
          credit_limit: c.credit_limit
        }))
      };
    }

    // GET /sales/stats
    if (endpoint.includes('/sales/stats')) {
      return {
        success: true,
        data: {
          total_amount: MOCK_DATA.stats.revenue,
          count: MOCK_DATA.stats.salesCount,
          average_sale: Math.round(MOCK_DATA.stats.revenue / MOCK_DATA.stats.salesCount),
          delta: '+2 vs hier'
        }
      };
    }

    // GET /sales
    if (endpoint.includes('/sales') && method === 'GET') {
      return {
        success: true,
        data: MOCK_DATA.recentSales
      };
    }

    // GET /inventory/alerts/low-stock
    if (endpoint.includes('/inventory/alerts/low-stock')) {
      const lowStockItems = MOCK_DATA.products.filter(p => p.stock_quantity < 10);
      return {
        success: true,
        data: lowStockItems
      };
    }

    // GET /inventory
    if (endpoint.includes('/inventory')) {
      return {
        success: true,
        data: MOCK_DATA.stockLevels
      };
    }

    // POST /products (créer produit)
    if (endpoint.includes('/products') && method === 'POST') {
      const newProduct = {
        id: Math.max(0, ...MOCK_DATA.products.map(p => p.id)) + 1,
        name: body.name,
        selling_price: body.selling_price,
        current_stock: 0,
        unit: body.unit,
        category: { name: 'Épicerie' }
      };
      MOCK_DATA.products.push({
        id: newProduct.id,
        name: body.name,
        price: body.selling_price,
        stock_quantity: 0,
        unit: body.unit,
        category: { name: 'Épicerie' }
      });
      return {
        success: true,
        data: newProduct
      };
    }

    // POST /customers (créer client)
    if (endpoint.includes('/customers') && method === 'POST') {
      const newCustomer = {
        id: Math.max(0, ...MOCK_DATA.customers.map(c => c.id)) + 1,
        name: body.name,
        phone: body.phone,
        credit_balance: 0,
        credit_limit: body.credit_limit || 0
      };
      MOCK_DATA.customers.push({
        id: newCustomer.id,
        full_name: body.name,
        phone: body.phone,
        credit_balance: 0,
        credit_limit: body.credit_limit || 0
      });
      return {
        success: true,
        data: newCustomer
      };
    }

    // POST /sales (créer vente)
    if (endpoint.includes('/sales') && method === 'POST') {
      const total = body.items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
      const newSale = {
        id: Math.max(0, ...MOCK_DATA.recentSales.map(s => s.id)) + 1,
        customer_name: body.customer_id ? MOCK_DATA.customers.find(c => c.id === body.customer_id)?.full_name : 'Client anonyme',
        total_amount: total,
        created_at: new Date().toISOString(),
        items: body.items
      };
      MOCK_DATA.recentSales.unshift(newSale);

      // Mettre à jour les stats
      MOCK_DATA.stats.revenue += total;
      MOCK_DATA.stats.salesCount++;

      return {
        success: true,
        data: newSale
      };
    }

    // POST /inventory/movements (ajustement stock)
    if (endpoint.includes('/inventory/movements') && method === 'POST') {
      const product = MOCK_DATA.products.find(p => p.id === body.product_id);
      if (product) {
        if (body.type === 'purchase' || body.type === 'adjustment' || body.type === 'return') {
          product.stock_quantity += body.quantity;
        } else if (body.type === 'loss') {
          product.stock_quantity -= body.quantity;
        }

        // Mettre à jour stockLevels
        const stockLevel = MOCK_DATA.stockLevels.find(s => s.product_id === body.product_id);
        if (stockLevel) {
          stockLevel.quantity = product.stock_quantity;
          stockLevel.total_value = product.stock_quantity * stockLevel.unit_price;
        }
      }
      return { success: true, message: 'Stock ajusté' };
    }

    return {
      success: false,
      message: 'Endpoint non mockée'
    };
  }

  async request(endpoint, options = {}) {
    // Mode mock : retourner données mockées
    if (this.useMockData) {
      try {
        const data = await this.getMockData(endpoint, options.method || 'GET', options.body ? JSON.parse(options.body) : null);
        return data;
      } catch (error) {
        console.error('Mock data error:', error);
        throw error;
      }
    }

    // Mode normal : appeler API réelle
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
const API = new APIClient();
const api = API; // Alias pour compatibilité
