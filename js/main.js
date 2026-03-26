import { renderSkills, renderProjects, renderTimeline } from './animations.js';
import { initWebGL } from './webgl.js';
import { initAnimations } from './animations.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render data to DOM
    renderSkills();
    renderProjects();
    renderTimeline();

    // 2. Remove loader
    window.addEventListener('load', () => {
        const loader = document.querySelector('.loader');

        // Hide loader with GSAP
        if (window.gsap) {
            gsap.to(loader, {
                opacity: 0,
                duration: 0.8,
                ease: "power2.inOut",
                onComplete: () => {
                    loader.style.display = "none";
                    document.body.classList.remove('loading');
                    // 3. Initialize Animations & WebGL after loader is gone
                    initWebGL();
                    initAnimations();
                }
            });
        }
    });

    // Magnetic Button Logic
    const magneticBtn = document.querySelector('.magnetic-btn');
    if (magneticBtn) {
        magneticBtn.addEventListener('mousemove', (e) => {
            const rect = magneticBtn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            // Use a subtler factor to reduce jitter entirely
            gsap.to(magneticBtn, {
                x: x * 0.15,
                y: y * 0.15,
                duration: 0.4,
                ease: "power2.out"
            });
        });

        magneticBtn.addEventListener('mouseleave', () => {
            gsap.to(magneticBtn, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: "elastic.out(1, 0.3)"
            });
        });
    }

    // Form Submission (Web3Forms API Integration)
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const status = document.querySelector('.form-status');
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;

            // UI Loading State
            status.textContent = '';
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            // Construct payload
            const formData = new FormData(form);
            // TODO: User needs to replace this string with their Web3Forms key!
            formData.append("access_key", "4dda3e8d-a212-47e8-af1e-9b24d6c34509");

            try {
                const response = await fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    body: formData
                });

                const data = await response.json();

                if (data.success) {
                    status.textContent = 'Message sent successfully!';
                    status.style.color = '#FFC801'; // Matches --accent-color
                    formProxyReset();
                } else {
                    console.error("Web3Forms API Error:", data.message);
                    status.textContent = 'Something went wrong! Did you set the Access Key?';
                    status.style.color = '#ff4d4d'; // Error Color
                }
            } catch (error) {
                console.error("Network Error:", error);
                status.textContent = 'Network error. Please try again.';
                status.style.color = '#ff4d4d';
            } finally {
                status.style.marginTop = '1rem';
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    function formProxyReset() {
        form.reset();
        setTimeout(() => {
            document.querySelector('.form-status').textContent = '';
        }, 3000);
    }
});
