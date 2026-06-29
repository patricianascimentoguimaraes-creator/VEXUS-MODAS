(function (global) {
  const DB_NAME = 'vexus-modas-db';
  const STORE_NAME = 'products';
  const STORAGE_KEY = 'vexusProducts';
  const UPDATE_KEY = 'vexusProductsUpdated';

  const DEFAULT_PRODUCTS = [
    { id: 1, name: 'Blusa Ribbed Premium', category: 'feminina', price: 89.90, oldPrice: 129.90, badge: 'sale', emoji: '👚', image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80', desc: 'Blusa canelada de malha premium, modelagem ajustada. Ideal para looks do dia a dia ou baladas.' },
    { id: 2, name: 'Jaqueta Urban Gold', category: 'urban', price: 349.90, oldPrice: 499.90, badge: 'hot', emoji: '🧥', image: 'https://images.unsplash.com/photo-1521335629791-ce4aec67ddbd?auto=format&fit=crop&w=600&q=80', desc: 'Jaqueta icônica da coleção Urban. Tecido premium com detalhes dourados exclusivos.' },
    { id: 3, name: 'Vestido Midi Elegance', category: 'feminina', price: 179.90, badge: 'new', emoji: '👗', image: 'https://images.unsplash.com/photo-1495121605193-b116b5b9c5d7?auto=format&fit=crop&w=600&q=80', desc: 'Vestido midi elegante para todas as ocasiões. Tecido leve e fluído.' },
    { id: 4, name: 'Calça Cargo Street', category: 'urban', price: 149.90, emoji: '👖', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80', desc: 'Calça cargo com design moderno e bolsos funcionais. Conforto total.' },
    { id: 5, name: 'Conjunto Loungewear', category: 'feminina', price: 199.90, badge: 'new', emoji: '🩱', image: 'https://images.unsplash.com/photo-1520962912018-0bdc343e73df?auto=format&fit=crop&w=600&q=80', desc: 'Conjunto confortável para casa ou para sair. Tendência do momento.' },
    { id: 6, name: 'Camisa Slim Fit', category: 'urban', price: 109.90, emoji: '👔', image: 'https://images.unsplash.com/photo-1521120098171-3d2b8c13f4bd?auto=format&fit=crop&w=600&q=80', desc: 'Camisa social slim fit, ideal para o trabalho ou eventos.' },
    { id: 7, name: 'Bolsa Tote Gold', category: 'luxe', price: 129.90, oldPrice: 179.90, badge: 'sale', emoji: '👜', image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80', desc: 'Bolsa tote com detalhes dourados. Espaçosa e estilosa.' },
    { id: 8, name: 'Cinto Couro Premium', category: 'luxe', price: 79.90, badge: 'new', emoji: '🪢', image: 'https://images.unsplash.com/photo-1555529669-2d27b86b2d1e?auto=format&fit=crop&w=600&q=80', desc: 'Cinto de couro legítimo com fivela dourada. Acabamento impecável.' }
  ];

  function normalizeCategory(category) {
    const map = {
      feminino: 'feminina',
      feminina: 'feminina',
      masculino: 'urban',
      urban: 'urban',
      acessorios: 'luxe',
      luxe: 'luxe'
    };
    return map[category] || 'feminina';
  }

  function normalizeProduct(product, index) {
    return {
      id: Number(product.id ?? index + 1),
      name: product.name || `Produto ${index + 1}`,
      category: normalizeCategory(product.category),
      price: Number(product.price || 0),
      oldPrice: product.oldPrice != null && product.oldPrice !== '' ? Number(product.oldPrice) : null,
      badge: product.badge || '',
      emoji: product.emoji || '👗',
      image: product.image || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80',
      desc: product.desc || 'Peça exclusiva da coleção Vexus Modas.'
    };
  }

  function normalizeProducts(list) {
    return (Array.isArray(list) ? list : []).map((item, index) => normalizeProduct(item, index));
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB não suportado neste navegador.'));
        return;
      }

      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Não foi possível abrir o banco.'));
    });
  }

  async function initProductsStore() {
    try {
      await openDb();
      return true;
    } catch (error) {
      console.warn('Falha ao usar IndexedDB:', error);
      return false;
    }
  }

  async function loadProducts() {
    try {
      const db = await openDb();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const data = await new Promise((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error || new Error('Erro ao ler produtos.'));
      });

      const products = normalizeProducts(data);
      if (products.length) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        return products;
      }
    } catch (error) {
      console.warn('Usando fallback de localStorage:', error);
    }

    try {
      const items = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(items) && items.length) {
        return normalizeProducts(items);
      }
    } catch (error) {
      console.warn('Erro ao ler localStorage:', error);
    }

    return normalizeProducts(DEFAULT_PRODUCTS);
  }

  async function saveProducts(products) {
    const normalized = normalizeProducts(products);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(UPDATE_KEY, String(Date.now()));

    try {
      const db = await openDb();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      await new Promise((resolve, reject) => {
        const clearRequest = store.clear();
        clearRequest.onsuccess = () => {
          normalized.forEach((item) => store.put(item));
          resolve();
        };
        clearRequest.onerror = () => reject(clearRequest.error || new Error('Erro ao limpar produtos.'));
      });
    } catch (error) {
      console.warn('Falha ao salvar no IndexedDB, mantendo fallback:', error);
    }

    return normalized;
  }

  global.VexusProductsDB = {
    DEFAULT_PRODUCTS,
    initProductsStore,
    loadProducts,
    saveProducts,
    normalizeProducts,
    normalizeProduct,
    STORAGE_KEY,
    UPDATE_KEY
  };
})(window);
