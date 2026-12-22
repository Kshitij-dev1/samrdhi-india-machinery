(() => {
  const googleSheetEndpoint = 'https://script.google.com/macros/s/AKfycbyf45IK59c-IINe12ceRPH5mhDiV79FiHeRffkClyYsTM624d4IQg0RqutHMH6Mc7zZnA/exec';
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menuButton.textContent = open ? '\u00d7' : '\u2630';
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      menuButton.textContent = '\u2630';
    }));
  }

  document.querySelectorAll('.product-card[data-card-href]').forEach(card => {
    card.addEventListener('click', event => {
      if (!event.target.closest('a')) location.href = card.dataset.cardHref;
    });
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        location.href = card.dataset.cardHref;
      }
    });
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    const startCarousel = (selector, counterSelector, intervalMs) => {
      document.querySelectorAll(selector).forEach(carousel => {
        const slides = [...carousel.querySelectorAll('img')];
        const counter = carousel.querySelector(counterSelector);
        if (slides.length < 2 || !counter) return;
        let index = 0;
        let timer;
        const advance = () => {
          slides[index].classList.remove('active');
          index = (index + 1) % slides.length;
          slides[index].classList.add('active');
          counter.textContent = `${index + 1} / ${slides.length}`;
        };
        const start = () => {
          slides.forEach(slide => { slide.loading = 'eager'; });
          if (!timer) timer = window.setInterval(advance, intervalMs);
        };
        const stop = () => {
          if (timer) window.clearInterval(timer);
          timer = undefined;
        };
        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => entry.isIntersecting ? start() : stop());
          }, { threshold: 0.2 });
          observer.observe(carousel);
        } else {
          start();
        }
      });
    };
    startCarousel('.carpet-carousel', '.carpet-count', 3900);
    startCarousel('.dryer-carousel', '.dryer-count', 4000);
    startCarousel('.scrubber-carousel', '.carousel-count', 3200);
    startCarousel('.washing-carousel', '.washing-count', 3600);
  }

  const form = document.querySelector('#enquiry-form');
  if (form) {
    const productField = form.querySelector('#product');
    document.querySelectorAll('[data-product]').forEach(link => link.addEventListener('click', () => {
      if (productField) productField.value = link.dataset.product;
    }));
    const requestedProduct = new URLSearchParams(location.search).get('product');
    if (productField && requestedProduct && [...productField.options].some(option => option.value === requestedProduct || option.text === requestedProduct)) {
      productField.value = requestedProduct;
    }
    const year = document.querySelector('#year');
    if (year) year.textContent = new Date().getFullYear();
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const status = document.querySelector('.form-status');
      if (googleSheetEndpoint) {
        const responseFrame = document.querySelector('#sheet-response');
        if (!responseFrame) return;
        const submitButton = form.querySelector('[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        responseFrame.addEventListener('load', () => {
          if (submitButton) submitButton.disabled = false;
          if (status) {
            status.textContent = 'Thank you. Your enquiry has been submitted.';
            status.style.display = 'block';
          }
          form.reset();
        }, { once: true });
        form.action = googleSheetEndpoint;
        form.method = 'POST';
        form.target = 'sheet-response';
        form.submit();
        return;
      }
      const subject = encodeURIComponent(`Product enquiry: ${data.get('product')}`);
      const body = encodeURIComponent(`Name: ${data.get('name')}\nCompany: ${data.get('company') || 'Not provided'}\nEmail: ${data.get('email')}\nPhone: ${data.get('phone') || 'Not provided'}\nProduct: ${data.get('product')}\n\nRequirements:\n${data.get('message') || 'Not provided'}`);
      if (status) status.style.display = 'block';
      location.href = `mailto:ajay.singh@samrdhind.com?subject=${subject}&body=${body}`;
    });
  }

  document.querySelectorAll('.contact-quick').forEach(contact => {
    let closeTimer;
    const stopTimer = () => { window.clearTimeout(closeTimer); closeTimer = undefined; };
    const scheduleClose = (delay = 750) => {
      stopTimer();
      closeTimer = window.setTimeout(() => { contact.open = false; }, delay);
    };
    contact.addEventListener('toggle', () => {
      if (!contact.open) { stopTimer(); return; }
      if (window.matchMedia('(hover: hover)').matches && contact.matches(':hover')) stopTimer();
      else scheduleClose(8000);
    });
    contact.querySelector('.contact-options')?.addEventListener('pointerdown', () => scheduleClose(8000));
    contact.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover)').matches) stopTimer();
    });
    contact.addEventListener('pointerleave', () => {
      if (window.matchMedia('(hover: hover)').matches && contact.open) scheduleClose();
    });
    contact.addEventListener('focusin', stopTimer);
    contact.addEventListener('focusout', event => {
      if (!contact.contains(event.relatedTarget) && contact.open) scheduleClose();
    });
    document.addEventListener('click', event => {
      if (contact.open && !contact.contains(event.target)) contact.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') contact.open = false;
    });
  });
})();
