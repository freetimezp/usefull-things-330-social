/* ================= GSAP ENTRANCE ================= */
gsap.registerPlugin(ScrollTrigger);

gsap.from(".social-card", {
    scrollTrigger: {
        trigger: ".social-grid",
        start: "top 70%",
    },
    y: 80,
    opacity: 0,
    rotateX: 12,
    duration: 1.2,
    ease: "power4.out",
    stagger: 0.15,
});

/* ================= 3D TILT ================= */
document.querySelectorAll(".social-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const rx = (y / rect.height - 0.5) * -12;
        const ry = (x / rect.width - 0.5) * 12;

        card.style.transform = `
            rotateX(${rx}deg)
            rotateY(${ry}deg)
            translateZ(12px)
        `;

        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform = "rotateX(0) rotateY(0)";
    });
});

/* =====================================================
   THREE.JS BACKGROUND + HERO ICON
===================================================== */

const canvas = document.getElementById("bg-canvas");

const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();

/* CAMERA */
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 8;

/* ================= SHADER PLANE ================= */
const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(2, 2) },
};

const bgMaterial = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    fragmentShader: `
        uniform float uTime;
        uniform vec2 uMouse;

        void main() {
            vec2 uv = gl_FragCoord.xy / vec2(${window.innerWidth.toFixed(1)}, ${window.innerHeight.toFixed(1)});

            float d = distance(uv, uMouse);
            float glow = smoothstep(0.6, 0.0, d);

            vec3 base = vec3(0.0003, 0.0004, 0.0001);
            vec3 accent = vec3(0.06, 0.2, 0.5);

            vec3 color = base + glow * accent * 0.6;
            gl_FragColor = vec4(color, 1.0);
        }
    `,
});

const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), bgMaterial);
bgPlane.position.z = -10;
scene.add(bgPlane);

/* ================= HERO 3D ICON ================= */
/* Abstract icon (replace later with real logo mesh) */
const iconGeometry = new THREE.TorusKnotGeometry(1.2, 0.35, 180, 24);
const iconMaterial = new THREE.MeshStandardMaterial({
    color: "#ff4ecd",
    metalness: 0.85,
    roughness: 0.2,
});
const icon = new THREE.Mesh(iconGeometry, iconMaterial);
icon.position.set(2, -0.5, -2);
scene.add(icon);

/* LIGHTS */
const light1 = new THREE.PointLight("#ff4ecd", 2, 20);
light1.position.set(4, 4, 6);
scene.add(light1);

const light2 = new THREE.PointLight("#4cc9ff", 1.5, 20);
light2.position.set(-4, -2, 4);
scene.add(light2);

scene.add(new THREE.AmbientLight(0xffffff, 0.4));

/* ================= INTERACTION ================= */
window.addEventListener("mousemove", (e) => {
    uniforms.uMouse.value.x = e.clientX / window.innerWidth;
    uniforms.uMouse.value.y = 1.0 - e.clientY / window.innerHeight;

    icon.rotation.y = (e.clientX / window.innerWidth - 0.5) * 1.2;
    icon.rotation.x = (e.clientY / window.innerHeight - 0.5) * 0.8;
});

/* ================= ANIMATION LOOP ================= */
function animate(time) {
    uniforms.uTime.value = time * 0.001;

    icon.rotation.z += 0.002;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();

/* ================= RESIZE ================= */
window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});
