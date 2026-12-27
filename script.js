/* Keli Foundry — V4 원페이지 스크립트
   헤더 상태 · 모바일 메뉴 · 스크롤 등장 · 내비 스파이 · 견적 문의 메일 연결 */
(function () {
  'use strict';

  var MAIL_TO = 'kelifoundry.official@gmail.com';

  /* ---------- header state ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');

  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!document.body.classList.contains('nav-open'));
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        setNav(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && document.body.classList.contains('nav-open')) setNav(false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    reveals.forEach(function (el) { revealIO.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- nav scroll spy ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var linkMap = {};
  navLinks.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    if (!linkMap[id]) linkMap[id] = [];
    linkMap[id].push(a);
  });
  if ('IntersectionObserver' in window) {
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        (linkMap[en.target.id] || []).forEach(function (a) { a.classList.add('is-active'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    Object.keys(linkMap).forEach(function (id) { spyIO.observe(document.getElementById(id)); });
  }

  /* ---------- inquiry form → mailto ---------- */
  var form = document.getElementById('inquiryForm');
  if (form) {
    var status = document.getElementById('form-status');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var types = Array.prototype.slice
        .call(form.querySelectorAll('input[name="type"]:checked'))
        .map(function (c) { return c.value; });

      if (types.length === 0) {
        if (status) {
          status.style.color = '#d9508a';
          status.textContent = '문의 유형을 하나 이상 선택해 주세요.';
        }
        var typeField = document.getElementById('typeField');
        if (typeField && typeField.scrollIntoView) {
          typeField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      function val(id) {
        var el = document.getElementById(id);
        return el ? String(el.value || '').trim() : '';
      }

      var company = val('f-company');
      var qty = val('f-qty') || '미정';
      var due = val('f-due') || '미정';

      var lines = [
        '회사 / 브랜드명: ' + company,
        '담당자명: ' + val('f-name'),
        '연락처: ' + val('f-phone'),
        '이메일: ' + val('f-email'),
        '문의 유형: ' + types.join(', '),
        '예상 수량: ' + qty,
        '희망 납기: ' + due,
        '',
        '[문의 내용]',
        val('f-msg')
      ];

      var subject = '[켈리파운더리 견적 문의] ' + company + ' — ' + types.join(', ');
      var href = 'mailto:' + MAIL_TO
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(lines.join('\n'));

      if (status) {
        status.style.color = '#2f9e80';
        status.textContent = '메일 앱이 열립니다. 열리지 않으면 ' + MAIL_TO + ' 으로 직접 보내 주세요.';
      }
      window.location.href = href;
    });
  }

  /* ---------- year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
