// Module Ventes (POS/Caisse)
const Sales = {
  // Pour l'instant, module basique sans panier
  // Le panier sera ajouté dans une prochaine itération avec une modale dédiée

  async createSimpleSale(productId, quantity = 1, customerId = null) {
    try {
      // Récupérer les infos produit
      const productResponse = await api.get(`${CONFIG.ENDPOINTS.PRODUCTS}/${productId}`);

      if (!productResponse.success) {
        throw new Error('Produit introuvable');
      }

      const product = productResponse.data;

      // Créer la vente
      const saleData = {
        customer_id: customerId,
        items: [{
          product_id: productId,
          quantity: quantity,
          unit_price: product.price
        }],
        payment_method: 'cash',
        status: 'paid'
      };

      const response = await api.post(CONFIG.ENDPOINTS.SALES, saleData);

      if (response.success) {
        UI.showToast('Vente enregistrée avec succès');

        // Rafraîchir le dashboard si on est dessus
        const dashboardScreen = document.getElementById('screenAccueil');
        if (dashboardScreen && dashboardScreen.classList.contains('active')) {
          Dashboard.init();
        }

        return response.data;
      } else {
        throw new Error(response.message || 'Erreur lors de la vente');
      }

    } catch (error) {
      console.error('Erreur création vente:', error);
      UI.showToast(error.message, 'error');
      return null;
    }
  },

  async getSalesHistory(limit = 20) {
    try {
      const response = await api.get(CONFIG.ENDPOINTS.SALES, {
        limit: limit,
        sort: 'created_at:desc'
      });

      if (response.success) {
        return response.data;
      }

      return [];

    } catch (error) {
      console.error('Erreur historique ventes:', error);
      return [];
    }
  }
};
