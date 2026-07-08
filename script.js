// Custom Cursor
function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.custom-cursor-follower');
    if (!cursor || !follower) return;

    let mouseX = -100, mouseY = -100;
    let cursorX = -100, cursorY = -100;
    let followerX = -100, followerY = -100;

    let cursorScale = 1;
    let followerScale = 1;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function updateCursor() {
        // Fast follow with linear interpolation
        cursorX += (mouseX - cursorX) * 0.55;
        cursorY += (mouseY - cursorY) * 0.55;

        // Smooth lag follow for follower ring
        followerX += (mouseX - followerX) * 0.15;
        followerY += (mouseY - followerY) * 0.15;

        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%) scale(${cursorScale})`;
        follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%) scale(${followerScale})`;

        requestAnimationFrame(updateCursor);
    }
    requestAnimationFrame(updateCursor);

    const clickables = document.querySelectorAll('a, button, .gallery-item, .donation-amount-btn, input, select, textarea, [role="button"]');
    clickables.forEach(item => {
        item.addEventListener('mouseenter', () => {
            cursorScale = 2.2;
            cursor.style.backgroundColor = 'var(--primary-green)';
            followerScale = 1.4;
            follower.style.borderColor = 'var(--golden-yellow)';
        });
        item.addEventListener('mouseleave', () => {
            cursorScale = 1;
            cursor.style.backgroundColor = 'var(--golden-yellow)';
            followerScale = 1;
            follower.style.borderColor = 'var(--primary-green)';
        });
    });
}

// Three.js Background particles
function initThreeParticles() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    try {
        // Safe check for WebGL support
        const canvasTest = document.createElement('canvas');
        const gl = canvasTest.getContext('webgl') || canvasTest.getContext('experimental-webgl');
        if (!gl) {
            console.warn("WebGL not supported in this environment. Hiding 3D canvas.");
            canvas.style.display = 'none';
            return;
        }

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        
        // Performance optimizations for WebGL Renderer
        const renderer = new THREE.WebGLRenderer({ 
            canvas: canvas, 
            alpha: true, 
            antialias: false,
            powerPreference: 'high-performance'
        });
        
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

        const particlesCount = 120; // Optimized count for lower GPU overhead
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particlesCount * 3);
        const colors = new Float32Array(particlesCount * 3);

        const colorPalette = [
            new THREE.Color('#0A7A4A'), // Primary Green
            new THREE.Color('#1B9B61'), // Secondary Green
            new THREE.Color('#F4B400')  // Golden Yellow
        ];

        for (let i = 0; i < particlesCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 12;
            positions[i + 1] = (Math.random() - 0.5) * 12;
            positions[i + 2] = (Math.random() - 0.5) * 10;

            const randomColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i] = randomColor.r;
            colors[i + 1] = randomColor.g;
            colors[i + 2] = randomColor.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.12,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);

        camera.position.z = 5;

        let mouseX = 0, mouseY = 0;
        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        let isHeroVisible = true;
        const heroSection = document.getElementById('home');
        if (heroSection) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isHeroVisible = entry.isIntersecting;
                });
            }, { threshold: 0.05 });
            observer.observe(heroSection);
        }

        const animate = () => {
            requestAnimationFrame(animate);
            if (!isHeroVisible) return; // Pause rendering loop if hero is offscreen!

            particles.rotation.y += 0.0008;
            particles.rotation.x += 0.0004;

            particles.position.x += (mouseX * 0.4 - particles.position.x) * 0.05;
            particles.position.y += (-mouseY * 0.4 - particles.position.y) * 0.05;

            renderer.render(scene, camera);
        };
        animate();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    } catch (err) {
        console.error("Three.js particles initialization error:", err);
        canvas.style.display = 'none';
    }
}

// Lenis Smooth Scroll Setup
function initLenis() {
    const lenis = new Lenis({
        duration: 0.8, // Snappier scroll duration (was 1.2)
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.8
    });

    // Sync with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    
    gsap.ticker.add((time) => {
        lenis.raf(performance.now());
    });
    
    gsap.ticker.lagSmoothing(0);
}

