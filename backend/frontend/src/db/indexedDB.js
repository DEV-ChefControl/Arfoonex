const DB_NAME = 'PadariaManagerDB';
const DB_VERSION = 1;

const stores = [
  { name: 'produtos', keyPath: 'id', autoIncrement: true },
  { name: 'categorias', keyPath: 'id', autoIncrement: true },
  { name: 'movimentacoes_estoque', keyPath: 'id', autoIncrement: true },
  { name: 'vendas', keyPath: 'id', autoIncrement: true },
  { name: 'pagamentos', keyPath: 'id', autoIncrement: true },
  { name: 'pedidos', keyPath: 'id', autoIncrement: true },
  { name: 'funcionarios', keyPath: 'id', autoIncrement: true },
  { name: 'receitas', keyPath: 'id', autoIncrement: true },
  { name: 'producoes', keyPath: 'id', autoIncrement: true },
  { name: 'configuracoes', keyPath: 'id', autoIncrement: true },
  { name: 'computadores', keyPath: 'id', autoIncrement: true },
  { name: 'mesas', keyPath: 'id', autoIncrement: true },
  { name: 'contas', keyPath: 'id', autoIncrement: true },
  { name: 'metas_diarias', keyPath: 'id', autoIncrement: true },
  { name: 'mensagens', keyPath: 'id', autoIncrement: true },
  { name: 'plataformas', keyPath: 'id', autoIncrement: true },
  { name: 'pedidos_entrega', keyPath: 'id', autoIncrement: true },
  { name: 'empresa', keyPath: 'id', autoIncrement: true },
  { name: 'fornecedores', keyPath: 'id', autoIncrement: true }
];

class IndexedDBService {
  constructor() {
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        stores.forEach(store => {
          if (!db.objectStoreNames.contains(store.name)) {
            const objectStore = db.createObjectStore(store.name, {
              keyPath: store.keyPath,
              autoIncrement: store.autoIncrement
            });
            objectStore.createIndex('createdAt', 'createdAt', { unique: false });
          }
        });
      };
    });
  }

  async add(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add({ ...data, createdAt: new Date().toISOString() });

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async get(storeName, id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async update(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, id) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async clear(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

export const dbService = new IndexedDBService();
