/**
 * Ohana Guide - Main JavaScript
 * Handles animations, interactions, and scroll behaviors
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // GSAP & ScrollTrigger Setup
    // ==========================================
    gsap.registerPlugin(ScrollTrigger);

    // ==========================================
    // Scroll to Top on Page Load/Refresh
    // ==========================================
    window.scrollTo(0, 0);
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    // ==========================================
    // HERO HEIGHT FIX (Mobile 'Dezoom' / Jump)
    // ==========================================
    const hero = document.querySelector('.hero');
    let lastWidth = window.innerWidth;

    const setHeroHeight = () => {
        // Fix the height to the initial viewport height (ignoring address bar resize)
        if (hero) {
            hero.style.minHeight = `${window.innerHeight}px`;
        }
    };

    // Initial set
    setHeroHeight();

    // Smart Resize (Only update height if width changes - ignores address bar toggle)
    window.addEventListener('resize', () => {
        const currentWidth = window.innerWidth;
        if (currentWidth !== lastWidth) {
            lastWidth = currentWidth;
            setHeroHeight();
            ScrollTrigger.refresh(); // Refresh scroll positions on true resize
        }
    });

    // ==========================================
    // HERO Subtle Zoom & Parallax Effect
    // ==========================================
    const heroBg = document.querySelector('.hero-bg');

    if (heroBg && window.innerWidth >= 768) {
        // Subtle zoom effect (1 -> 1.08) as user scrolls past hero
        gsap.to(heroBg, {
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.8 // Smooth scrubbing
            }
        });

        // Subtle parallax (background moves slower than scroll)
        gsap.to(heroBg, {
            y: '15%', // Moves down 15% of its height
            ease: 'none',
            scrollTrigger: {
                trigger: hero,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.5
            }
        });
    }

    // ==========================================
    // Header Scroll Effect
    // ==========================================
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, { passive: true });

    // ==========================================
    // Mobile Menu Toggle
    // ==========================================
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileToggle && mobileMenu) {
        // Toggle menu
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent document click from closing immediately
            mobileMenu.classList.toggle('active');
            mobileToggle.classList.toggle('active'); // Animate hamburger if needed
        });

        // Close menu when clicking a link
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (mobileMenu.classList.contains('active') &&
                !mobileMenu.contains(e.target) &&
                !mobileToggle.contains(e.target)) {
                mobileMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
            }
        });
    }

    // ==========================================
    // Smooth Scroll for Anchor Links
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // Guard against empty '#' which would crash querySelector
            if (!href || href === '#') {
                e.preventDefault();
                return;
            }
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ==========================================
    // GSAP Animations
    // ==========================================

    // Hero Animations - TEMPORARILY DISABLED FOR DEBUGGING
    /*
    const heroTimeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
    
    heroTimeline
        .from('.hero-badge', { 
            opacity: 0, 
            y: 20, 
            duration: 0.6,
            delay: 0.2 
        })
        .from('.hero-title', { 
            opacity: 0, 
            y: 30, 
            duration: 0.8 
        }, '-=0.3')
        .from('.hero-subtitle', { 
            opacity: 0, 
            y: 20, 
            duration: 0.6 
        }, '-=0.4')
        .from('.hero-cta', { 
            opacity: 0, 
            y: 20, 
            duration: 0.6 
        }, '-=0.3')
        .from('.hero-note', { 
            opacity: 0, 
            duration: 0.5 
        }, '-=0.2')
        .from('.scroll-indicator', { 
            opacity: 0, 
            duration: 0.5 
        }, '-=0.2');
    */

    // Section Headers Animations
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header, {
            scrollTrigger: {
                trigger: header,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            y: 15, // Very subtle movement
            duration: 1.4, // Slower, Apple-like
            ease: 'power2.out' // Smoother deceleration
        });
    });

    // Brand Title Animation (Ohana Guide - Cinematic Zoom & Focus)
    const brandTitle = document.querySelector('.brand-title');
    if (brandTitle) {
        gsap.from(brandTitle, {
            scrollTrigger: {
                trigger: brandTitle,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            scale: 0.85, // Closer starting point for subtler effect
            filter: "blur(5px)", // Less aggressive blur
            duration: 2.5, // Even slower for elegance
            ease: 'power2.out' // Smoother, less "snappy" easing
        });
    }

    // Target Section Image Animation (Reveal with scale)
    const targetImage = document.querySelector('.target-image-wrapper');
    if (targetImage) {
        gsap.from(targetImage, {
            scrollTrigger: {
                trigger: targetImage,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            scale: 0.97, // Even more subtle
            y: 20,
            duration: 1.4,
            ease: 'power2.out'
        });
    }



    // Feature Cards Animations
    gsap.utils.toArray('.feature-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            y: 20,
            duration: 1.2, // Slower
            delay: index * 0.15, // Slower stagger
            ease: 'power2.out'
        });
    });

    // Séquence pain points — animations au scroll (IntersectionObserver, robuste)
    document.documentElement.classList.add('js-on');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function onEnter(selector, cb, threshold) {
        const el = document.querySelector(selector);
        if (!el) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) { cb(el); io.unobserve(el); }
            });
        }, { threshold: threshold || 0.25, rootMargin: '0px 0px -18% 0px' });
        io.observe(el);
    }
    // Beat 1 : messages du téléphone, un à un
    onEnter('.pain-phone', (el) => el.classList.add('is-visible'), 0.3);
    // Beat 2 : écriture du post-it
    onEnter('.postit', (el) => el.classList.add('is-writing'), 0.4);
    // Beat 3 : la note moyenne qui chute de 4,9 à 4,6, EN BOUCLE
    onEnter('.rating-card', (el) => {
        const num = el.querySelector('.rating-num');
        if (!num) return;
        if (reduceMotion) { num.textContent = '4,6'; return; }
        const from = 4.9, to = 4.6, dropDur = 1400, hold = 1500, gap = 600;
        num.style.transition = 'opacity 0.3s ease';
        function drop() {
            const t0 = performance.now();
            (function tick(now) {
                const p = Math.min(1, (now - t0) / dropDur);
                const eased = 1 - Math.pow(1 - p, 3);
                num.textContent = (from + (to - from) * eased).toFixed(1).replace('.', ',');
                if (p < 1) { requestAnimationFrame(tick); return; }
                // maintien sur 4,6, puis reset en fondu et nouvelle chute (boucle)
                setTimeout(function () {
                    num.style.opacity = '0';
                    setTimeout(function () {
                        num.textContent = from.toFixed(1).replace('.', ',');
                        num.style.opacity = '1';
                        setTimeout(drop, gap);
                    }, 300);
                }, hold);
            })(t0);
        }
        drop();
    }, 0.25);

    // Entrée douce des visuels (téléphone, post-it, note) — fade-in subtil au scroll
    const beatVisuals = document.querySelectorAll('.pain-points .beat-visual');
    if (reduceMotion) {
        beatVisuals.forEach((el) => el.classList.add('viz-in'));
    } else {
        const vizIO = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('viz-in');
                    vizIO.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25, rootMargin: '0px 0px -15% 0px' });
        beatVisuals.forEach((el) => vizIO.observe(el));
    }

    // Pricing Cards Animations
    gsap.utils.toArray('.pricing-card').forEach((card, index) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            opacity: 0,
            y: 20,
            scale: 0.98,
            duration: 1.2,
            delay: index * 0.12,
            ease: 'power2.out'
        });
    });

    // Social Proof Card Animation (Apple Style Reveal)
    const socialProof = document.querySelector('.story-proof-image-wrapper');
    if (socialProof) {
        gsap.from(socialProof, {
            scrollTrigger: {
                trigger: socialProof,
                start: 'top 90%', // Start early
                end: 'bottom 80%',
                toggleActions: 'play none none reverse'
            },
            opacity: 0,
            scale: 0.5,
            y: 50,
            rotation: -15,
            duration: 1.5,
            ease: 'power3.out'
        });
    }

    // CTA Card Animation - Removed to fix GSAP warning
    // .cta-card no longer exists in DOM

    // ==========================================
    // Intersection Observer for CSS Animations
    // (Fallback if GSAP doesn't load)
    // ==========================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Exclude elements that are already handled by GSAP (feature-card, pricing-card, pain-item, etc.)
    // This prevents double-animation fighting
    document.querySelectorAll('.fade-up:not(.feature-card):not(.pain-item):not(.testimonial-card)').forEach(el => {
        observer.observe(el);
    });

    // ==========================================
    // Performance: Reduce motion for users who prefer it
    // ==========================================
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.globalTimeline.timeScale(0);
        document.querySelectorAll('.fade-up').forEach(el => {
            el.classList.add('visible');
        });
    }

    // ==========================================
    // Video Modal Logic
    // ==========================================
    // ==========================================
    // Video Modal Logic (Local File)
    // ==========================================
    const modal = document.getElementById('videoModal');
    const openBtn = document.getElementById('openDemo');
    const openBtnHero = document.getElementById('openDemoHero'); // New Hero Button
    const closeBtn = document.querySelector('.modal-close');
    const backdrop = document.querySelector('.modal-backdrop');
    const video = document.getElementById('demoVideo');
    const modalContent = document.querySelector('.modal-content');

    if (modal) {
        // Shared Open Function
        const openModal = (e) => {
            if (e) e.preventDefault(); // Prevent default anchor behavior
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent scrolling

            if (video) {
                video.currentTime = 0;
                video.play().catch(e => console.log('Autoplay prevented:', e));

                // Check if video is vertical
                if (video.videoHeight > video.videoWidth) {
                    modalContent.classList.add('vertical');
                }
            }
        };

        // Attach listeners
        if (openBtn) openBtn.addEventListener('click', openModal);
        if (openBtnHero) openBtnHero.addEventListener('click', openModal);

        const closeModal = () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';

            if (video) {
                video.pause();
            }
        };

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (backdrop) backdrop.addEventListener('click', closeModal);

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });
    }

    // ==========================================
    // Lead Magnet Modal (Aperçu personnalisé — Netlify Forms)
    // ==========================================
    const leadModal = document.getElementById('leadModal');
    if (leadModal) {
        const leadCard = leadModal.querySelector('.lead-modal-card');
        const leadForm = document.getElementById('leadForm');
        const openLead = (e) => {
            if (e) e.preventDefault();
            leadModal.classList.add('is-open');
            leadModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            const firstField = document.getElementById('lead-prenom');
            if (firstField) setTimeout(() => firstField.focus(), 350);
        };
        const closeLead = () => {
            leadModal.classList.remove('is-open');
            leadModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        };
        document.querySelectorAll('[data-lead-open]').forEach((btn) => btn.addEventListener('click', openLead));
        // Ouverture auto si on arrive avec #apercu (CTA "Demander mon aperçu" depuis une autre page).
        if (window.location.hash === '#apercu') openLead();
        leadModal.querySelectorAll('[data-lead-close]').forEach((btn) => btn.addEventListener('click', closeLead));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && leadModal.classList.contains('is-open')) closeLead();
        });

        if (leadForm) {
            // URL de la fonction serverless Notion (deployee sur Vercel).
            const LEAD_NOTION_ENDPOINT = 'https://ohana-cal-webhook.vercel.app/api/lead-to-notion';
            const UTM_FIELDS = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'];

            leadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                // Remplit les champs caches d'attribution avant l'envoi (Formspree les embarque, Notion les recoit).
                const utms = (window.OhanaTracking && window.OhanaTracking.getUtms()) || {};
                UTM_FIELDS.forEach((k) => {
                    const field = leadForm.querySelector('[name="' + k + '"]');
                    if (field) field.value = utms[k] || '';
                });
                // page_source = la page (LP) ou la demande est faite, pour distinguer les landing pages.
                const pageSource = window.location.pathname;
                const pageSourceField = leadForm.querySelector('[name="page_source"]');
                if (pageSourceField) pageSourceField.value = pageSource;
                // Normalise le lien du lieu : si l'utilisateur tape "bonjour.com" sans schema, on prefixe https://
                const lieuField = leadForm.querySelector('[name="lien_lieu"]');
                if (lieuField) {
                    const v = lieuField.value.trim();
                    if (v && !/^https?:\/\//i.test(v)) lieuField.value = 'https://' + v;
                }
                const submitBtn = leadForm.querySelector('.lead-submit');
                if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Envoi…'; }
                const onError = () => {
                    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Recevoir mon aperçu'; }
                    alert("Oups, l'envoi a échoué. Réessayez, ou écrivez-moi à benjamin@entrepreneuraligne.fr");
                };
                fetch(leadForm.action, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: new FormData(leadForm)
                }).then((response) => {
                    if (!response.ok) { onError(); return; }
                    var u = window.OhanaTracking ? window.OhanaTracking.getUtms() : {};
                    // Dual-send Notion : fire-and-forget, ne bloque ni l'email Formspree ni la redirection /merci-demo.
                    if (LEAD_NOTION_ENDPOINT.indexOf('TODO') === -1) {
                        try {
                            fetch(LEAD_NOTION_ENDPOINT, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                keepalive: true, // survit a la navigation vers /merci-demo
                                body: JSON.stringify(Object.assign({
                                    type: 'apercu',
                                    prenom: (leadForm.querySelector('[name="prenom"]') || {}).value || '',
                                    email:  (leadForm.querySelector('[name="email"]')  || {}).value || '',
                                    lien_lieu: (leadForm.querySelector('[name="lien_lieu"]') || {}).value || '',
                                    marketing: !!(leadForm.querySelector('[name="marketing"]') || {}).checked,
                                    source: window.location.pathname
                                }, u))
                            }).catch(function () {});
                        } catch (e) {}
                    }
                    if (window.OhanaTracking) {
                        window.OhanaTracking.push(Object.assign({ event: 'lead_submit_success', form_id: 'leadForm' }, window.OhanaTracking.utmEventFields(u)));
                    }
                    // Demande de démo : redirection vers /merci-demo en repassant les UTMs.
                    var dest = window.OhanaTracking ? window.OhanaTracking.appendUtmsToUrl('/merci-demo.html', u) : '/merci-demo.html';
                    setTimeout(function () { window.location.assign(dest); }, 600);
                }).catch(onError);
            });
        }
    }

    // ==========================================
    // FAQ Accordion
    // ==========================================
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const answer = item.querySelector('.faq-answer');

            // Close other items
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.maxHeight = null;
                    otherItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
                }
            });

            // Toggle current
            item.classList.toggle('active');

            if (item.classList.contains('active')) {
                answer.style.maxHeight = answer.scrollHeight + "px";
                question.setAttribute('aria-expanded', 'true');
            } else {
                answer.style.maxHeight = null;
                question.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // ==========================================
    // Mobile Sticky CTA - Optimized with IntersectionObserver
    // ==========================================
    const mobileStickyCtaBar = document.getElementById('mobileStickyCtaBar');

    if (mobileStickyCtaBar && window.innerWidth <= 767) {
        const heroSection = document.getElementById('hero');
        const footer = document.querySelector('footer');
        const ctaSection = document.getElementById('pricing');

        let isHeroVisible = true;
        let isFooterVisible = false;
        let isCtaVisible = false;

        const updateCtaVisibility = () => {
            // Masquer le sticky si Hero, section CTA ou Footer visibles (évite le doublon)
            if (!isHeroVisible && !isFooterVisible && !isCtaVisible) {
                mobileStickyCtaBar.classList.add('visible');
            } else {
                mobileStickyCtaBar.classList.remove('visible');
            }
        };

        const stickyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.target.id === 'hero') {
                    isHeroVisible = entry.isIntersecting;
                } else if (entry.target.id === 'pricing') {
                    isCtaVisible = entry.isIntersecting;
                } else if (entry.target.tagName === 'FOOTER') {
                    isFooterVisible = entry.isIntersecting;
                }
            });
            updateCtaVisibility();
        }, {
            root: null,
            threshold: 0
        });

        if (heroSection) stickyObserver.observe(heroSection);
        if (ctaSection) stickyObserver.observe(ctaSection);
        if (footer) stickyObserver.observe(footer);
    }

    // ==========================================
    // Mobile Pulse Scroll Animation
    // ==========================================
    ScrollTrigger.matchMedia({
        // Mobile only
        "(max-width: 767px)": function () {
            const rings = gsap.utils.toArray('.pulse-ring');
            if (rings.length) {
                // Create a timeline linked to scroll
                const pulseTl = gsap.timeline({
                    scrollTrigger: {
                        trigger: '.respirez-pulse',
                        start: 'top 70%', // Start when pulse is near middle/bottom of screen
                        end: 'bottom 30%', // End as it leaves upwards
                        scrub: 1.5 // Added "weight"/inertia for smoother feel
                    }
                });

                pulseTl.fromTo(rings,
                    {
                        y: 0,
                        scale: 0.9, // Start closer to final size
                        opacity: 1
                    },
                    {
                        y: 30, // Reduced vertical movement
                        scale: 1.3, // Reduced expansion
                        opacity: 0,
                        duration: 1.5,
                        stagger: {
                            amount: 0.4,
                            from: "start"
                        },
                        ease: "power2.out" // Smoother curve
                    }
                );
            }
        }
    });

    console.log('✅ GuideBnB initialized successfully');
});