// GSAP Animations
function initGSAPAnimations() {
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Horizontal Scroll Storytelling
    const container = document.getElementById('storytelling-container');
    const section = document.getElementById('storytelling-sec');
    if (container && section) {
        ScrollTrigger.matchMedia({
            "(min-width: 992px)": function() {
                gsap.to(container, {
                    x: () => -(container.scrollWidth - window.innerWidth),
                    ease: "none",
                    scrollTrigger: {
                        trigger: section,
                        pin: true,
                        scrub: 1,
                        start: "top top",
                        end: () => "+=" + (container.scrollWidth - window.innerWidth),
                        invalidateOnRefresh: true
                    }
                });
            }
        });
    }

    // Fade-in sections
    const fadeSections = document.querySelectorAll('section:not(.horizontal-sec)');
    fadeSections.forEach(sec => {
        const header = sec.querySelector('.section-tag, .section-title, .section-desc');
        if (header) {
            gsap.from(header, {
                opacity: 0,
                y: 30,
                duration: 1,
                scrollTrigger: {
                    trigger: sec,
                    start: 'top 80%',
                    toggleActions: 'play none none none'
                }
            });
        }
    });

    // Stagger animation for programs
    gsap.from('.program-card', {
        opacity: 0,
        y: 50,
        duration: 0.8,
        stagger: 0.2,
        scrollTrigger: {
            trigger: '#programs',
            start: 'top 75%'
        }
    });

    // Stagger animation for volunteer journey timeline
    gsap.from('.timeline-step', {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.2,
        scrollTrigger: {
            trigger: '.timeline-wrapper',
            start: 'top 85%'
        }
    });

    // Stagger animation for why choose us
    gsap.from('.reason-card', {
        opacity: 0,
        x: -30,
        duration: 0.8,
        stagger: 0.15,
        scrollTrigger: {
            trigger: '#why-choose-us',
            start: 'top 75%'
        }
    });

    // Stagger animation for blog
    gsap.from('.blog-card', {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.2,
        scrollTrigger: {
            trigger: '#blog',
            start: 'top 80%'
        }
    });

    // Counter animations
    const counters = document.querySelectorAll('.stat-num');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        const suffix = counter.getAttribute('data-suffix') || '';
        const countData = { val: 0 };
        
        gsap.to(countData, {
            val: target,
            duration: 2.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: counter,
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            onUpdate: () => {
                counter.innerText = Math.floor(countData.val).toLocaleString() + suffix;
            }
        });
    });
}

// Split text helper to wrap words for mask reveals
function splitTextForMaskReveal(selector) {
    const element = document.querySelector(selector);
    if (!element) return;
    const text = element.innerText;
    const words = text.split(' ');
    element.innerHTML = '';
    words.forEach((word, index) => {
        const wrapper = document.createElement('span');
        wrapper.className = 'reveal-word-wrapper';
        wrapper.style.display = 'inline-block';
        wrapper.style.overflow = 'hidden';
        wrapper.style.verticalAlign = 'bottom';
        
        const inner = document.createElement('span');
        inner.innerText = word;
        inner.className = 'reveal-word';
        inner.style.display = 'inline-block';
        inner.style.transform = 'translateY(100%)';
        
        wrapper.appendChild(inner);
        element.appendChild(wrapper);
        
        if (index < words.length - 1) {
            element.appendChild(document.createTextNode(' '));
        }
    });
}

// Hero Entrance Animations
function triggerHeroAnimations() {
    // Split the title words first
    splitTextForMaskReveal('.hero-title');

    const tl = gsap.timeline();
    tl.from('.hero-subtitle', { opacity: 0, scale: 0.8, duration: 0.6, ease: 'back.out(1.7)' })
      .to('.hero-title .reveal-word', { translateY: '0%', duration: 0.8, stagger: 0.05, ease: 'power4.out' }, '-=0.2')
      .from('.hero-desc', { opacity: 0, y: 20, duration: 0.8 }, '-=0.4')
      .from('.hero-actions .btn', { opacity: 0, x: -20, stagger: 0.15, duration: 0.6, ease: 'power2.out' }, '-=0.5')
      .from('.hero-stats-badge', { opacity: 0, y: 30, duration: 0.6, ease: 'power2.out' }, '-=0.3');
}

