// Rate limiting e tratamento de erros de conexão
const MAX_CONNECTION_ERRORS = 10;
const BLOCK_TIME_MS = 60000; // 1 minuto de bloqueio
let connectionErrors = 0;
let connectionBlockedUntil = null;

export function checkConnectionBlocked() {
    if (connectionBlockedUntil && Date.now() < connectionBlockedUntil) {
        const remainingTime = Math.ceil((connectionBlockedUntil - Date.now()) / 1000);
        return remainingTime;
    }
    return null;
}

export function incrementConnectionError() {
    connectionErrors++;
    if (connectionErrors >= MAX_CONNECTION_ERRORS) {
        connectionBlockedUntil = Date.now() + BLOCK_TIME_MS;
        connectionErrors = 0;
        return true;
    }
    return false;
}

export function handleConnectionError(error, submitBtn, btnText, errorFieldName, defaultText) {
    const blockedTime = checkConnectionBlocked();
    if (blockedTime) {
        showError(errorFieldName, `Muitas tentativas. Tente novamente em ${blockedTime} segundos.`);
        submitBtn.disabled = true;
        btnText.textContent = `Aguarde ${blockedTime}s`;
        
        setTimeout(() => {
            submitBtn.disabled = false;
            btnText.textContent = defaultText;
        }, blockedTime * 1000);
    } else {
        showError(errorFieldName, 'Erro de conexão. Tente novamente.');
        incrementConnectionError();
        submitBtn.disabled = false;
    }
}

export function showError(field, message) {
    const errorEl = document.getElementById(field + 'Error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }
    const inputEl = document.getElementById(field);
    if (inputEl) {
        inputEl.classList.add('error');
    }
}

export function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
        el.classList.remove('show');
    });
    document.querySelectorAll('input, select').forEach(el => {
        el.classList.remove('error');
    });
}
