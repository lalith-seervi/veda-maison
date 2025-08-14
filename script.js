// Veda Maison Creative Studio - Error-Free JavaScript
class VedaMaisonStudio {
    constructor() {
        this.mouse = { x: 0, y: 0 };
        this.windowHalf = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        this.isThreeJSLoaded = typeof THREE !== 'undefined';
        this.isGSAPLoaded = typeof gsap !== 'undefined';
        this.isLocomotiveLoaded = typeof LocomotiveScroll !== 'undefined';
        
        // Initialize components
        this.initLoader();
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.initializeApp();
            });
        } else {
            this.initializeApp();
        }
    }

    initializeApp() {
        if (this.isThreeJSLoaded) this.initThreeJS();
        if (this.isLocomotiveLoaded) this.initLocomotiveScroll();
        if (this.isGSAPLoaded) this.initAnimations();
        
        this.initInteractions();
        this.initWebGLExperiments();
        this.bindEvents();
    }

    initLoader() {
        const loader = document.getElementById('loader');
        const progressBar = document.querySelector('.progress-bar');
        const progressText = document.querySelector('.progress-text');
        const taglineWords = document.querySelectorAll('.tagline-word');
        const scrollBegin = document.querySelector('.scroll-begin');

        if (!loader) return;

        // Set initial styles for progress bar
        if (progressBar) {
            progressBar.style.position = 'relative';
            progressBar.style.overflow = 'hidden';
        }

        // Animate tagline words if GSAP is available
        if (this.isGSAPLoaded && taglineWords.length > 0) {
            gsap.set(taglineWords, { y: 100, opacity: 0 });
        }
        
        // Progress animation
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(progressInterval);
                this.completeLoader(loader, scrollBegin, taglineWords);
            }
            
            // Update progress bar
            if (progressBar) {
                const progressWidth = `${progress}%`;
                
                // Create or update pseudo-element effect
                let progressFill = progressBar.querySelector('.progress-fill');
                if (!progressFill) {
                    progressFill = document.createElement('div');
                    progressFill.className = 'progress-fill';
                    progressFill.style.cssText = `
                        position: absolute;
                        top: 0;
                        left: 0;
                        height: 100%;
                        background: linear-gradient(135deg, #00d4ff 0%, #ff0080 100%);
                        transition: width 0.3s ease;
                        width: 0%;
                    `;
                    progressBar.appendChild(progressFill);
                }
                progressFill.style.width = progressWidth;
            }
            
            if (progressText) {
                progressText.textContent = `${Math.floor(progress)}%`;
            }
        }, 100);

        // Initialize particle system
        this.initParticleSystem();
    }

    completeLoader(loader, scrollBegin, taglineWords) {
        // Animate tagline words
        if (this.isGSAPLoaded && taglineWords.length > 0) {
            gsap.to(taglineWords, {
                y: 0,
                opacity: 1,
                duration: 1.2,
                stagger: 0.2,
                ease: 'power3.out',
                delay: 0.5
            });
        }

        // Show scroll indicator
        if (this.isGSAPLoaded && scrollBegin) {
            gsap.to(scrollBegin, {
                opacity: 1,
                y: -20,
                duration: 1,
                delay: 2,
                ease: 'power2.out'
            });
        }

        // Hide loader after animations
        setTimeout(() => {
            if (this.isGSAPLoaded && loader) {
                gsap.to(loader, {
                    opacity: 0,
                    duration: 1,
                    ease: 'power2.inOut',
                    onComplete: () => {
                        loader.classList.add('hidden');
                        this.startMainAnimations();
                    }
                });
            } else {
                // Fallback without GSAP
                loader.style.transition = 'opacity 1s ease';
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.classList.add('hidden');
                    this.startMainAnimations();
                }, 1000);
            }
        }, 3500);
    }

    initParticleSystem() {
        const canvas = document.getElementById('particles-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const particleCount = 50; // Reduced for better performance

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.2
            });
        }

        const animateParticles = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;

                if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 212, 255, ${particle.opacity})`;
                ctx.fill();
            });

            requestAnimationFrame(animateParticles);
        };

        animateParticles();
    }

    initThreeJS() {
        if (!this.isThreeJSLoaded) {
            console.warn('THREE.js not loaded, skipping WebGL initialization');
            return;
        }

        try {
            // Main WebGL scene for intro
            this.scene = new THREE.Scene();
            this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            
            const canvas = document.getElementById('webgl-canvas');
            if (!canvas) return;
            
            this.renderer = new THREE.WebGLRenderer({
                canvas: canvas,
                alpha: true,
                antialias: true
            });
            
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setClearColor(0x000000, 0);

            // Create particle galaxy
            this.createParticleGalaxy();
            
            // Camera position
            this.camera.position.z = 5;

            // Animation loop
            this.animateThreeJS();
        } catch (error) {
            console.warn('WebGL initialization failed:', error);
        }
    }

    createParticleGalaxy() {
        if (!this.scene || !this.isThreeJSLoaded) return;
        
        try {
            const geometry = new THREE.BufferGeometry();
            const particleCount = 2000; // Reduced for better performance
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);

            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                const radius = Math.random() * 5;
                const spinAngle = radius * 2;
                const branchAngle = (i % 3) * (Math.PI * 2) / 3;

                positions[i3] = Math.cos(branchAngle + spinAngle) * radius;
                positions[i3 + 1] = (Math.random() - 0.5) * 2;
                positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius;

                // Colors
                const mixedColor = new THREE.Color();
                mixedColor.lerpColors(
                    new THREE.Color(0x00d4ff),
                    new THREE.Color(0xff0080),
                    Math.random()
                );

                colors[i3] = mixedColor.r;
                colors[i3 + 1] = mixedColor.g;
                colors[i3 + 2] = mixedColor.b;
            }

            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            // Particle material
            const material = new THREE.PointsMaterial({
                size: 0.02,
                sizeAttenuation: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                vertexColors: true
            });

            this.particles = new THREE.Points(geometry, material);
            this.scene.add(this.particles);
        } catch (error) {
            console.warn('Particle galaxy creation failed:', error);
        }
    }

    animateThreeJS() {
        if (!this.renderer || !this.scene || !this.camera) return;
        
        const animate = () => {
            requestAnimationFrame(animate);

            try {
                // Rotate particle galaxy
                if (this.particles) {
                    this.particles.rotation.y += 0.002;
                    this.particles.rotation.x += 0.001;
                }

                // Mouse interaction
                const targetX = (this.mouse.x - this.windowHalf.x) * 0.0005;
                const targetY = (this.mouse.y - this.windowHalf.y) * 0.0005;

                if (this.camera) {
                    this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
                    this.camera.position.y += (-targetY - this.camera.position.y) * 0.05;
                    this.camera.lookAt(this.scene.position);
                }

                this.renderer.render(this.scene, this.camera);
            } catch (error) {
                console.warn('WebGL animation error:', error);
            }
        };

        animate();
    }

    // initLocomotiveScroll() {
    //     if (!this.isLocomotiveLoaded) {
    //         console.warn('Locomotive Scroll not loaded, using fallback');
    //         return;
    //     }

    //     try {
    //         this.scroll = new LocomotiveScroll({
    //             el: document.querySelector('[data-scroll-container]'),
    //             smooth: true,
    //             multiplier: 1.2,
    //             class: 'is-revealed',
    //             smartphone: {
    //                 smooth: true
    //             },
    //             tablet: {
    //                 smooth: true
    //             }
    //         });

    //         // Update ScrollTrigger if available
    //         this.scroll.on('scroll', () => {
    //             if (typeof ScrollTrigger !== 'undefined') {
    //                 ScrollTrigger.update();
    //             }
    //         });

    //         // ScrollTrigger proxy if available
    //         if (typeof ScrollTrigger !== 'undefined') {
    //             ScrollTrigger.scrollerProxy('[data-scroll-container]', {
    //                 scrollTop(value) {
    //                     return arguments.length ? this.scroll.scrollTo(value, 0, 0) : this.scroll.scroll.instance.scroll.y;
    //                 }.bind(this),
    //                 getBoundingClientRect() {
    //                     return {
    //                         top: 0,
    //                         left: 0,
    //                         width: window.innerWidth,
    //                         height: window.innerHeight
    //                     };
    //                 },
    //                 pinType: document.querySelector('[data-scroll-container]').style.transform ? 'transform' : 'fixed'
    //             });

    //             ScrollTrigger.addEventListener('refresh', () => this.scroll.update());
    //             ScrollTrigger.refresh();
    //         }
    //     } catch (error) {
    //         console.warn('Locomotive Scroll initialization failed:', error);
    //     }
    // }

    initLocomotiveScroll() {
    if (!this.isLocomotiveLoaded) {
        console.warn('Locomotive Scroll not loaded, using fallback');
        return;
    }

    try {
        this.scroll = new LocomotiveScroll({
            el: document.querySelector('[data-scroll-container]'),
            smooth: true,
            multiplier: 1.2,
            class: 'is-revealed',
            smartphone: {
                smooth: true
            },
            tablet: {
                smooth: true
            }
        });

        const scrollInstance = this.scroll; // store reference

        // Update ScrollTrigger if available
        this.scroll.on('scroll', () => {
            if (typeof ScrollTrigger !== 'undefined') {
                ScrollTrigger.update();
            }
        });

        // ScrollTrigger proxy if available
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.scrollerProxy('[data-scroll-container]', {
                scrollTop(value) {
                    if (arguments.length) {
                        scrollInstance.scrollTo(value, 0, 0);
                    } else {
                        return scrollInstance.scroll.instance.scroll.y;
                    }
                },
                getBoundingClientRect() {
                    return {
                        top: 0,
                        left: 0,
                        width: window.innerWidth,
                        height: window.innerHeight
                    };
                },
                pinType: document.querySelector('[data-scroll-container]').style.transform ? 'transform' : 'fixed'
            });

            ScrollTrigger.addEventListener('refresh', () => scrollInstance.update());
            ScrollTrigger.refresh();
        }
    } catch (error) {
        console.warn('Locomotive Scroll initialization failed:', error);
    }
}

    startMainAnimations() {
        if (!this.isGSAPLoaded) {
            console.warn('GSAP not loaded, skipping main animations');
            return;
        }

        try {
            // Intro title animation
            const titleLines = document.querySelectorAll('.intro-title .title-line');
            if (titleLines.length > 0) {
                gsap.set(titleLines, { y: 150, opacity: 0 });
                
                gsap.to(titleLines, {
                    y: 0,
                    opacity: 1,
                    duration: 1.5,
                    stagger: 0.2,
                    ease: 'power3.out',
                    delay: 0.3
                });
            }

            // Intro subtitle
            const subtitle = document.querySelector('.intro-subtitle');
            if (subtitle) {
                gsap.fromTo(subtitle,
                    { y: 50, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1, delay: 1.2, ease: 'power2.out' }
                );
            }

            // Floating orbs
            const orbs = document.querySelectorAll('.floating-orb');
            if (orbs.length > 0) {
                gsap.to(orbs, {
                    y: -30,
                    duration: 4,
                    ease: 'power2.inOut',
                    yoyo: true,
                    repeat: -1,
                    stagger: 0.5
                });
            }
        } catch (error) {
            console.warn('Main animations error:', error);
        }
    }

    initAnimations() {
        if (!this.isGSAPLoaded) return;
        
        try {
            gsap.registerPlugin(ScrollTrigger, TextPlugin);

            // Section title animations
            gsap.utils.toArray('.title-word').forEach((word, index) => {
                gsap.fromTo(word,
                    { y: 100, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 1,
                        delay: index * 0.1,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: word.closest('.section-title'),
                            scroller: this.scroll ? '[data-scroll-container]' : window,
                            start: 'top 80%',
                            toggleActions: 'play none none reverse'
                        }
                    }
                );
            });

            // Gallery items animation
            gsap.utils.toArray('.gallery-item').forEach((item, index) => {
                gsap.fromTo(item,
                    { 
                        y: 100, 
                        opacity: 0,
                        scale: 0.8
                    },
                    {
                        y: 0,
                        opacity: 1,
                        scale: 1,
                        duration: 1.2,
                        delay: index * 0.1,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: item,
                            scroller: this.scroll ? '[data-scroll-container]' : window,
                            start: 'top 85%',
                            toggleActions: 'play none none reverse'
                        }
                    }
                );
            });

            // Narrative horizontal scroll (simplified)
            const narrativeFrame = document.querySelector('.narrative-frame');
            if (narrativeFrame) {
                gsap.to(narrativeFrame, {
                    x: () => -(narrativeFrame.scrollWidth - window.innerWidth),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: '.narrative-section',
                        scroller: this.scroll ? '[data-scroll-container]' : window,
                        start: 'top top',
                        end: () => `+=${narrativeFrame.scrollWidth - window.innerWidth}`,
                        scrub: 1,
                        pin: true,
                        invalidateOnRefresh: true
                    }
                });
            }

            // Contact form animation
            this.initContactFormAnimation();

        } catch (error) {
            console.warn('Animations initialization error:', error);
        }
    }

    initContactFormAnimation() {
        if (!this.isGSAPLoaded) return;

        try {
            const formGroups = document.querySelectorAll('.form-group');
            
            if (formGroups.length > 0) {
                gsap.set(formGroups, { y: 50, opacity: 0 });
                
                ScrollTrigger.create({
                    trigger: '.contact-form',
                    scroller: this.scroll ? '[data-scroll-container]' : window,
                    start: 'top 80%',
                    onEnter: () => {
                        gsap.to(formGroups, {
                            y: 0,
                            opacity: 1,
                            duration: 0.8,
                            stagger: 0.1,
                            ease: 'power2.out'
                        });
                    }
                });
            }

            // Form interaction effects
            const inputs = document.querySelectorAll('.form-group input, .form-group textarea, .form-group select');
            
            inputs.forEach(input => {
                input.addEventListener('focus', (e) => {
                    const inputLine = e.target.nextElementSibling;
                    if (inputLine && inputLine.classList.contains('input-line')) {
                        gsap.to(inputLine, {
                            width: '100%',
                            duration: 0.3,
                            ease: 'power2.out'
                        });
                    }
                });

                input.addEventListener('blur', (e) => {
                    if (!e.target.value) {
                        const inputLine = e.target.nextElementSibling;
                        if (inputLine && inputLine.classList.contains('input-line')) {
                            gsap.to(inputLine, {
                                width: '0%',
                                duration: 0.3,
                                ease: 'power2.out'
                            });
                        }
                    }
                });
            });
        } catch (error) {
            console.warn('Contact form animation error:', error);
        }
    }

    initInteractions() {
        // Gallery item interactions
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        galleryItems.forEach(item => {
            const overlay = item.querySelector('.liquid-overlay');
            
            item.addEventListener('mouseenter', () => {
                if (this.isGSAPLoaded && overlay) {
                    gsap.to(overlay, {
                        opacity: 1,
                        duration: 0.5,
                        ease: 'power2.out'
                    });
                } else if (overlay) {
                    overlay.style.opacity = '1';
                }
            });

            item.addEventListener('mouseleave', () => {
                if (this.isGSAPLoaded && overlay) {
                    gsap.to(overlay, {
                        opacity: 0,
                        duration: 0.5,
                        ease: 'power2.out'
                    });
                } else if (overlay) {
                    overlay.style.opacity = '0';
                }
            });
        });

        // Navigation smooth scroll
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    if (this.scroll) {
                        this.scroll.scrollTo(targetElement);
                    } else {
                        // Fallback smooth scroll
                        targetElement.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });

        // Form submission
        const contactForm = document.querySelector('.contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const formData = new FormData(contactForm);
                const data = Object.fromEntries(formData);
                
                console.log('Form submitted:', data);
                
                // Success animation
                const submitBtn = contactForm.querySelector('.submit-btn');
                const btnText = submitBtn.querySelector('.btn-text');
                
                if (btnText) {
                    const originalText = btnText.textContent;
                    btnText.textContent = "Message Sent!";
                    
                    setTimeout(() => {
                        btnText.textContent = originalText;
                        contactForm.reset();
                    }, 3000);
                }
            });
        }

        // Culture collage interactions
        this.initCultureCollage();
    }

    initCultureCollage() {
        const collageItems = document.querySelectorAll('.collage-item');
        
        collageItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                if (this.isGSAPLoaded) {
                    gsap.to(item, {
                        scale: 1.05,
                        zIndex: 10,
                        duration: 0.5,
                        ease: 'power2.out'
                    });
                    
                    // Slightly move other items
                    collageItems.forEach(otherItem => {
                        if (otherItem !== item) {
                            gsap.to(otherItem, {
                                scale: 0.95,
                                opacity: 0.7,
                                duration: 0.3,
                                ease: 'power2.out'
                            });
                        }
                    });
                }
            });

            item.addEventListener('mouseleave', () => {
                if (this.isGSAPLoaded) {
                    gsap.to(collageItems, {
                        scale: 1,
                        opacity: 1,
                        zIndex: 1,
                        duration: 0.5,
                        ease: 'power2.out'
                    });
                }
            });
        });
    }

    initWebGLExperiments() {
        // Simplified WebGL experiments with error handling
        this.initSimpleShaderExperiment();
        this.init3DModelViewer();
        this.initParticleExperiment();
        this.initContactBackground();
    }

    initSimpleShaderExperiment() {
        const canvas = document.getElementById('shader-canvas');
        if (!canvas) return;

        try {
            const ctx = canvas.getContext('2d');
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;

            let time = 0;
            let distortion = 0.5;

            const animate = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
                gradient.addColorStop(0, `rgba(0, 212, 255, ${0.3 + distortion * 0.3})`);
                gradient.addColorStop(1, `rgba(255, 0, 128, ${0.3 + distortion * 0.3})`);
                
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                time += 0.01;
                requestAnimationFrame(animate);
            };

            animate();

            // Distortion slider control
            const slider = document.getElementById('distortion-slider');
            if (slider) {
                slider.addEventListener('input', (e) => {
                    distortion = e.target.value / 100;
                });
            }
        } catch (error) {
            console.warn('Shader experiment error:', error);
        }
    }

    init3DModelViewer() {
        const canvas = document.getElementById('model-canvas');
        if (!canvas || !this.isThreeJSLoaded) return;

        try {
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
            const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
            
            renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

            // Create simple geometric shapes
            const group = new THREE.Group();
            
            const geometries = [
                new THREE.BoxGeometry(1, 1, 1),
                new THREE.SphereGeometry(0.8, 32, 32),
                new THREE.ConeGeometry(0.8, 1.5, 8)
            ];

            geometries.forEach((geometry, index) => {
                const material = new THREE.MeshNormalMaterial({
                    wireframe: index % 2 === 0
                });
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set((index - 1) * 2, 0, 0);
                group.add(mesh);
            });

            scene.add(group);
            camera.position.z = 6;

            let isDragging = false;
            let previousMousePosition = { x: 0, y: 0 };

            canvas.addEventListener('mousedown', () => { isDragging = true; });
            canvas.addEventListener('mouseup', () => { isDragging = false; });
            canvas.addEventListener('mousemove', (e) => {
                if (isDragging) {
                    const deltaMove = {
                        x: e.offsetX - previousMousePosition.x,
                        y: e.offsetY - previousMousePosition.y
                    };

                    group.rotation.y += deltaMove.x * 0.01;
                    group.rotation.x += deltaMove.y * 0.01;
                }

                previousMousePosition = { x: e.offsetX, y: e.offsetY };
            });

            const animate = () => {
                requestAnimationFrame(animate);
                
                if (!isDragging) {
                    group.rotation.y += 0.005;
                    group.rotation.x += 0.002;
                }
                
                renderer.render(scene, camera);
            };
            animate();
        } catch (error) {
            console.warn('3D model viewer error:', error);
        }
    }

    initParticleExperiment() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;

        try {
            const ctx = canvas.getContext('2d');
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;

            const particles = [];
            const particleCount = 30;

            // Create particles
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 2,
                    vy: (Math.random() - 0.5) * 2,
                    size: Math.random() * 4 + 2
                });
            }

            const animate = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                // Update and draw particles
                particles.forEach(particle => {
                    particle.x += particle.vx;
                    particle.y += particle.vy;

                    if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
                    if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

                    // Draw particle
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                    ctx.fillStyle = '#00d4ff';
                    ctx.fill();
                });

                // Draw connections
                particles.forEach((particle, i) => {
                    particles.slice(i + 1).forEach(otherParticle => {
                        const dx = particle.x - otherParticle.x;
                        const dy = particle.y - otherParticle.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);

                        if (distance < 100) {
                            ctx.beginPath();
                            ctx.moveTo(particle.x, particle.y);
                            ctx.lineTo(otherParticle.x, otherParticle.y);
                            ctx.strokeStyle = `rgba(0, 212, 255, ${1 - distance / 100})`;
                            ctx.lineWidth = 1;
                            ctx.stroke();
                        }
                    });
                });

                requestAnimationFrame(animate);
            };

            animate();
        } catch (error) {
            console.warn('Particle experiment error:', error);
        }
    }

    initContactBackground() {
        const canvas = document.getElementById('contact-bg-canvas');
        if (!canvas) return;

        try {
            const ctx = canvas.getContext('2d');
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            let offset = 0;

            const animate = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                offset += 0.5;
                
                const gradient = ctx.createLinearGradient(
                    Math.sin(offset * 0.01) * 200,
                    Math.cos(offset * 0.01) * 200,
                    canvas.width + Math.sin(offset * 0.01) * 200,
                    canvas.height + Math.cos(offset * 0.01) * 200
                );
                gradient.addColorStop(0, 'rgba(0, 212, 255, 0.05)');
                gradient.addColorStop(1, 'rgba(255, 0, 128, 0.05)');

                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                requestAnimationFrame(animate);
            };

            animate();
        } catch (error) {
            console.warn('Contact background error:', error);
        }
    }

    bindEvents() {
        // Mouse tracking
        document.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.windowHalf.x = window.innerWidth / 2;
            this.windowHalf.y = window.innerHeight / 2;
            
            if (this.renderer) {
                this.renderer.setSize(window.innerWidth, window.innerHeight);
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
            }
            
            if (this.scroll) {
                this.scroll.update();
            }
        });

        // Scroll events for navbar
        if (this.scroll) {
            this.scroll.on('scroll', (obj) => {
                const navbar = document.querySelector('.navbar');
                if (navbar && obj.scroll.y > 100) {
                    navbar.style.background = 'rgba(0, 0, 0, 0.95)';
                } else if (navbar) {
                    navbar.style.background = 'rgba(0, 0, 0, 0.8)';
                }
            });
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.vedaMaisonStudio = new VedaMaisonStudio();
});

// Refresh ScrollTrigger on window load
window.addEventListener('load', () => {
    if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
    }
});