// Magnetic Button interaction
function initMagneticButtons() {
    const magneticElems = document.querySelectorAll('.btn-premium, .theme-toggle-btn');
    magneticElems.forEach(elem => {
        elem.addEventListener('mousemove', (e) => {
            const rect = elem.getBoundingClientRect();
            // Calculate relative mouse coordinates from center of the button
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Pull the button towards the cursor (max 35% factor translation)
            gsap.to(elem, {
                x: x * 0.35,
                y: y * 0.35,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
        
        elem.addEventListener('mouseleave', () => {
            // Spring back
            gsap.to(elem, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: 'elastic.out(1.2, 0.4)'
            });
        });
    });
}

// 3D Card Tilt Interaction
function init3DTiltCards() {
    const cards = document.querySelectorAll('.program-card, .reason-card');
    cards.forEach(card => {
        card.style.willChange = 'transform';
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            // Mouse coordinates relative to card bounds
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Normalize coordinates (-0.5 to 0.5 range)
            const xc = x / rect.width - 0.5;
            const yc = y / rect.height - 0.5;
            
            // Calculate rotations: max 12 degrees
            const rotateX = yc * -12;
            const rotateY = xc * 12;
            
            // Apply 3D transform and subtle scale
            gsap.to(card, {
                rotateX: rotateX,
                rotateY: rotateY,
                scale: 1.03,
                duration: 0.3,
                ease: 'power2.out',
                transformPerspective: 800
            });
        });
        
        card.addEventListener('mouseleave', () => {
            // Reset rotation and scale
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                scale: 1,
                duration: 0.6,
                ease: 'power2.out'
            });
        });
    });
}

// Circular Progress Tracker
function initCircularProgress() {
    const progressCircle = document.getElementById('donation-progress-bar');
    const progressPctText = document.querySelector('.progress-pct-num');
    if (!progressCircle || !progressPctText) return;

    const pct = parseInt(progressCircle.getAttribute('data-pct'), 10) || 0;
    const r = progressCircle.r.baseVal.value;
    const circumference = 2 * Math.PI * r;

    // Initial state
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;

    // Animate using ScrollTrigger
    ScrollTrigger.create({
        trigger: '.donation-tracker-card',
        start: 'top 85%',
        onEnter: () => {
            // Animate SVG stroke offset
            const offset = circumference - (pct / 100) * circumference;
            gsap.to(progressCircle, {
                strokeDashoffset: offset,
                duration: 1.5,
                ease: 'power2.out'
            });

            // Animate the text percentage count-up
            const counterObj = { val: 0 };
            gsap.to(counterObj, {
                val: pct,
                duration: 1.5,
                ease: 'power2.out',
                onUpdate: () => {
                    progressPctText.innerText = Math.floor(counterObj.val);
                }
            });
        }
    });
}

// Theme Toggle
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        // Temporarily enable transitions for the theme swap to boost scrolling performance
        document.documentElement.classList.add('theme-transitioning');
        
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('theme', nextTheme);
        updateThemeIcon(nextTheme);
        
        setTimeout(() => {
            document.documentElement.classList.remove('theme-transitioning');
        }, 400);
    });

    function updateThemeIcon(theme) {
        const icon = themeToggleBtn.querySelector('i');
        if (!icon) return;
        if (theme === 'dark') {
            icon.className = 'fas fa-sun text-warning';
        } else {
            icon.className = 'fas fa-moon text-dark';
        }
    }
}

