// Configuração centralizada da API
const getBaseUrl = () => {
    // Se estiver rodando no navegador, usa o host atual (útil para acesso via IP no smartphone)
    if (typeof window !== 'undefined') {
        return `${window.location.protocol}//${window.location.hostname}:3000`;
    }
    return 'http://localhost:3000';
};

export const API_CONFIG = {
    BASE_URL: getBaseUrl(),
    ENDPOINTS: {
        AUTH: {
            LOGIN: '/api/auth/login',
            REGISTER: '/api/auth/register'
        },
        COMPANIES: {
            GET: (id) => `/api/companies/${id}`,
            CREATE: '/api/companies'
        },
        COMPANY_CATEGORIES: '/api/company-categories'
    }
};

// Função helper para fazer requisições com tratamento de erro
export async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(url, options);
        const data = await response.json();
        return { response, data };
    } catch (error) {
        console.error('API request error:', error);
        throw error;
    }
}
