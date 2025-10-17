// Smooth scroll and scrollspy
const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const sections = navLinks.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.innerWidth < 820) toggleMenu(false);
    }
  });
});

// Mobile menu toggle
const toggleBtn = document.querySelector('.nav-toggle');
const navList = document.getElementById('nav-list');
function toggleMenu(force){
  const willOpen = force ?? !navList.classList.contains('open');
  navList.classList.toggle('open', willOpen);
  toggleBtn.setAttribute('aria-expanded', String(willOpen));
}
toggleBtn.addEventListener('click', () => toggleMenu());

// Scrollspy using IntersectionObserver
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.site-nav a[href="#${entry.target.id}"]`);
      active?.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0.01 });
sections.forEach(sec => observer.observe(sec));

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const revealer = new IntersectionObserver((entries)=>{
  entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('visible'); revealer.unobserve(e.target); } });
},{ threshold: 0.1 });
revealEls.forEach(el => revealer.observe(el));

// Simple slider
const slider = document.querySelector('.slider');
if (slider){
  const slides = Array.from(slider.querySelectorAll('.slide'));
  let index = 0;
  function setActive(i){
    slides.forEach(s => s.classList.remove('active'));
    slides[i].classList.add('active');
    slider.querySelector('.slides').scrollTo({ left: slides[i].offsetLeft, behavior: 'smooth' });
  }
  setActive(index);
  slider.querySelector('.slider-next').addEventListener('click', ()=>{ index = (index+1)%slides.length; setActive(index); });
  slider.querySelector('.slider-prev').addEventListener('click', ()=>{ index = (index-1+slides.length)%slides.length; setActive(index); });
}

// 3D animated hero background using Three.js
(function hero3D(){
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  const resize = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  // Particles
  const particles = new THREE.BufferGeometry();
  const count = 850;
  const positions = new Float32Array(count * 3);
  for (let i=0;i<count;i++){
    positions[i*3+0] = (Math.random()-0.5) * 12;
    positions[i*3+1] = (Math.random()-0.5) * 8;
    positions[i*3+2] = (Math.random()-0.3) * 10;
  }
  particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0x2563eb, size: 0.03, sizeAttenuation: true, transparent: true, opacity: 0.9 });
  const pointCloud = new THREE.Points(particles, mat);
  scene.add(pointCloud);

  // Wireframe sphere
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x0f1720, wireframe: true, opacity: 0.15, transparent: true })
  );
  scene.add(sphere);

  // Light fog
  scene.fog = new THREE.Fog(0xffffff, 12, 24);

  // Mouse parallax
  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e)=>{
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    targetX = x * 0.6; targetY = -y * 0.4;
  });

  function animate(){
    requestAnimationFrame(animate);
    pointCloud.rotation.y += 0.0015;
    sphere.rotation.y -= 0.0008;
    camera.position.x += (targetX - camera.position.x) * 0.02;
    camera.position.y += (targetY - camera.position.y) * 0.02;
    camera.lookAt(0,0,0);
    renderer.render(scene, camera);
  }
  animate();
})();

// 3D tilt on cards/media
(function tilt(){
  const tilts = document.querySelectorAll('[data-tilt]');
  tilts.forEach(el =>{
    let rx=0, ry=0;
    const onMove = (e)=>{
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      ry = (x - 0.5) * 10; // rotateY
      rx = (0.5 - y) * 10; // rotateX
      el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    };
    const reset = ()=> el.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', reset);
  });
})();
