/* Keli Foundry — V4 원페이지 스크립트
   헤더 상태 · 모바일 메뉴 · 스크롤 등장 · 내비 스파이 · 견적 문의 메일 연결 */
(function () {
  'use strict';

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

    var address = document.getElementById('mail-to');
    var recipient = address ? address.textContent.trim() : 'kelifoundry.official@gmail.com';
    var manual = document.getElementById('manual-copy');
    var copyAddress = document.getElementById('copy-address');
    var copyInquiry = document.getElementById('copy-inquiry');

    // WebKit can restore these controls before this script runs on Back.
    var item = new URLSearchParams(location.search).get('item');
    var inquiryText = document.getElementById('f-msg');
    if (item && !inquiryText.value && !getTypes().length) {
      inquiryText.value = item + ' 문의\n희망 용량 및 요청 사항 ';
      var finishedProduct = ['OEM', 'ODM', '키링 향수'].includes(item);
      form.querySelectorAll('input[name="type"]')[finishedProduct ? 0 : 1].checked = true;
    }

    function message(text, error) {
      if (status) {
        status.style.color = error ? '#9a302b' : '';
        status.textContent = text;
      }
      if (manual) {
        manual.hidden = true;
        manual.value = '';
      }
    }

    form.addEventListener('input', function () { message(''); });

    function getTypes() {
      return Array.prototype.map.call(
        form.querySelectorAll('input[name="type"]:checked'),
        function (c) { return c.value; }
      );
    }

    function inquiry(types) {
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
        '문의 유형: ' + (types.join(', ') || '미정'),
        '예상 수량: ' + qty,
        '희망 납기: ' + due,
        '',
        '[문의 내용]',
        val('f-msg')
      ];

      return {
        subject: '[켈리파운더리 견적 문의] ' + company + ' — ' + types.join(', '),
        body: lines.join('\n')
      };
    }

    async function copy(text, label) {
      try {
        await navigator.clipboard.writeText(text);
        message(label + ' 복사 완료. 메일 앱이나 웹메일에 붙여 넣어 직접 보내 주세요.');
      } catch (err) {
        message('자동 복사가 되지 않았습니다. 아래 선택된 내용을 길게 누르거나 복사해 주세요.');
        manual.hidden = false;
        manual.value = text;
        manual.focus();
        manual.select();
      }
    }

    if (copyAddress) copyAddress.addEventListener('click', function () {
      copy(recipient, '주소');
    });
    if (copyInquiry) copyInquiry.addEventListener('click', function () {
      copy(inquiry(getTypes()).body, '문의 내용');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      message('');
      if (!form.reportValidity()) return;
      var types = getTypes();
      if (!types.length) {
        var firstType = form.querySelector('input[name="type"]');
        firstType.setCustomValidity('문의 유형을 하나 이상 선택해 주세요.');
        firstType.reportValidity();
        firstType.setCustomValidity('');
        return;
      }
      var draft = inquiry(types);
      message('아직 발송되지 않았습니다. 메일 앱이 열리지 않으면 ‘문의 내용 복사’를 이용해 주세요.');
      window.location.href = 'mailto:' + recipient
        + '?subject=' + encodeURIComponent(draft.subject)
        + '&body=' + encodeURIComponent(draft.body);
    });
  }

  /* ---------- year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
