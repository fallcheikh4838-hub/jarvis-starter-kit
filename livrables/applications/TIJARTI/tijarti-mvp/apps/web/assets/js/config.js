// Configuration API TIJARTI
const CONFIG = {
  API_URL: 'http://localhost:3001',
  API_VERSION: 'v1',

  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/v1/auth/login',
      REGISTER: '/api/v1/auth/register',
      REFRESH: '/api/v1/auth/refresh',
      LOGOUT: '/api/v1/auth/logout'
    },
    PRODUCTS: '/api/v1/products',
    CUSTOMERS: '/api/v1/customers',
    SUPPLIERS: '/api/v1/suppliers',
    SALES: '/api/v1/sales',
    INVENTORY: '/api/v1/inventory',
  },

  STORAGE_KEYS: {
    ACCESS_TOKEN: 'tijarti_access_token',
    REFRESH_TOKEN: 'tijarti_refresh_token',
    TENANT_ID: 'tijarti_tenant_id',
    USER: 'tijarti_user',
    CART: 'tijarti_cart'
  },

  PAGINATION: {
    DEFAULT_PAGE_SIZE: 50,
    MAX_PAGE_SIZE: 100
  },

  SEARCH_DEBOUNCE_MS: 300
};
