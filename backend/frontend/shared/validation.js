// Funções de validação para o frontend

/**
 * Valida se um email está no formato correto
 * @param {string} email - Email a ser validado
 * @returns {boolean} True se válido, false caso contrário
 */
export function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Verifica se uma senha é forte
 * @param {string} password - Senha a ser verificada
 * @returns {boolean} True se forte, false caso contrário
 */
export function isStrongPassword(password) {
    // Mínimo 8 caracteres, pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongPasswordRegex.test(password);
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
