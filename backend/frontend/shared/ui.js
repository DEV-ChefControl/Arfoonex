// Funções de UI e animações reutilizáveis

// Smooth scroll para âncoras
export function smoothScrollToAnchor(anchor) {
    const target = document.querySelector(anchor);
    if (target) {
        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetPosition = target.offsetTop - headerHeight - 20;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

// Animação de fade-in
export function fadeIn(element, duration = 600) {
    element.style.opacity = '0';
    element.style.transform = 'translateY(30px)';
    element.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
    
    requestAnimationFrame(() => {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    });
}

// Animação de counter para números
export function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = element.textContent.replace(/[0-9]/g, '') + target;
            clearInterval(timer);
        } else {
            element.textContent = element.textContent.replace(/[0-9]/g, '') + Math.floor(start);
        }
    }, 16);
}

// Intersection Observer para animações
export function createIntersectionObserver(threshold = 0.1, rootMargin = '0px 0px -50px 0px') {
    return new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold, rootMargin });
}

// Adiciona hover effect em cards
export function addCardHoverEffect(cards) {
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Scroll effect no header
export function setupHeaderScrollEffect(header) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
        }
    });
}

// Mobile menu toggle
export function setupMobileMenu(toggle, navLinks) {
    let menuOpen = false;
    
    toggle.addEventListener('click', () => {
        menuOpen = !menuOpen;
        
        if (menuOpen) {
            navLinks.style.display = 'flex';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.right = '0';
            navLinks.style.background = 'white';
            navLinks.style.flexDirection = 'column';
            navLinks.style.padding = '2rem';
            navLinks.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
            navLinks.style.borderRadius = '0 0 1rem 1rem';
            toggle.classList.add('active');
        } else {
            navLinks.style.display = 'none';
            toggle.classList.remove('active');
        }
    });
}

// Loading state para botões
export function setupButtonLoadingState(buttons) {
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (this.href && this.href.includes('#')) return;
        
            this.classList.add('loading');
            this.disabled = true;
            
            setTimeout(() => {
                this.classList.remove('loading');
                this.disabled = false;
            }, 2000);
        });
    });
}

// Parallax effect
export function setupParallaxEffect(heroPattern, heroGradient) {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        if (heroPattern) {
            heroPattern.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
        
        if (heroGradient) {
            heroGradient.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
    });
}
