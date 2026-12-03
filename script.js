import * as THREE from 'three';

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle?.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

// Product filters
document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.product-card').forEach(card => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

// Lightweight procedural 3D car illustration. It does not require an external model file.
const host = document.getElementById('car-scene');
if (host) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(5.8, 3.2, 7.5);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 7, 5);
    scene.add(key);
    const redLight = new THREE.PointLight(0xef3038, 18, 12);
    redLight.position.set(-3, 1.4, -2);
    scene.add(redLight);

    const car = new THREE.Group();
    scene.add(car);

    const paint = new THREE.MeshStandardMaterial({ color: 0x9f111d, metalness: 0.78, roughness: 0.25 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x11151c, metalness: 0.7, roughness: 0.28 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x17222d, metalness: 0.5, roughness: 0.18 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x9da5ad, metalness: 0.88, roughness: 0.2 });
    const glow = new THREE.MeshStandardMaterial({ color: 0xffe6d9, emissive: 0xff2535, emissiveIntensity: 2.5 });

    function box(w,h,d,mat,x,y,z, bevel=0) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
      mesh.position.set(x,y,z);
      car.add(mesh);
      return mesh;
    }
    // Main low-slung body and hood
    box(3.55,0.48,1.48,paint,0,0.58,0);
    box(1.35,0.27,1.44,paint,1.05,0.86,0);
    // Cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75,0.58,1.2), glass);
    cabin.position.set(-0.25,1.02,0);
    cabin.rotation.z = -0.08;
    car.add(cabin);
    // Roof highlight
    box(1.05,0.07,1.08,dark,-0.23,1.33,0);
    // Front and rear bumpers
    box(0.18,0.24,1.58,dark,1.83,0.48,0);
    box(0.18,0.24,1.58,dark,-1.83,0.48,0);
    // Headlights
    box(0.07,0.12,0.43,glow,1.94,0.67,-0.48);
    box(0.07,0.12,0.43,glow,1.94,0.67,0.48);
    // Side skirts
    box(2.55,0.12,0.12,dark,0,0.34,0.78);
    box(2.55,0.12,0.12,dark,0,0.34,-0.78);

    // Wheels on both sides
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: 0.9 });
    const wheelGroup = [];
    for (const x of [-1.15,1.15]) {
      for (const z of [-0.79,0.79]) {
        const wheel = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.43,0.43,0.22,24), tireMat);
        tire.rotation.x = Math.PI/2;
        wheel.add(tire);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.23,0.23,0.235,12), metal);
        hub.rotation.x = Math.PI/2;
        wheel.add(hub);
        const center = new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,0.245,12), dark);
        center.rotation.x = Math.PI/2;
        wheel.add(center);
        wheel.position.set(x,0.43,z);
        car.add(wheel);
        wheelGroup.push(wheel);
      }
    }

    // Ground halo
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.65, 48),
      new THREE.MeshBasicMaterial({ color: 0xef3038, transparent: true, opacity: 0.08 })
    );
    floor.rotation.x = -Math.PI/2;
    floor.position.y = 0.03;
    car.add(floor);

    car.rotation.y = -0.28;
    car.scale.setScalar(1.0);

    const resize = () => {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let pointerX = 0;
    host.addEventListener('pointermove', event => {
      const rect = host.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.35;
    }, { passive: true });

    let frame = 0;
    const animate = () => {
      frame++;
      car.rotation.y += (pointerX - (car.rotation.y + 0.28)) * 0.018;
      car.position.y = Math.sin(frame * 0.018) * 0.035;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    resize();
    animate();
  } catch (error) {
    host.innerHTML = '<div class="scene-fallback"><strong>MAHAN SPORT</strong><span>3D VIEW</span></div>';
    console.warn('3D scene could not be initialized:', error);
  }
}

// Replace this placeholder with the shop's real WhatsApp number, international format without +.
// Example: 989123456789
const WHATSAPP_NUMBER = '989136018981';
const whatsappLink = document.getElementById('whatsappLink');
if (whatsappLink && WHATSAPP_NUMBER) {
  whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('سلام، برای محصولات و خدمات اسپرتی ماهان راهنمایی می‌خواستم.')}`;
} else if (whatsappLink) {
  whatsappLink.addEventListener('click', event => {
    event.preventDefault();
    alert('برای فعال شدن واتساپ، شماره مغازه باید در فایل script.js وارد شود.');
  });
}
