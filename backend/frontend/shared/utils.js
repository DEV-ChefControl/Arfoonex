// Utilitários reutilizáveis para o frontend

/**
 * Formata um valor numérico como moeda BRL
 * @param {number} value - Valor a ser formatado
 * @returns {string} Valor formatado (ex: R$ 1.234,56)
 */
export function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

/**
 * Formata uma data como string legível
 * @param {string|Date} date - Data a ser formatada
 * @returns {string} Data formatada (ex: 09/02/2026)
 */
export function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('pt-BR').format(d);
}

/**
 * Retorna um badge HTML com estilo baseado no status
 * @param {string} status - Status do item
 * @returns {string} HTML do badge
 */
export function getStatusBadge(status) {
    const badges = {
        'ativo': '<span class="badge badge-success">Ativo</span>',
        'concluído': '<span class="badge badge-success">Concluído</span>',
        'pendente': '<span class="badge badge-warning">Pendente</span>',
        'cancelado': '<span class="badge badge-danger">Cancelado</span>'
    };
    return badges[status] || `<span class="badge">${status}</span>`;
}

/**
 * Debounce function para limitar execuções de funções
 * @param {Function} func - Função a ser debounced
 * @param {number} wait - Tempo de espera em ms
 * @returns {Function} Função debounced
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function para limitar frequência de execuções
 * @param {Function} func - Função a ser throttled
 * @param {number} limit - Tempo mínimo entre execuções em ms
 * @returns {Function} Função throttled
 */
export function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Valida se um email está no formato correto
 * @param {string} email - Email a ser validado
 * @returns {boolean} True se válido, false caso contrário
 */
export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Verifica a força de uma senha
 * @param {string} password - Senha a ser verificada
 * @returns {Object} Objeto com força e descrição
 */
export function checkPasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const levels = {
        1: { level: 'weak', text: 'Senha fraca' },
        2: { level: 'medium', text: 'Senha média' },
        3: { level: 'medium', text: 'Senha média' },
        4: { level: 'strong', text: 'Senha forte' },
        5: { level: 'strong', text: 'Senha muito forte' }
    };

    return levels[Math.min(strength, 5)] || levels[1];
}

/**
 * Formata CNPJ com máscara
 * @param {string} value - CNPJ a ser formatado
 * @returns {string} CNPJ formatado (ex: 12.345.678/0001-90)
 */
export function formatCNPJ(value) {
    value = value.replace(/\D/g, '');
    if (value.length > 14) value = value.slice(0, 14);
    
    if (value.length > 12) {
        return value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
    } else if (value.length > 8) {
        return value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})$/, '$1.$2.$3/$4');
    } else if (value.length > 5) {
        return value.replace(/^(\d{2})(\d{3})(\d{3})$/, '$1.$2.$3');
    } else if (value.length > 2) {
        return value.replace(/^(\d{2})(\d{3})$/, '$1.$2');
    }
    return value;
}

/**
 * Salva dados no localStorage
 * @param {string} key - Chave para armazenar
 * @param {any} value - Valor a ser armazenado
 */
export function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('Erro ao salvar no localStorage:', error);
    }
}

/**
 * Recupera dados do localStorage
 * @param {string} key - Chave para recuperar
 * @param {any} defaultValue - Valor padrão se não existir
 * @returns {any} Valor armazenado ou defaultValue
 */
export function getFromLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('Erro ao ler do localStorage:', error);
        return defaultValue;
    }
}

/**
 * Remove dados do localStorage
 * @param {string} key - Chave a ser removida
 */
export function removeFromLocalStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error('Erro ao remover do localStorage:', error);
    }
}

/**
 * Limpa todos os dados do localStorage
 */
export function clearLocalStorage() {
    try {
        localStorage.clear();
    } catch (error) {
        console.error('Erro ao limpar localStorage:', error);
    }
}
