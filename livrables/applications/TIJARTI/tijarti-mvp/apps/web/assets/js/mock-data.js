// Données mockées pour démonstration
const MOCK_DATA = {
  // Stats dashboard
  stats: {
    revenue: 45000,
    salesCount: 12,
    credit: 8500,
    lowStockCount: 3
  },

  // Produits
  products: [
    {
      id: 1,
      name: "Pain complet",
      price: 500,
      stock_quantity: 45,
      unit: "unité",
      category: { name: "Boulangerie" },
      barcode: "1001"
    },
    {
      id: 2,
      name: "Lait 1L",
      price: 800,
      stock_quantity: 12,
      unit: "litre",
      category: { name: "Boissons" },
      barcode: "1002"
    },
    {
      id: 3,
      name: "Sucre 1kg",
      price: 1500,
      stock_quantity: 8,
      unit: "kg",
      category: { name: "Épicerie" },
      barcode: "1003"
    },
    {
      id: 4,
      name: "Huile 2L",
      price: 3500,
      stock_quantity: 15,
      unit: "litre",
      category: { name: "Épicerie" },
      barcode: "1004"
    },
    {
      id: 5,
      name: "Riz 5kg",
      price: 5000,
      stock_quantity: 20,
      unit: "kg",
      category: { name: "Épicerie" },
      barcode: "1005"
    },
    {
      id: 6,
      name: "Savon",
      price: 300,
      stock_quantity: 50,
      unit: "unité",
      category: { name: "Hygiène" },
      barcode: "1006"
    },
    {
      id: 7,
      name: "Café 500g",
      price: 2000,
      stock_quantity: 6,
      unit: "kg",
      category: { name: "Boissons" },
      barcode: "1007"
    },
    {
      id: 8,
      name: "Thé vert",
      price: 1200,
      stock_quantity: 25,
      unit: "boîte",
      category: { name: "Boissons" },
      barcode: "1008"
    }
  ],

  // Clients
  customers: [
    {
      id: 1,
      full_name: "Fatou Diop",
      phone: "+22245678901",
      email: "fatou.diop@email.mr",
      credit_balance: 0,
      credit_limit: 10000
    },
    {
      id: 2,
      full_name: "Mamadou Sall",
      phone: "+22245678902",
      credit_balance: 5500,
      credit_limit: 15000
    },
    {
      id: 3,
      full_name: "Aminata Ba",
      phone: "+22245678903",
      email: "aminata.ba@email.mr",
      credit_balance: 12000,
      credit_limit: 10000
    },
    {
      id: 4,
      full_name: "Ousmane Dia",
      phone: "+22245678904",
      credit_balance: 2000,
      credit_limit: 20000
    },
    {
      id: 5,
      full_name: "Aissata Kane",
      phone: "+22245678905",
      credit_balance: 0,
      credit_limit: 8000
    },
    {
      id: 6,
      full_name: "Ibrahima Sy",
      phone: "+22245678906",
      email: "ibrahima.sy@email.mr",
      credit_balance: 7500,
      credit_limit: 10000
    }
  ],

  // Fournisseurs
  suppliers: [
    {
      id: 1,
      full_name: "SMAG Distribution",
      phone: "+22245123456",
      email: "contact@smag.mr",
      address: "Zone Industrielle, Nouakchott",
      balance_due: 45000
    },
    {
      id: 2,
      full_name: "Mauritrade",
      phone: "+22245234567",
      email: "info@mauritrade.mr",
      address: "Avenue Gamal Abdel Nasser, Nouakchott",
      balance_due: 0
    },
    {
      id: 3,
      full_name: "Import-Export Nouakchott",
      phone: "+22245345678",
      email: "contact@ienkt.mr",
      address: "Marché Capital, Nouakchott",
      balance_due: 12800
    },
    {
      id: 4,
      full_name: "Groupe Aliments Sahel",
      phone: "+22245456789",
      email: "gas@alimentssahel.mr",
      address: "Route de Rosso, PK 7",
      balance_due: 0
    },
    {
      id: 5,
      full_name: "Distribution Cash & Carry",
      phone: "+22245567890",
      address: "Quartier Sebkha, Nouakchott",
      balance_due: 23500
    }
  ],

  // Ventes récentes
  recentSales: [
    {
      id: 1,
      customer_name: "Fatou Diop",
      total_amount: 3000,
      created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      items: [
        { product_name: "Pain complet", quantity: 2 },
        { product_name: "Lait 1L", quantity: 2 }
      ]
    },
    {
      id: 2,
      customer_name: "Mamadou Sall",
      total_amount: 5000,
      created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      items: [
        { product_name: "Riz 5kg", quantity: 1 }
      ]
    },
    {
      id: 3,
      customer_name: "Aminata Ba",
      total_amount: 1500,
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      items: [
        { product_name: "Sucre 1kg", quantity: 1 }
      ]
    },
    {
      id: 4,
      customer_name: "Ousmane Dia",
      total_amount: 4300,
      created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      items: [
        { product_name: "Huile 2L", quantity: 1 },
        { product_name: "Café 500g", quantity: 1 }
      ]
    },
    {
      id: 5,
      customer_name: "Aissata Kane",
      total_amount: 900,
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      items: [
        { product_name: "Savon", quantity: 3 }
      ]
    }
  ],

  // Stock
  stockLevels: [
    {
      product_id: 1,
      product_name: "Pain complet",
      quantity: 45,
      unit: "unité",
      unit_price: 500,
      total_value: 22500,
      alert_threshold: 10
    },
    {
      product_id: 2,
      product_name: "Lait 1L",
      quantity: 12,
      unit: "litre",
      unit_price: 800,
      total_value: 9600,
      alert_threshold: 15
    },
    {
      product_id: 3,
      product_name: "Sucre 1kg",
      quantity: 8,
      unit: "kg",
      unit_price: 1500,
      total_value: 12000,
      alert_threshold: 10
    },
    {
      product_id: 4,
      product_name: "Huile 2L",
      quantity: 15,
      unit: "litre",
      unit_price: 3500,
      total_value: 52500,
      alert_threshold: 5
    },
    {
      product_id: 5,
      product_name: "Riz 5kg",
      quantity: 20,
      unit: "kg",
      unit_price: 5000,
      total_value: 100000,
      alert_threshold: 10
    },
    {
      product_id: 6,
      product_name: "Savon",
      quantity: 50,
      unit: "unité",
      unit_price: 300,
      total_value: 15000,
      alert_threshold: 20
    },
    {
      product_id: 7,
      product_name: "Café 500g",
      quantity: 6,
      unit: "kg",
      unit_price: 2000,
      total_value: 12000,
      alert_threshold: 10
    },
    {
      product_id: 8,
      product_name: "Thé vert",
      quantity: 25,
      unit: "boîte",
      unit_price: 1200,
      total_value: 30000,
      alert_threshold: 10
    }
  ]
};

// Mode mock activé
const MOCK_MODE = true;

// Message de confirmation en console
console.log('%c🎭 MODE DÉMO ACTIVÉ', 'background: #3b82f6; color: white; font-size: 14px; padding: 8px 12px; border-radius: 4px; font-weight: bold;');
console.log('%cℹ️ L\'application utilise des données factices (pas de backend requis)', 'color: #3b82f6; font-size: 12px;');
