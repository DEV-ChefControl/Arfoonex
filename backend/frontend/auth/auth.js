// Importar módulos shared
import { API_CONFIG } from '../shared/api.js';
import { 
    isValidEmail, 
    isStrongPassword, 
    checkPasswordStrength, 
    formatCNPJ 
} from '../shared/validation.js';
import { 
    checkConnectionBlocked, 
    incrementConnectionError, 
    handleConnectionError, 
    clearErrors,
    showError
} from '../shared/connection.js';

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const companyForm = document.getElementById('companyForm');
    const formTitle = document.getElementById('formTitle');
    const formSubtitle = document.getElementById('formSubtitle');
    const loginHeader = document.getElementById('loginHeader');
    const companyHeader = document.getElementById('companyHeader');
    const textLogin = document.getElementById('textLogin');
    const textRegister = document.getElementById('textRegister');
    const textCompany = document.getElementById('textCompany');

    let isCompanySetupMode = false;
    let previousForm = 'login'; // 'login' or 'register'

    // Função para atualizar os textos animados do lado esquerdo
    function updateLeftTexts(mode) {
        if (textLogin) textLogin.style.display = mode === 'login' ? 'block' : 'none';
        if (textRegister) textRegister.style.display = mode === 'register' ? 'block' : 'none';
        if (textCompany) textCompany.style.display = mode === 'company' ? 'block' : 'none';
    }

    // Carregar categorias de empresas
    async function loadCompanyCategories() {
        try {
            console.log('Carregando categorias...');
            const response = await fetch(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COMPANY_CATEGORIES);
            console.log('Response status:', response.status);
            
            if (!response.ok) {
                const errorData = await response.json();
                console.error('Erro na resposta da API:', errorData);
                return;
            }
            
            const categories = await response.json();
            console.log('Categorias recebidas:', categories);
            
            if (!Array.isArray(categories)) {
                console.error('Categorias não é um array:', categories);
                return;
            }
            
            window.allCategories = categories;
            renderCategoryList(categories.slice(0, 10));
            
            console.log('Categorias renderizadas:', categories.slice(0, 10).map(c => c.name));
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
        }
    }

    // Renderizar lista de categorias
    function renderCategoryList(categories) {
        const categoryList = document.getElementById('categoryList');
        const categoryDropdown = document.getElementById('categoryDropdown');
        const categorySearchInput = document.getElementById('categorySearchInput');
        
        if (!categoryList) return;
        
        categoryList.innerHTML = '';
        
        if (categories.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'category-item no-results';
            noResults.textContent = 'Nenhuma categoria encontrada';
            categoryList.appendChild(noResults);
        } else {
            categories.forEach(category => {
                const item = document.createElement('div');
                item.className = 'category-item';
                item.textContent = category.name;
                item.addEventListener('click', function(e) {
                    e.stopPropagation();
                    categorySearchInput.value = category.name;
                    categoryDropdown.style.display = 'none';
                });
                categoryList.appendChild(item);
            });
        }

        // Reposicionar dropdown dinamicamente para garantir que fique sobre tudo
        if (categoryDropdown.style.display === 'block') {
            const rect = categorySearchInput.getBoundingClientRect();
            categoryDropdown.style.position = 'fixed';
            categoryDropdown.style.top = `${rect.bottom + 4}px`;
            categoryDropdown.style.left = `${rect.left}px`;
            categoryDropdown.style.width = `${rect.width}px`;
            categoryDropdown.style.zIndex = '999999';
        }
    }

    // Filtrar categorias baseado na busca
    const categorySearchInput = document.getElementById('categorySearchInput');
    const categoryDropdown = document.getElementById('categoryDropdown');
    const categoryList = document.getElementById('categoryList');
    
    if (categorySearchInput && categoryDropdown && categoryList) {
        // Função para atualizar posição do dropdown ao rolar ou redimensionar
        const updateDropdownPosition = () => {
            if (categoryDropdown.style.display === 'block') {
                const rect = categorySearchInput.getBoundingClientRect();
                categoryDropdown.style.top = `${rect.bottom + 4}px`;
                categoryDropdown.style.left = `${rect.left}px`;
                categoryDropdown.style.width = `${rect.width}px`;
            }
        };

        window.addEventListener('scroll', updateDropdownPosition, true);
        window.addEventListener('resize', updateDropdownPosition);

        // Mostrar dropdown ao focar no input
        categorySearchInput.addEventListener('focus', function() {
            const searchTerm = this.value.toLowerCase();
            const filteredCategories = window.allCategories.filter(category => 
                category.name.toLowerCase().includes(searchTerm)
            ).slice(0, 10);
            
            categoryDropdown.style.display = 'block';
            renderCategoryList(filteredCategories);
        });
        
        // Filtrar categorias ao digitar
        categorySearchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const filteredCategories = window.allCategories.filter(category => 
                category.name.toLowerCase().includes(searchTerm)
            ).slice(0, 10);
            
            renderCategoryList(filteredCategories);
            categoryDropdown.style.display = 'block';
        });
        
        // Esconder dropdown ao clicar fora
        document.addEventListener('click', function(e) {
            if (!categorySearchInput.contains(e.target) && !categoryDropdown.contains(e.target)) {
                categoryDropdown.style.display = 'none';
            }
        });
    }

    // Carregar categorias ao carregar a página
    loadCompanyCategories();

    // Lógica do Carrossel
    const slides = document.querySelectorAll('.carousel-slide');
    const indicators = document.querySelectorAll('.indicator');
    let currentSlide = 0;
    let carouselInterval;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(ind => ind.classList.remove('active'));
        
        slides[index].classList.add('active');
        indicators[index].classList.add('active');
        currentSlide = index;
    }

    function nextSlide() {
        let next = (currentSlide + 1) % slides.length;
        showSlide(next);
    }

    function startCarousel() {
        if (carouselInterval) clearInterval(carouselInterval);
        carouselInterval = setInterval(nextSlide, 5000); // Troca a cada 5 segundos
    }

    // Inicializar carrossel se existirem slides
    if (slides.length > 0) {
        startCarousel();
        
        // Permitir clicar nos indicadores
        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                showSlide(index);
                startCarousel(); // Reiniciar timer ao interagir
            });
        });
    }

    // --- Efeito de Linhas de Fundo ---
    function createBackgroundLines() {
        const container = document.getElementById('bgLines');
        if (!container) return;

        const lineCount = 15; // Quantidade de linhas
        
        for (let i = 0; i < lineCount; i++) {
            setTimeout(() => {
                const line = document.createElement('div');
                line.className = 'bg-line';
                
                // Valores aleatórios
                const left = Math.random() * 100; // Posição horizontal (0-100%)
                const height = Math.random() * 150 + 50; // Altura aleatória (50-200px)
                const duration = Math.random() * 3 + 2; // Duração da queda (2-5s)
                const delay = Math.random() * 5; // Atraso inicial aleatório (0-5s)
                const opacity = Math.random() * 0.5 + 0.2; // Opacidade aleatória (0.2-0.7)

                line.style.left = `${left}%`;
                line.style.height = `${height}px`;
                line.style.animationDuration = `${duration}s`;
                line.style.animationDelay = `${delay}s`;
                line.style.opacity = opacity;

                container.appendChild(line);
            }, i * 200); // Criar uma linha a cada 200ms
        }
    }

    // --- Efeito de Linhas Brancas no Carrossel ---
    function createBackgroundLinesWhite() {
        const container = document.getElementById('bgLinesWhite');
        if (!container) return;

        const lineCount = 10; // Quantidade de linhas
        
        for (let i = 0; i < lineCount; i++) {
            setTimeout(() => {
                const line = document.createElement('div');
                line.className = 'bg-line-white';
                
                // Valores aleatórios
                const left = Math.random() * 100; // Posição horizontal (0-100%)
                const height = Math.random() * 150 + 50; // Altura aleatória (50-200px)
                const duration = Math.random() * 3 + 2; // Duração da queda (2-5s)
                const delay = Math.random() * 5; // Atraso inicial aleatório (0-5s)
                const opacity = Math.random() * 0.5 + 0.2; // Opacidade aleatória (0.2-0.7)

                line.style.left = `${left}%`;
                line.style.height = `${height}px`;
                line.style.animationDuration = `${duration}s`;
                line.style.animationDelay = `${delay}s`;
                line.style.opacity = opacity;

                container.appendChild(line);
            }, i * 200); // Criar uma linha a cada 200ms
        }
    }

    // Aguardar 2 segundos após a tela carregar completamente antes de criar as linhas
    setTimeout(() => {
        const bgLinesContainer = document.getElementById('bgLines');
        const bgLinesWhiteContainer = document.getElementById('bgLinesWhite');
        
        createBackgroundLines();
        createBackgroundLinesWhite();
        
        // Mostrar os containers com transição suave
        if (bgLinesContainer) {
            bgLinesContainer.classList.add('visible');
        }
        if (bgLinesWhiteContainer) {
            bgLinesWhiteContainer.classList.add('visible');
        }
    }, 2000);

    // Alternar visibilidade da senha
    const togglePasswordBtns = document.querySelectorAll('.toggle-password');
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            const eyeIcon = this.querySelector('.eye-icon');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                // Ícone de olho aberto (com corte para indicar que vai esconder se clicar)
                eyeIcon.innerHTML = '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>';
            } else {
                passwordInput.type = 'password';
                // Ícone de olho aberto padrão
                eyeIcon.innerHTML = '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
            }
        });
    });

    // Formatação automática de CNPJ
    const companyCnpjInput = document.getElementById('companyCnpj');
    if (companyCnpjInput) {
        companyCnpjInput.addEventListener('input', function(e) {
            e.target.value = formatCNPJ(e.target.value);
        });
    }

    // Botão de voltar
    const backButton = document.getElementById('backButton');
    if (backButton) {
        backButton.addEventListener('click', function() {
            // Voltar para o formulário anterior (login ou registro)
            isCompanySetupMode = false;
            companyForm.style.display = 'none';
            loginHeader.style.display = 'block';
            companyHeader.style.display = 'none';
            
            // Reabilitar botões de submit
            const loginSubmitBtn = document.getElementById('loginSubmitBtn');
            const loginBtnText = document.getElementById('loginBtnText');
            const registerSubmitBtn = document.getElementById('registerSubmitBtn');
            const registerBtnText = document.getElementById('registerBtnText');
            const companySubmitBtn = document.getElementById('companySubmitBtn');
            const companyBtnText = document.getElementById('companyBtnText');
            
            if (loginSubmitBtn) {
                loginSubmitBtn.disabled = false;
                if (loginBtnText) loginBtnText.textContent = 'Entrar';
            }
            if (registerSubmitBtn) {
                registerSubmitBtn.disabled = false;
                if (registerBtnText) registerBtnText.textContent = 'Criar Conta';
            }
            if (companySubmitBtn) {
                companySubmitBtn.disabled = false;
                if (companyBtnText) companyBtnText.textContent = 'Cadastrar Empresa';
            }
            
            // Voltar para o formulário anterior
            if (previousForm === 'register') {
                registerForm.style.display = 'block';
                loginForm.style.display = 'none';
                updateLeftTexts('register');
            } else {
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
                updateLeftTexts('login');
            }
            
            clearErrors();
        });
    }

    // Alternar para formulário de registro
    const showRegisterLink = document.getElementById('showRegisterLink');
    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
            updateLeftTexts('register');
            clearErrors();
        });
    }

    // Alternar para formulário de login
    const showLoginLink = document.getElementById('showLoginLink');
    if (showLoginLink) {
        showLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
            updateLeftTexts('login');
            clearErrors();
        });
    }

    // Show company setup form
    function showCompanySetup() {
        previousForm = registerForm.style.display === 'block' ? 'register' : 'login';
        
        isCompanySetupMode = true;
        loginForm.style.display = 'none';
        registerForm.style.display = 'none';
        companyForm.style.display = 'block';
        loginHeader.style.display = 'none';
        companyHeader.style.display = 'block';
        updateLeftTexts('company');
        clearErrors();
    }

    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();

        const formData = {
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        };

        let isValid = true;

        if (!formData.email || !isValidEmail(formData.email)) {
            showError('loginEmail', 'Email inválido');
            isValid = false;
        }

        if (!formData.password || formData.password.length < 1) {
            showError('loginPassword', 'Senha é obrigatória');
            isValid = false;
        }

        if (!isValid) return;

        const submitBtn = document.getElementById('loginSubmitBtn');
        const btnText = document.getElementById('loginBtnText');
        submitBtn.disabled = true;
        btnText.innerHTML = '<span class="loading"></span> Entrando...';

        try {
            const response = await fetch(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.AUTH.LOGIN, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            let data;
            try {
                data = await response.json();
            } catch (jsonError) {
                data = { error: 'Erro ao processar resposta do servidor' };
            }

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                if (!data.user.company_id) {
                    showCompanySetup();
                } else {
                    try {
                        const companyResponse = await fetch(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COMPANIES.GET(data.user.company_id), {
                            headers: {
                                'Authorization': `Bearer ${data.token}`
                            }
                        });
                        
                        if (companyResponse.ok) {
                            const companyData = await companyResponse.json();
                            localStorage.setItem('company', JSON.stringify(companyData));
                        }
                    } catch (error) {
                        console.error('Erro ao buscar empresa:', error);
                    }
                    
                    window.location.href = '../dashboard/dashboard.html';
                }
            } else {
                showError('loginEmail', data.error || 'Email ou senha inválidos');
                submitBtn.disabled = false;
                btnText.textContent = 'Entrar';
            }
        } catch (error) {
            console.error('Erro ao fazer login:', error);
            // Verificar se é erro de rede
            if (error.message && error.message.includes('Failed to fetch')) {
                handleConnectionError(error, submitBtn, btnText, 'loginEmail', 'Entrar');
            } else {
                showError('loginEmail', 'Erro ao fazer login. Tente novamente.');
                submitBtn.disabled = false;
                btnText.textContent = 'Entrar';
            }
        }
    });

    // Register form submission
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();

        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value
        };

        let isValid = true;

        if (formData.name.length < 3) {
            showError('name', 'Nome deve ter pelo menos 3 caracteres');
            isValid = false;
        }

        if (!isValidEmail(formData.email)) {
            showError('email', 'Email inválido');
            isValid = false;
        }

        if (!isStrongPassword(formData.password)) {
            showError('password', 'Senha deve ter pelo menos 8 caracteres, incluindo letra maiúscula, minúscula, número e caractere especial');
            isValid = false;
        }

        if (formData.password !== formData.confirmPassword) {
            showError('confirmPassword', 'Senhas não conferem');
            isValid = false;
        }

        if (!isValid) return;

        const submitBtn = document.getElementById('registerSubmitBtn');
        const btnText = document.getElementById('registerBtnText');
        submitBtn.disabled = true;
        btnText.innerHTML = '<span class="loading"></span> Criando conta...';

        try {
            const response = await fetch(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.AUTH.REGISTER, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password
                })
            });

            let data;
            try {
                data = await response.json();
            } catch (jsonError) {
                data = { error: 'Erro ao processar resposta do servidor' };
            }

            if (response.ok) {
                document.getElementById('successMessage').classList.add('show');
                registerForm.style.display = 'none';
                
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                if (!data.user.company_id) {
                    setTimeout(() => {
                        document.getElementById('successMessage').classList.remove('show');
                        showCompanySetup();
                    }, 1500);
                } else {
                    try {
                        const companyResponse = await fetch(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COMPANIES.GET(data.user.company_id), {
                            headers: {
                                'Authorization': `Bearer ${data.token}`
                            }
                        });
                        
                        if (companyResponse.ok) {
                            const companyData = await companyResponse.json();
                            localStorage.setItem('company', JSON.stringify(companyData));
                        }
                    } catch (error) {
                        console.error('Erro ao buscar empresa:', error);
                    }
                    
                    setTimeout(() => {
                        window.location.href = '../dashboard/dashboard.html';
                    }, 2000);
                }
            } else {
                showError('email', data.error || 'Erro ao criar conta');
                submitBtn.disabled = false;
                btnText.textContent = 'Criar Conta';
            }
        } catch (error) {
            console.error('Erro ao criar conta:', error);
            // Verificar se é erro de rede
            if (error.message && error.message.includes('Failed to fetch')) {
                handleConnectionError(error, submitBtn, btnText, 'email', 'Criar Conta');
            } else {
                showError('email', 'Erro ao criar conta. Tente novamente.');
                submitBtn.disabled = false;
                btnText.textContent = 'Criar Conta';
            }
        }
    });

    // Company form submission
    companyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();

        const formData = {
            name: document.getElementById('companyName').value,
            email: document.getElementById('companyEmail').value,
            cnpj: document.getElementById('companyCnpj').value,
            category: document.getElementById('categorySearchInput').value
        };

        let isValid = true;

        if (formData.name.length < 2) {
            showError('companyName', 'Nome deve ter pelo menos 2 caracteres');
            isValid = false;
        }

        if (!isValidEmail(formData.email)) {
            showError('companyEmail', 'Email inválido');
            isValid = false;
        }

        if (!formData.category) {
            showError('companyCategory', 'Selecione uma categoria');
            isValid = false;
        }

        if (!isValid) return;

        const submitBtn = document.getElementById('companySubmitBtn');
        const btnText = document.getElementById('companyBtnText');
        submitBtn.disabled = true;
        btnText.innerHTML = '<span class="loading"></span> Cadastrando...';

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.COMPANIES.CREATE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            let data;
            try {
                data = await response.json();
            } catch (jsonError) {
                data = { error: 'Erro ao processar resposta do servidor' };
            }

            if (response.ok) {
                const user = JSON.parse(localStorage.getItem('user'));
                const updatedUser = { ...user, company_id: data.id };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                window.location.href = '../dashboard/dashboard.html';
            } else {
                showError('companyName', data.error || 'Erro ao cadastrar empresa');
                submitBtn.disabled = false;
                btnText.textContent = 'Cadastrar Empresa';
            }
        } catch (error) {
            console.error('Erro ao cadastrar empresa:', error);
            // Verificar se é erro de rede
            if (error.message && error.message.includes('Failed to fetch')) {
                handleConnectionError(error, submitBtn, btnText, 'companyName', 'Cadastrar Empresa');
            } else {
                showError('companyName', 'Erro ao cadastrar empresa. Tente novamente.');
                submitBtn.disabled = false;
                btnText.textContent = 'Cadastrar Empresa';
            }
        }
    });

    // Password strength checker
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => {
            const strength = checkPasswordStrength(e.target.value);
            const strengthFill = document.getElementById('strengthFill');
            const strengthText = document.getElementById('strengthText');
            
            if (strengthFill && strengthText) {
                strengthFill.className = 'strength-fill';
                if (strength.level === 'weak') {
                    strengthFill.classList.add('weak');
                    strengthText.textContent = 'Senha fraca';
                } else if (strength.level === 'medium') {
                    strengthFill.classList.add('medium');
                    strengthText.textContent = 'Senha média';
                } else {
                    strengthFill.classList.add('strong');
                    strengthText.textContent = 'Senha forte';
                }
            }
        });
    }
});
