/* =========================================
   script.js — 정지훈 Profile Site (v2)
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-loaded');

  // 1. Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Navbar scroll
  const navbar = document.getElementById('navbar');

  // 3. Active nav link
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    const pos = window.scrollY + 90;
    sections.forEach(sec => {
      const id = sec.getAttribute('id');
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        navLinks.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateActiveLink();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 4. Smooth scroll + close menu
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar ? navbar.offsetHeight : 0;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
      closeMobileMenu();
      // 스크롤 완료 후 해당 섹션 reveal 표시 (smooth scroll 끝나면 한 번 더 체크)
      setTimeout(() => revealCheck(), 400);
    });
  });

  // 4-1. 페이지 로드 시 URL 해시(#about, #skills 등)가 있으면 해당 섹션으로 스크롤하고 화면 표시
  function scrollToHashSection() {
    const hash = window.location.hash;
    if (!hash) return;
    const target = document.querySelector(hash);
    if (!target) return;
    const offset = navbar ? navbar.offsetHeight : 0;
    const top = target.offsetTop - offset;
    try {
      window.scrollTo({ top, behavior: 'instant' });
    } catch (_) {
      window.scrollTo(0, top);
    }
    // 레이아웃 적용 후 해당 영역의 .reveal 요소가 보이도록 한 번 더 체크
    requestAnimationFrame(() => {
      revealCheck();
      setTimeout(revealCheck, 100);
    });
  }
  // DOM 로드 직후 한 번, 그리고 브라우저가 해시 스크롤을 적용한 뒤 한 번 실행
  scrollToHashSection();
  window.addEventListener('load', () => {
    if (window.location.hash) scrollToHashSection();
  });
  window.addEventListener('hashchange', scrollToHashSection);

  // 5. Hamburger / mobile menu
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  let menuOpen = false;

  function openMobileMenu() {
    menuOpen = true;
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-label', '메뉴 닫기');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileMenu() {
    menuOpen = false;
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-label', '메뉴 열기');
    document.body.style.overflow = '';
  }

  hamburger?.addEventListener('click', () => menuOpen ? closeMobileMenu() : openMobileMenu());

  document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', closeMobileMenu));
  document.addEventListener('click', e => {
    if (menuOpen && !navbar.contains(e.target)) closeMobileMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && menuOpen) closeMobileMenu();
  });

  // 6. Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');

  function revealCheck() {
    revealEls.forEach(el => {
      if (el.classList.contains('visible')) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        const delay = parseFloat(el.style.animationDelay || '0') * 1000;
        setTimeout(() => {
          el.classList.add('visible');
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, delay);
      }
    });
  }

  window.addEventListener('scroll', revealCheck, { passive: true });
  revealCheck();

  // 7. Skill progress bars
  const skillBars = document.querySelectorAll('.skill-bar');

  function skillBarCheck() {
    skillBars.forEach(bar => {
      if (bar._animated) return;
      if (bar.getBoundingClientRect().top < window.innerHeight * 0.92) {
        bar._animated = true;
        setTimeout(() => { bar.style.width = bar.dataset.width + '%'; }, 250);
      }
    });
  }

  window.addEventListener('scroll', skillBarCheck, { passive: true });
  skillBarCheck();

  // 8. Counter animation
  const counters = document.querySelectorAll('[data-count]');

  function animateCount(el, target, duration = 1800) {
    const start = performance.now();
    (function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.floor(eased * target);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    })(start);
  }

  function counterCheck() {
    counters.forEach(c => {
      if (c._animated) return;
      if (c.getBoundingClientRect().top < window.innerHeight * 0.92) {
        c._animated = true;
        animateCount(c, parseInt(c.dataset.count, 10));
      }
    });
  }

  window.addEventListener('scroll', counterCheck, { passive: true });
  counterCheck();

  // 9. Contact form (mailto)
  const form = document.getElementById('contact-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
      showToast('성함, 이메일, 메시지를 모두 입력해주세요.', 'error');
      return;
    }

    const sub  = subject ? `[프로필 문의] ${subject}` : `[프로필 문의] ${name}님의 메시지`;
    const body = `안녕하세요, 정지훈 기술사님.\n\n보내는 사람: ${name}\n이메일: ${email}\n\n${message}`;
    window.location.href = `mailto:fsjh35@gmail.com?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
    showToast('이메일 클라이언트가 열립니다.', 'success');
  });

  // 10. Toast notification
  function showToast(msg, type = 'success') {
    document.querySelector('.toast-msg')?.remove();

    const t = document.createElement('div');
    t.className = 'toast-msg';
    const bg   = type === 'success' ? '#f59e0b' : '#ef4444';
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    Object.assign(t.style, {
      position: 'fixed', bottom: '24px', right: '24px', zIndex: '9999',
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '13px 20px',
      background: bg, color: '#000',
      fontFamily: 'Noto Sans KR, Inter, sans-serif',
      fontSize: '13px', fontWeight: '700',
      borderRadius: '10px',
      boxShadow: '0 8px 28px rgba(0,0,0,0.4)',
      transform: 'translateY(60px)', opacity: '0',
      transition: 'transform 0.3s ease, opacity 0.3s ease',
      maxWidth: '300px',
    });
    t.innerHTML = `<i class="fas ${icon}"></i><span>${msg}</span>`;
    document.body.appendChild(t);

    requestAnimationFrame(() => requestAnimationFrame(() => {
      t.style.transform = 'translateY(0)';
      t.style.opacity   = '1';
    }));
    setTimeout(() => {
      t.style.transform = 'translateY(60px)';
      t.style.opacity   = '0';
      setTimeout(() => t.remove(), 320);
    }, 3500);
  }

  // 11. Hero SVG scan line — CSS handles animation, just ensure it loops
  // (defined in style.css via @keyframes svgScan)

  // 12. Subtle hero parallax (desktop only)
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      window.innerWidth > 768) {
    const heroRight = document.querySelector('.hero-right');
    window.addEventListener('scroll', () => {
      if (window.scrollY < window.innerHeight && heroRight) {
        heroRight.style.transform = `translateY(${window.scrollY * 0.06}px)`;
      }
    }, { passive: true });
  }

});