// Testimonials Slider (Vanilla JS Auto-slider)
function initTestimonials() {
    const track = document.getElementById('testimonial-track');
    const dotsContainer = document.getElementById('testimonial-dots');
    if (!track || !dotsContainer) return;

    const cards = Array.from(track.children);
    let cardsPerPage = getCardsPerPage();
    let maxPages = Math.max(1, cards.length - cardsPerPage + 1);
    let currentPage = 0;

    // Create dot buttons
    function createDots() {
        dotsContainer.innerHTML = '';
        maxPages = Math.max(1, cards.length - cardsPerPage + 1);
        for (let i = 0; i < maxPages; i++) {
            const dot = document.createElement('div');
            dot.className = `testimonial-dot ${i === 0 ? 'active' : ''}`;
            dot.addEventListener('click', () => goToPage(i));
            dotsContainer.appendChild(dot);
        }
    }

    function getCardsPerPage() {
        if (window.innerWidth < 768) return 1;
        if (window.innerWidth < 992) return 2;
        return 3;
    }

    function goToPage(pageIndex) {
        currentPage = pageIndex;
        const width = cards[0].getBoundingClientRect().width + 30; // card width + gap
        const offset = -currentPage * width;
        
        // boundary protection
        track.style.transform = `translateX(${offset}px)`;

        // update dots
        const dots = Array.from(dotsContainer.children);
        dots.forEach((dot, idx) => {
            if (idx === currentPage) dot.classList.add('active');
            else dot.classList.remove('active');
        });
    }

    // Resize listener
    window.addEventListener('resize', () => {
        const newCardsPerPage = getCardsPerPage();
        if (newCardsPerPage !== cardsPerPage) {
            cardsPerPage = newCardsPerPage;
            maxPages = Math.max(1, cards.length - cardsPerPage + 1);
            createDots();
            goToPage(0);
        }
    });

    // Auto slide
    let autoSlideInterval = setInterval(() => {
        let nextPage = currentPage + 1;
        if (nextPage >= maxPages) nextPage = 0;
        goToPage(nextPage);
    }, 5500);

    // Pause on hover
    track.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
    track.addEventListener('mouseleave', () => {
        autoSlideInterval = setInterval(() => {
            let nextPage = currentPage + 1;
            if (nextPage >= maxPages) nextPage = 0;
            goToPage(nextPage);
        }, 5500);
    });

    createDots();
}


// Gallery Filters
function initGallery() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (filterBtns.length === 0) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                const categories = item.getAttribute('data-category').split(' ');
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    gsap.to(item, { scale: 1, opacity: 1, duration: 0.4, display: 'inline-block' });
                } else {
                    gsap.to(item, { scale: 0.8, opacity: 0, duration: 0.4, display: 'none' });
                }
            });
        });
    });

    // GLightbox Initialization
    const lightbox = GLightbox({
        selector: '.gallery-lightbox',
        touchNavigation: true,
        loop: true,
        autoplayVideos: true
    });
}

