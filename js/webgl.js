export function initWebGL() {
    if (typeof THREE === 'undefined') {
        console.error("Three.js not loaded");
        return;
    }

    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return;

    // SCENE
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x172B36, 0.02); // Blends far objects into Oceanic Noir BG color

    // CAMERA
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;

    // RENDERER - Optimized
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true, // Transparent bg
        antialias: false, // Turn off for performance, we are using points/glow mostly
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // ================= MAIN CRAZY SHAPE ================= 
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Core Crystal
    const coreGeometry = new THREE.IcosahedronGeometry(2, 0);
    const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0x114C5A, // Nocturnal
        wireframe: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    mainGroup.add(coreMesh);

    // 2. Glowing Core Points
    const corePointsMat = new THREE.PointsMaterial({
        color: 0xFFC801, // Forsythia
        size: 0.15,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });
    const corePoints = new THREE.Points(coreGeometry, corePointsMat);
    mainGroup.add(corePoints);

    // 3. Orbiting Rings (Gyroscope)
    const ringGeometry = new THREE.TorusGeometry(3.5, 0.02, 16, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0xFF9932, // Deep Saffron
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    const ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
    const ring2 = new THREE.Mesh(ringGeometry, ringMaterial);
    const ring3 = new THREE.Mesh(ringGeometry, ringMaterial);

    ring1.rotation.x = Math.PI / 2;
    ring2.rotation.y = Math.PI / 3;
    ring3.rotation.y = -Math.PI / 3;
    ring3.rotation.x = Math.PI / 4;

    mainGroup.add(ring1);
    mainGroup.add(ring2);
    mainGroup.add(ring3);


    // ================= DYNAMIC PARTICLE VORTEX =================
    const particlesCount = 800;
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);

    const c1 = new THREE.Color(0x114C5A); // Nocturnal
    const c2 = new THREE.Color(0xFFC801); // Forsythia
    const c3 = new THREE.Color(0xD9E8E2); // Mystic Mint
    const colorChoices = [c1, c2, c3];

    for (let i = 0; i < particlesCount; i++) {
        // Distribute in a cylinder / tunnel around the user
        const radius = 10 + Math.random() * 30; // Outer rings
        const theta = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 60; // Spread vertically

        posArray[i * 3] = radius * Math.cos(theta); // x
        posArray[i * 3 + 1] = y;                        // y
        posArray[i * 3 + 2] = radius * Math.sin(theta); // z

        // Random pick a color
        const color = colorChoices[Math.floor(Math.random() * colorChoices.length)];
        colorsArray[i * 3] = color.r;
        colorsArray[i * 3 + 1] = color.g;
        colorsArray[i * 3 + 2] = color.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const particlesMat = new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
    });

    const particlesSystem = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesSystem);


    // ================= INTERACTION =================
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    let scrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
    });

    // RESIZE HANDLING
    let resizeTimeout;
    window.addEventListener('resize', () => {
        if (!resizeTimeout) {
            resizeTimeout = setTimeout(() => {
                resizeTimeout = null;
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            }, 100);
        }
    });

    // ================= ANIMATION LOOP =================
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // Parallax and easing
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        // Group follow mouse slightly
        mainGroup.rotation.y = targetX * 1.5;
        mainGroup.rotation.x = targetY * 1.5;

        // Rotate rings independently
        ring1.rotation.y = elapsedTime * 0.5;
        ring1.rotation.x = elapsedTime * 0.2;

        ring2.rotation.x = elapsedTime * 0.4;
        ring2.rotation.z = elapsedTime * 0.3;

        ring3.rotation.y = elapsedTime * -0.3;
        ring3.rotation.z = elapsedTime * 0.5;

        // Core rotation and pulsing
        coreMesh.rotation.y = elapsedTime * 0.5;
        coreMesh.rotation.x = elapsedTime * 0.3;
        const coreScale = 1 + Math.sin(elapsedTime * 3) * 0.1;
        coreMesh.scale.set(coreScale, coreScale, coreScale);
        corePoints.scale.set(coreScale, coreScale, coreScale);
        corePoints.rotation.copy(coreMesh.rotation);

        // Pulse the core point opacity slightly instead of shifting hue
        corePointsMat.opacity = 0.5 + Math.sin(elapsedTime * 5) * 0.4;

        // Particle vortex rotation & zoom on scroll
        particlesSystem.rotation.y = elapsedTime * 0.03;
        particlesSystem.rotation.x = elapsedTime * 0.01;

        // Scroll interaction - move particles giving depth/transition feel
        particlesSystem.position.y = scrollY * 0.01;

        // Mouse interaction on the camera itself for a massive sweeping feel
        camera.position.x += (targetX * 5 - camera.position.x) * 0.05;
        camera.position.y += (-targetY * 5 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();
}
