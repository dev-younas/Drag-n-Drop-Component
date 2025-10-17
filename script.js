// Wellnex Systems SPA interactions
(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Mobile menu toggle
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobile-menu');
  if (hamburger && mobileMenu){
    hamburger.addEventListener('click', () => {
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!expanded));
      if (mobileMenu.hasAttribute('hidden')) mobileMenu.removeAttribute('hidden');
      else mobileMenu.setAttribute('hidden','');
    });

    // Hide on nav click
    $$('#mobile-menu a').forEach(a => a.addEventListener('click', () => {
      mobileMenu.setAttribute('hidden','');
      hamburger.setAttribute('aria-expanded','false');
    }));
  }

  // Smooth scroll for in-page links (enhanced)
  $$('.nav-list a, .mobile-menu a, .btn[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id && id.startsWith('#')){
        const target = document.querySelector(id);
        if (target){
          e.preventDefault();
          const top = target.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  // Reveal on scroll
  const revealEls = $$('[data-reveal]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('revealed');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealEls.forEach(el => io.observe(el));

  // Lightweight tilt/parallax effect
  function trackTilt(el, strength = 12){
    let rect;
    const update = (e) => {
      rect = rect || el.getBoundingClientRect();
      const cx = rect.left + rect.width/2;
      const cy = rect.top + rect.height/2;
      const dx = (e.clientX - cx) / (rect.width/2);
      const dy = (e.clientY - cy) / (rect.height/2);
      const rx = (dy * -1) * strength;
      const ry = dx * strength;
      el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    const reset = () => { el.style.transform = ''; rect = undefined; };
    el.addEventListener('mousemove', update);
    el.addEventListener('mouseleave', reset);
  }
  $$('.tilt').forEach(el => trackTilt(el, 10));

  // Parallax orbs
  const parallaxEls = $$('.parallax');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    parallaxEls.forEach(el => {
      const depth = parseFloat(el.dataset.depth || '0.2');
      el.style.transform = `translateY(${y * depth * 0.2}px)`;
    });
  });

  // Contact form dummy handler
  const form = $('#contact-form');
  if (form){
    const status = $('#form-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const name = formData.get('name');
      const email = formData.get('email');
      if (!email){
        status.textContent = 'Please provide a valid email.';
        status.hidden = false;
        status.style.color = '#dc2626';
        return;
      }
      status.textContent = 'Thanks! We’ll be in touch.';
      status.style.color = '#16a34a';
      status.hidden = false;
      form.reset();
    });
  }
})();
