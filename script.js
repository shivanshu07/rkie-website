(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP_NUMBER = '919643928848';

  // ---- Scroll progress, sticky navbar & back-to-top ----
  const nav = document.getElementById('site-nav');
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;

    progressBar.style.width = pct + '%';
    nav.classList.toggle('scrolled', scrollTop > 40);
    backToTop.classList.toggle('visible', scrollTop > 420);
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  // ---- Mobile menu ----
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // ---- Scroll-spy active nav link ----
  const sections = document.querySelectorAll('header[id], section[id]');
  const spyLinks = navLinks.querySelectorAll('a[href^="#"]');

  if ('IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          spyLinks.forEach(a => {
            if (!a.classList.contains('nav-cta')) {
              a.classList.toggle('active', a.getAttribute('href') === id);
            }
          });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

    sections.forEach(sec => spyObserver.observe(sec));
  }

  // ---- Scroll reveal animations ----
  const reveals = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add('in-view');
      }
    });
    document.documentElement.classList.add('js-enabled');
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(el => revealObserver.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in-view'));
  }

  // ---- Interactive card spotlight & subtle 3D tilt ----
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canHover && !prefersReducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');

        const px = (x / rect.width) - 0.5;
        const py = (y / rect.height) - 0.5;
        const rx = (-py * 7).toFixed(2);
        const ry = (px * 7).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ---- Product category filters ----
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card[data-category]');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-filter');
      filterBtns.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      let visibleIdx = 0;
      productCards.forEach(card => {
        const match = target === 'all' || card.getAttribute('data-category') === target;
        card.classList.toggle('is-hidden', !match);
        card.classList.remove('is-entering');
        if (match) {
          card.classList.add('in-view');
          if (!prefersReducedMotion) {
            void card.offsetWidth;
            card.style.animationDelay = `${Math.min(visibleIdx * 45, 240)}ms`;
            card.classList.add('is-entering');
          }
          visibleIdx++;
        }
      });
    });
  });

  // ---- Product image lightbox preview ----
  const lightbox = document.getElementById('product-lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    const lbImg = document.getElementById('lightbox-img');
    const lbMedia = document.getElementById('lightbox-media');
    const lbCat = document.getElementById('lightbox-cat');
    const lbTitle = document.getElementById('lightbox-title');
    const lbDesc = document.getElementById('lightbox-desc');
    const lbCta = document.getElementById('lightbox-cta');
    const lbClose = document.getElementById('lightbox-close');

    document.querySelectorAll('[data-lightbox-trigger]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const card = trigger.closest('.product-card');
        const img = trigger.querySelector('img');
        const media = trigger.closest('.product-media');
        const title = card.querySelector('h3').textContent.trim();
        const cat = card.querySelector('.card-cat-badge').textContent.trim();
        const desc = card.querySelector('p').textContent.trim();
        const cta = card.querySelector('.card-link').getAttribute('href');

        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbMedia.classList.toggle('is-light', media.classList.contains('product-media--light'));
        lbCat.textContent = cat;
        lbTitle.textContent = title;
        lbDesc.textContent = desc;
        lbCta.href = cta;
        lightbox.showModal();
      });
    });

    lbClose.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  // ---- Toast helper & Copy buttons ----
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast(`Copied: ${value}`);
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = prev; }, 1600);
    });
  });

  // ---- Quick Enquiry WhatsApp composer ----
  const enquiryForm = document.getElementById('enquiry-form');
  enquiryForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('req-name').value.trim();
    const category = document.getElementById('req-category').value;
    const details = document.getElementById('req-details').value.trim();

    const msg =
      `Hello Ramakrishna Industrial Enterprises,\n` +
      `Name: ${name}\n` +
      `Category: ${category}\n` +
      `Requirement: ${details}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');
    showToast('Opening WhatsApp with your enquiry...');
    enquiryForm.reset();
  });

  // ---- Animated Circuit Network Canvas in Hero ----
  const canvas = document.getElementById('circuit-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: -1000, y: -1000 };

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(58, Math.max(24, Math.floor((width * height) / 24000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.9 + 1.1,
        pulse: Math.random() * Math.PI * 2
      }));
    }

    canvas.parentElement.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = -1000;
      mouse.y = -1000;
    });

    let rafId = null;
    function draw() {
      ctx.clearRect(0, 0, width, height);

      const maxDist = 140;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        a.pulse += 0.03;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.28;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Mouse attraction glow line
        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 170) {
          const mAlpha = (1 - mdist / 170) * 0.55;
          ctx.strokeStyle = `rgba(103, 232, 249, ${mAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Node dot
        const glow = 0.45 + Math.sin(a.pulse) * 0.25;
        ctx.fillStyle = `rgba(125, 211, 252, ${glow.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }
})();
