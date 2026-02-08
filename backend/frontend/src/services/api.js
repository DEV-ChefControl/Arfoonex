// Serviço de API para comunicação com o backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Erro na requisição' }));
        throw new Error(error.error || error.message || 'Erro na requisição');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  }

  // Auth
  async login(email, senha) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });
  }

  async register(data) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Produtos
  async getProdutos() {
    return this.request('/produtos');
  }

  async getProduto(id) {
    return this.request(`/produtos/${id}`);
  }

  async createProduto(data) {
    return this.request('/produtos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduto(id, data) {
    return this.request(`/produtos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduto(id) {
    return this.request(`/produtos/${id}`, {
      method: 'DELETE',
    });
  }

  async searchProdutos(termo) {
    return this.request(`/produtos/search?q=${encodeURIComponent(termo)}`);
  }

  // Vendas
  async getVendas() {
    return this.request('/vendas');
  }

  async getVenda(id) {
    return this.request(`/vendas/${id}`);
  }

  async createVenda(data) {
    return this.request('/vendas', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getVendasHoje() {
    return this.request('/vendas/hoje');
  }

  async getTotalVendasHoje() {
    return this.request('/vendas/hoje/total');
  }

  // Fornecedores
  async getFornecedores() {
    return this.request('/fornecedores');
  }

  async getFornecedor(id) {
    return this.request(`/fornecedores/${id}`);
  }

  async createFornecedor(data) {
    return this.request('/fornecedores', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateFornecedor(id, data) {
    return this.request(`/fornecedores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteFornecedor(id) {
    return this.request(`/fornecedores/${id}`, {
      method: 'DELETE',
    });
  }

  async searchFornecedores(termo) {
    return this.request(`/fornecedores/search?q=${encodeURIComponent(termo)}`);
  }

  async getFornecedorEstatisticas() {
    return this.request('/fornecedores/estatisticas');
  }

  // Usuários
  async getUsuarios() {
    return this.request('/users');
  }

  async getUsuario(id) {
    return this.request(`/users/${id}`);
  }

  async updateUsuario(id, data) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUsuario(id) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }
}

export default new ApiService();