// Donation Section logic
function initDonation() {
    const amountBtns = document.querySelectorAll('.donation-amount-btn');
    const customAmountInput = document.getElementById('custom-amount');
    const donationValueEl = document.getElementById('donation-value');
    const impactTextEl = document.getElementById('donation-impact-desc');
    const donateSubmitBtn = document.getElementById('donate-submit-btn');

    if (!customAmountInput) return;

    const impacts = {
        500: "meals for a Senior Citizen for a week at our support homes.",
        1000: "conducting 1 comprehensive Women's Health & Menstrual Hygiene Seminar.",
        5000: "emergency relief kits (food, shelter sheets, medicines) for 5 flood-impacted families.",
        10000: "comprehensive education, uniform, and books support for a child for an entire academic year."
    };

    amountBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            amountBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const amt = btn.getAttribute('data-amount');
            customAmountInput.value = amt;
            updateImpact(parseInt(amt, 10));
        });
    });

    customAmountInput.addEventListener('input', () => {
        amountBtns.forEach(b => b.classList.remove('active'));
        const amt = parseInt(customAmountInput.value, 10);
        if (amt) {
            // Check if amount matches presets to highlight
            amountBtns.forEach(b => {
                if (b.getAttribute('data-amount') === customAmountInput.value) {
                    b.classList.add('active');
                }
            });
            updateImpact(amt);
        } else {
            donationValueEl.innerText = "0";
            impactTextEl.innerText = "Please select or type an amount to view the impact.";
        }
    });

    function updateImpact(amount) {
        donationValueEl.innerText = amount.toLocaleString('en-IN');
        
        if (amount >= 10000) {
            const children = Math.floor(amount / 10000);
            impactTextEl.innerText = `sponsoring education, healthcare, and books for ${children} child(ren) for a whole year.`;
        } else if (amount >= 5000) {
            const families = Math.floor(amount / 1000);
            impactTextEl.innerText = `distributing standard hygiene and food kits to ${families} families in disaster-affected areas.`;
        } else if (amount >= 1000) {
            const sessions = Math.floor(amount / 1000);
            impactTextEl.innerText = `facilitating ${sessions} women's domestic violence awareness and medical counseling sessions.`;
        } else if (amount >= 500) {
            const meals = Math.floor(amount / 100);
            impactTextEl.innerText = `providing hot, nutritious meals for ${meals} senior citizens at our old age support cell.`;
        } else {
            impactTextEl.innerText = `assisting social workers in field community campaigns and distribution services.`;
        }
    }

    // Set initial preset
    updateImpact(1000);

    // Donate Submit Button Click
    donateSubmitBtn.addEventListener('click', (e) => {
        const amt = parseInt(customAmountInput.value, 10);
        if (!amt || amt <= 0) {
            alert("Please enter a valid donation amount.");
            return;
        }

        // Set donation amount in the checkout modal
        const modalAmountText = document.getElementById('modal-donation-amount');
        if (modalAmountText) {
            modalAmountText.innerText = "₹" + amt.toLocaleString('en-IN');
        }

        // Trigger bootstrap modal
        const payModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        payModal.show();
    });

    // Handle payment click method
    const paymentMethods = document.querySelectorAll('.payment-method-btn');
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => m.classList.remove('active', 'btn-success'));
            paymentMethods.forEach(m => m.classList.add('btn-outline-secondary'));
            
            method.classList.remove('btn-outline-secondary');
            method.classList.add('active', 'btn-success');
        });
    });

    // Confirm Payment
    const confirmPayBtn = document.getElementById('confirm-payment-btn');
    if (confirmPayBtn) {
        confirmPayBtn.addEventListener('click', () => {
            const payModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
            payModal.hide();

            // Fire confetti!
            confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 },
                colors: ['#0A7A4A', '#1B9B61', '#F4B400', '#ffffff']
            });

            alert(`Thank you for your generous donation of ₹${parseInt(customAmountInput.value, 10).toLocaleString('en-IN')}! Dhurjhar Social Welfare Society extends its deepest gratitude.`);
        });
    }
}

// Volunteer registration
function initVolunteerForm() {
    const volForm = document.getElementById('volunteer-form');
    if (!volForm) return;

    volForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Simulate success
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#0A7A4A', '#1B9B61', '#F4B400']
        });

        alert("Thank you for registering to become a volunteer with DSWS! Our coordination team will reach out to you within 48 hours.");
        volForm.reset();
    });
}

// Contact form submission
function initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert("Your message has been sent successfully. We will get back to you shortly!");
        contactForm.reset();
    });
}

