// Importar módulos shared
import { 
    smoothScrollToAnchor, 
    fadeIn, 
    animateCounter, 
    createIntersectionObserver, 
    addCardHoverEffect,
    setupHeaderScrollEffect,
    setupMobileMenu,
    setupButtonLoadingState,
    setupParallaxEffect
} from '../shared/ui.js';

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = this.getAttribute('href');
            smoothScrollToAnchor(target);
        });
    });

    // Header scroll effect
    const header = document.querySelector('.header');
    if (header) {
        setupHeaderScrollEffect(header);
    }

    // Mobile menu toggle
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (mobileMenuToggle && navLinks) {
        setupMobileMenu(mobileMenuToggle, navLinks);
    }

    // Intersection Observer for animations
    const observer = createIntersectionObserver(0.1, '0px 0px -50px 0px');

    // Observe elements for animations
    document.querySelectorAll('.feature-card, .benefit-card, .step-item, .pricing-card, .testimonial-card, .contact-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Counter animation for stats
    const statObserver = createIntersectionObserver(0.5);
    document.querySelectorAll('.stat-number').forEach(el => {
        statObserver.observe(el);
        
        // Create a custom event for intersection
        const checkIntersection = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !el.classList.contains('animated')) {
                    const text = el.textContent;
                    const number = parseInt(text.replace(/[^0-9]/g, ''));
                    
                    if (!isNaN(number)) {
                        el.classList.add('animated');
                        animateCounter(el, number);
                    }
                }
            });
        };
        
        // Use a MutationObserver to check when element becomes visible
        const mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    const opacity = window.getComputedStyle(el).opacity;
                    if (opacity === '1' && !el.classList.contains('animated')) {
                        const text = el.textContent;
                        const number = parseInt(text.replace(/[^0-9]/g, ''));
                        if (!isNaN(number)) {
                            el.classList.add('animated');
                            animateCounter(el, number);
                        }
                    }
                }
            });
        });
        
        mutationObserver.observe(el, { attributes: true, attributeFilter: ['style'] });
    });

    // Add hover effect to cards
    const cards = document.querySelectorAll('.feature-card, .benefit-card, .pricing-card, .testimonial-card');
    addCardHoverEffect(cards);

    // Add loading state to buttons
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');
    setupButtonLoadingState(buttons);

    // Parallax effect for hero section
    const heroPattern = document.querySelector('.hero-pattern');
    const heroGradient = document.querySelector('.hero-gradient');
    if (heroPattern || heroGradient) {
        setupParallaxEffect(heroPattern, heroGradient);
    }

    // Add active state to current navigation item
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });
    
    // Add smooth reveal to sections
    document.querySelectorAll('section').forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(50px)';
        section.style.transition = `opacity 0.8s ease ${index * 0.1}s, transform 0.8s ease ${index * 0.1}s`;
        
        setTimeout(() => {
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, 100 + (index * 100));
    });
});
