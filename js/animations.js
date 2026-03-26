import { skills, projects, timeline } from './data.js';

export function renderSkills() {
    const container = document.getElementById('skills-container');
    if (!container) return;

    let html = '';
    skills.forEach(skillSet => {
        let itemsHtml = skillSet.items.map(item => `<li class="skill-item">${item}</li>`).join('');
        html += `
            <div class="skill-category-card">
                <h3 class="skill-category-title">${skillSet.category}</h3>
                <ul class="skill-list">${itemsHtml}</ul>
            </div>
        `;
    });
    container.innerHTML = html;
}

export function renderProjects() {
    const container = document.getElementById('projects-container');
    if (!container) return;

    let html = '';
    projects.forEach(p => {
        html += `
            <div class="project-card" data-tilt>
                <div class="project-card-image">
                    <!-- Lazy loaded images natively using Observer fallback -->
                    <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" data-src="${p.image}" alt="${p.title}" class="lazy-load">
                </div>
                <div class="project-info">
                    <h3 class="project-title">${p.title}</h3>
                    <p class="project-tech">${p.tech}</p>
                    <p class="project-desc">${p.description}</p>
                    <div class="project-links">
                        <a href="${p.github}" class="project-link" target="_blank" rel="noopener">GitHub</a>
                        <a href="${p.live}" class="project-link" target="_blank" rel="noopener">Live Demo</a>
                    </div>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

export function renderTimeline() {
    const track = document.getElementById('timeline-track');
    if (!track) return;

    let html = '';
    timeline.forEach(t => {
        html += `
            <div class="timeline-item">
                <div class="timeline-year">${t.year}</div>
                <div class="timeline-content">
                    <h3 class="timeline-title">${t.title}</h3>
                    <p class="timeline-desc">${t.description}</p>
                </div>
            </div>
        `;
    });
    track.innerHTML = html;
}

// Implement Lazy Loading natively via IntersectionObserver
function setupLazyLoading() {
    const lazyImages = document.querySelectorAll('.lazy-load');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    img.classList.remove('lazy-load');
                    imageObserver.unobserve(img);
                }
            });
        }, { rootMargin: '50px' });

        lazyImages.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback
        lazyImages.forEach(img => {
            img.src = img.getAttribute('data-src');
        });
    }
}

// Set up 3D card tilt effect for performance
function setupCardTilt() {
    const cards = document.querySelectorAll('.project-card');

    cards.forEach(card => {
        // Create quickTo instances for performance
        const xTo = gsap.quickTo(card, "rotationY", { ease: "power1.out", duration: 0.4 });
        const yTo = gsap.quickTo(card, "rotationX", { ease: "power1.out", duration: 0.4 });

        card.addEventListener('mousemove', (e) => {
            // Only calc if no heavy animation in progress, check for desktop
            if (window.innerWidth > 768) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left; // x position within the element.
                const y = e.clientY - rect.top;  // y position within the element.

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Max rotation 10deg
                const rotateX = ((y - centerY) / centerY) * -10;
                const rotateY = ((x - centerX) / centerX) * 10;

                xTo(rotateY);
                yTo(rotateX);
                gsap.set(card, { transformPerspective: 1000 });
            }
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationX: 0,
                rotationY: 0,
                ease: "power2.out",
                duration: 0.6
            });
        });
    });
}

export function initAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.error("GSAP not loaded");
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    setupLazyLoading();
    setupCardTilt();

    // Remove MediaQuery restrictions to guarantee GSAP runs intensely everywhere
    // 1. Hero Reveal (Aggressive Entry)
    const heroTl = gsap.timeline();
    heroTl.set([".hero-title-line", ".hero-title-name", ".hero-subtitle", ".cta-btn"], { visibility: "visible" })
        .fromTo(".hero-title-line",
            { y: 100, opacity: 0, skewY: 10, scale: 0.8 },
            { y: 0, opacity: 1, skewY: 0, scale: 1, duration: 1.2, ease: "power4.out" })
        .fromTo(".hero-title-name",
            { y: 80, opacity: 0, rotationX: -90, transformOrigin: "bottom center" },
            { y: 0, opacity: 1, rotationX: 0, duration: 1.2, ease: "back.out(2)" }, "-=0.8")
        .fromTo(".hero-subtitle",
            { opacity: 0, x: -50, filter: "blur(20px)" },
            { opacity: 1, x: 0, filter: "blur(0px)", duration: 1.5, ease: "expo.out" }, "-=0.6")
        .fromTo(".cta-btn",
            { opacity: 0, scale: 0, rotation: -15 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" }, "-=0.8");

    // 2. Section Titles (Bounce reveal)
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.fromTo(title, 
            { opacity: 0, y: 100, scale: 0.5 }, 
            {
                scrollTrigger: { trigger: title, start: "top 85%", toggleActions: "play reverse play reverse" },
                opacity: 1, y: 0, scale: 1, duration: 1, ease: "elastic.out(1, 0.5)"
            }
        );
    });

    // 3. About Section (Slide & Skew)
    gsap.fromTo(".about-desc", 
        { opacity: 0, x: -100, skewX: -15 }, 
        {
            scrollTrigger: { trigger: ".about-section", start: "top 60%" },
            opacity: 1, x: 0, skewX: 0, duration: 1, stagger: 0.3, ease: "power3.out"
        }
    );

    gsap.fromTo(".about-image-wrapper", 
        { opacity: 0, x: 150, rotationY: 45, scale: 0.7 }, 
        {
            scrollTrigger: { trigger: ".about-section", start: "top 60%" },
            opacity: 1, x: 0, rotationY: 0, scale: 1, duration: 1.5, ease: "expo.out"
        }
    );

    // 4. Skills Stagger (3D Flip)
    gsap.fromTo(".skill-category-card", 
        { opacity: 0, y: 100, rotationX: -90, transformOrigin: "top center" }, 
        {
            scrollTrigger: { trigger: ".skills-section", start: "top 60%" },
            opacity: 1, y: 0, rotationX: 0, duration: 0.8, stagger: 0.2, ease: "back.out(1.5)"
        }
    );

    // 5. Projects Stagger (Pop & Scale)
    gsap.fromTo(".project-card", 
        { opacity: 0, scale: 0.3, y: 150, rotationZ: 5 }, 
        {
            scrollTrigger: { trigger: ".projects-section", start: "top 60%" },
            opacity: 1, scale: 1, y: 0, rotationZ: 0, duration: 1, stagger: 0.25, ease: "easeOutCirc"
        }
    );

    // 6. Horizontal Scroll Timeline
    const track = document.querySelector('.timeline-track');
    if (track) {
        let getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 200);

        let scrollTween = gsap.to(track, {
            x: () => -getScrollAmount(),
            ease: "none",
            scrollTrigger: {
                trigger: ".timeline-section",
                pin: true,
                scrub: 1,
                start: "center center",
                end: () => "+=" + getScrollAmount(),
                invalidateOnRefresh: true
            }
        });

        const timelineItems = gsap.utils.toArray('.timeline-item');
        gsap.fromTo(timelineItems, 
            { opacity: 0, y: 100, scale: 0.5 },
            {
                opacity: 1, y: 0, scale: 1,
                stagger: 0.15,
                scrollTrigger: {
                    trigger: ".timeline-section",
                    start: "top 60%"
                }
            }
        );
    }

    // 7. Contact Section (Zoom & Rotate)
    gsap.fromTo(".contact-form .form-group", 
        { opacity: 0, x: -80, scale: 0.8 }, 
        {
            scrollTrigger: { trigger: ".contact-section", start: "top 70%" },
            opacity: 1, x: 0, scale: 1, duration: 0.8, stagger: 0.15, ease: "back.out(1.2)"
        }
    );

    gsap.fromTo(".social-links a", 
        { opacity: 0, y: 50, rotation: 360 }, 
        {
            scrollTrigger: { trigger: ".contact-section", start: "top 80%" },
            opacity: 1, y: 0, rotation: 0, duration: 1, stagger: 0.2, ease: "elastic.out(1, 0.4)"
        }
    );
}