// Map Leaflet Integration
function initMap() {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;

    // Bihar center coordinates
    const biharCenter = [25.55, 85.45]; 

    const map = L.map('map', {
        scrollWheelZoom: false
    }).setView(biharCenter, 8);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    const locations = [
        {
            coords: [25.6022, 85.1557],
            title: "Patna Headquarters",
            desc: "2nd Floor, A/1, P C Colony, Kankarbagh. Managing all Bihar campaigns.",
            color: "var(--primary-green)",
            rippleColor: "rgba(10, 122, 74, 0.4)",
            borderColor: "var(--golden-yellow)"
        },
        {
            coords: [26.1542, 85.8918],
            title: "Active Relief Camp",
            desc: "Darbhanga Distribution Center. Food security, hygiene kits, shelter.",
            color: "#15A05A",
            rippleColor: "rgba(21, 160, 90, 0.4)",
            borderColor: "#ffffff"
        },
        {
            coords: [26.1209, 85.3647],
            title: "Muzaffarpur Health Cell",
            desc: "Women Health Seminars, menstrual awareness & general clinics.",
            color: "var(--golden-yellow)",
            rippleColor: "rgba(244, 180, 0, 0.4)",
            borderColor: "var(--primary-green)"
        },
        {
            coords: [24.7964, 85.0076],
            title: "Gaya Support Program",
            desc: "Future elderly home site and local community outreach center.",
            color: "#0d6efd",
            rippleColor: "rgba(13, 110, 253, 0.4)",
            borderColor: "#ffffff"
        }
    ];

    locations.forEach(loc => {
        const customIcon = L.divIcon({
            className: 'custom-map-marker-wrapper',
            html: `
                <div class="custom-map-marker-hq">
                    <div class="marker-ripple" style="background-color: ${loc.rippleColor};"></div>
                    <div class="marker-dot" style="background-color: ${loc.color}; border: 3px solid ${loc.borderColor};"></div>
                </div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const marker = L.marker(loc.coords, { icon: customIcon }).addTo(map);
        marker.bindPopup(`
            <div style="font-family: 'Outfit', sans-serif; min-width: 180px;">
                <b style="color: var(--primary-green); font-size: 1rem;">${loc.title}</b><br>
                <span style="color: var(--text-muted); font-size: 0.85rem;">${loc.desc}</span>
            </div>
        `);
        
        // Open the HQ popup initially
        if (loc.title === "Patna Headquarters") {
            marker.openPopup();
        }
    });
}

// Preloader Animation Timeline
function playPreloader(callback) {
    const loader = document.getElementById('loading-screen');
    const yearCounter = document.getElementById('loader-year-counter');
    const tagline = document.getElementById('loader-tagline');
    const barFill = document.querySelector('.loader-bar-fill');
    
    if (!loader) {
        if (callback) callback();
        return;
    }

    // Set initial states
    gsap.set(tagline, { opacity: 0, y: 15 });
    gsap.set(barFill, { width: '0%' });

    const tl = gsap.timeline({
        onComplete: () => {
            // Awwwards-style slide-up transition
            gsap.to(loader, {
                yPercent: -100,
                duration: 0.8,
                ease: 'power3.inOut',
                onComplete: () => {
                    loader.style.display = 'none';
                    if (callback) callback();
                }
            });
        }
    });

    // 1. Fill the loading bar over 1.4 seconds
    tl.to(barFill, {
        width: '100%',
        duration: 1.4,
        ease: 'power1.inOut'
    });

    // 2. Count up the year from 2011 to 2026 at the same time
    if (yearCounter) {
        const counterObj = { val: 2011 };
        tl.to(counterObj, {
            val: 2026,
            duration: 1.3,
            ease: 'power1.out',
            onUpdate: () => {
                yearCounter.innerText = Math.floor(counterObj.val);
            }
        }, 0);
    }

    // 3. Fade and slide in the tagline text
    tl.to(tagline, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power2.out'
    }, '-=0.4');

    // 4. Brief pause at the end of load
    tl.to({}, { duration: 0.2 });
}

// Load initialization
window.addEventListener('load', () => {
    // Safely initialize each component so that a failure in one does not break the rest
    try { initLenis(); } catch(e) { console.warn("Lenis init failed:", e); }
    try { initThreeParticles(); } catch(e) { console.warn("Three.js particles init failed:", e); }
    try { initGSAPAnimations(); } catch(e) { console.warn("GSAP animations init failed:", e); }
    try { initCustomCursor(); } catch(e) { console.warn("Custom cursor init failed:", e); }
    try { initTheme(); } catch(e) { console.warn("Theme init failed:", e); }
    try { initMagneticButtons(); } catch(e) { console.warn("Magnetic buttons init failed:", e); }
    try { init3DTiltCards(); } catch(e) { console.warn("3D card tilt init failed:", e); }
    try { initTestimonials(); } catch(e) { console.warn("Testimonials init failed:", e); }
    try { initGallery(); } catch(e) { console.warn("Gallery init failed:", e); }
    try { initDonation(); } catch(e) { console.warn("Donation init failed:", e); }
    try { initCircularProgress(); } catch(e) { console.warn("Circular progress init failed:", e); }
    try { initVolunteerForm(); } catch(e) { console.warn("Volunteer form init failed:", e); }
    try { initContactForm(); } catch(e) { console.warn("Contact form init failed:", e); }
    try { initMap(); } catch(e) { console.warn("Map init failed:", e); }

    // Start preloader and trigger hero animations after it completes
    playPreloader(() => {
        try {
            triggerHeroAnimations();
        } catch (e) {
            console.warn("Hero animations trigger failed:", e);
        }
    });
});
