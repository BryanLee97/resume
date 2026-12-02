(function () {
  // Anti-scraper obfuscated contact details (assembled only on user interaction)
  var E_USER = [108, 101, 101, 119, 101, 110, 98, 114, 121, 97, 110];
  var E_HOST = [103, 109, 97, 105, 108, 46, 99, 111, 109];
  var P_DISP = [43, 54, 53, 32, 56, 53, 50, 51, 32, 56, 56, 57, 54];
  var P_HREF = [43, 54, 53, 56, 53, 50, 51, 56, 56, 57, 54];

  function decodeCodes(arr) {
    return String.fromCharCode.apply(null, arr);
  }

  function getEmail() {
    return decodeCodes(E_USER) + String.fromCharCode(64) + decodeCodes(E_HOST);
  }

  function getPhoneDisplay() {
    return decodeCodes(P_DISP);
  }

  function getPhoneHref() {
    return 'tel:' + decodeCodes(P_HREF);
  }

  function getMailtoHref(subject, body) {
    var base = 'mailto:' + getEmail();
    var params = [];
    if (subject) params.push('subject=' + encodeURIComponent(subject));
    if (body) params.push('body=' + encodeURIComponent(body));
    return params.length ? base + '?' + params.join('&') : base;
  }

  function copyText(text, btn, defaultLabel) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          btn.textContent = 'Copied \u2713';
          clearTimeout(btn._copyTimer);
          btn._copyTimer = setTimeout(function () {
            btn.textContent = defaultLabel;
          }, 2000);
        })
        .catch(function () {
          window.prompt('Copy to clipboard:', text);
        });
    } else {
      window.prompt('Copy to clipboard:', text);
    }
  }

  window.BryanSiteContact = {
    getEmail: getEmail,
    getPhoneDisplay: getPhoneDisplay,
    getPhoneHref: getPhoneHref,
    getMailtoHref: getMailtoHref,
    copyText: copyText
  };

  // Sticky Navbar Dropdown & Mobile Menu (shared across all pages, zero inline JS)
  var dropdownWrapper = document.getElementById('cert-dropdown-wrapper');
  var dropdownBtn = document.getElementById('cert-dropdown-btn');
  var dropdownMenu = document.getElementById('cert-dropdown-menu');
  var chevron = document.getElementById('cert-dropdown-chevron');
  var mobileBtn = document.getElementById('mobile-menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');

  function setDropdown(open, restoreFocus) {
    if (!dropdownMenu || !dropdownBtn || !chevron) return;
    dropdownMenu.classList.toggle('hidden', !open);
    dropdownBtn.setAttribute('aria-expanded', String(open));
    chevron.classList.toggle('rotate-180', open);
    if (!open && restoreFocus) {
      dropdownBtn.focus();
    }
  }

  function setMobileMenu(open, restoreFocus) {
    if (!mobileMenu || !mobileBtn) return;
    mobileMenu.classList.toggle('hidden', !open);
    mobileBtn.setAttribute('aria-expanded', String(open));
    if (!open && restoreFocus) {
      mobileBtn.focus();
    }
  }

  if (dropdownWrapper && dropdownBtn && dropdownMenu && chevron) {
    dropdownBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setDropdown(dropdownMenu.classList.contains('hidden'), false);
    });

    document.addEventListener('click', function (e) {
      if (!dropdownWrapper.contains(e.target) && !dropdownMenu.classList.contains('hidden')) {
        setDropdown(false, false);
      }
    });
  }

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', function () {
      setMobileMenu(mobileMenu.classList.contains('hidden'), false);
    });

    document.querySelectorAll('.mobile-nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenu(false, false);
      });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (dropdownMenu && !dropdownMenu.classList.contains('hidden')) {
      var insideDropdown = dropdownWrapper && dropdownWrapper.contains(document.activeElement);
      setDropdown(false, insideDropdown);
    }
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
      var insideMobile = mobileMenu.contains(document.activeElement);
      setMobileMenu(false, insideMobile);
    }
  });

  // Print Resume Button (CSP-safe replacement for inline onclick)
  var printBtn = document.getElementById('print-resume-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // Obfuscated Email Reveal Controls (with keyboard focus restoration)
  document.querySelectorAll('[data-reveal-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = getEmail();
      var variant = btn.getAttribute('data-reveal-email');

      if (variant === 'card') {
        var wrap = document.createElement('div');
        wrap.className = 'flex items-center justify-between gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-xl px-4 py-3';
        var link = document.createElement('a');
        link.href = getMailtoHref();
        link.className = 'text-sm font-semibold text-white hover:underline truncate';
        link.textContent = email;

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'px-2.5 py-1 rounded-lg bg-white text-red-700 hover:bg-red-50 text-xs font-semibold shrink-0 transition-colors';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', function () {
          copyText(email, copyBtn, 'Copy');
        });

        wrap.appendChild(link);
        wrap.appendChild(copyBtn);
        btn.replaceWith(wrap);
        link.focus();
      } else {
        var span = document.createElement('span');
        span.className = 'inline-flex items-center gap-2';
        var a = document.createElement('a');
        a.href = getMailtoHref();
        a.className = 'font-medium text-red-700 hover:underline';
        a.textContent = email;

        var cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.className = 'px-2 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors';
        cBtn.textContent = 'Copy';
        cBtn.addEventListener('click', function () {
          copyText(email, cBtn, 'Copy');
        });

        span.appendChild(a);
        span.appendChild(cBtn);
        btn.replaceWith(span);
        a.focus();
      }
    });
  });

  // Obfuscated Phone Reveal Controls (with keyboard focus restoration)
  document.querySelectorAll('[data-reveal-phone]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var phone = getPhoneDisplay();
      var variant = btn.getAttribute('data-reveal-phone');

      if (variant === 'card') {
        var wrap = document.createElement('div');
        wrap.className = 'flex items-center justify-between gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-xl px-4 py-3';
        var link = document.createElement('a');
        link.href = getPhoneHref();
        link.className = 'text-sm font-semibold text-white hover:underline';
        link.textContent = phone;

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'px-2.5 py-1 rounded-lg bg-white text-red-700 hover:bg-red-50 text-xs font-semibold shrink-0 transition-colors';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', function () {
          copyText(phone, copyBtn, 'Copy');
        });

        wrap.appendChild(link);
        wrap.appendChild(copyBtn);
        btn.replaceWith(wrap);
        link.focus();
      } else {
        var span = document.createElement('span');
        span.className = 'inline-flex items-center gap-2';
        var a = document.createElement('a');
        a.href = getPhoneHref();
        a.className = 'font-medium text-red-700 hover:underline';
        a.textContent = phone;

        var cBtn = document.createElement('button');
        cBtn.type = 'button';
        cBtn.className = 'px-2 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors';
        cBtn.textContent = 'Copy';
        cBtn.addEventListener('click', function () {
          copyText(phone, cBtn, 'Copy');
        });

        span.appendChild(a);
        span.appendChild(cBtn);
        btn.replaceWith(span);
        a.focus();
      }
    });
  });

  // Safe Contact Form (honeypot anti-spam + email validation + rate cooldown + Formspree/Web3Forms ready)
  var contactForm = document.getElementById('safe-contact-form');
  var statusBox = document.getElementById('contact-form-status');
  var lastSubmitTs = 0;
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (contactForm && statusBox) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Honeypot check: bots auto-fill hidden "website" field
      var honeypot = contactForm.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== '') {
        statusBox.className = 'mt-3 text-xs font-medium text-emerald-200';
        statusBox.textContent = 'Thank you! Your message has been received.';
        contactForm.reset();
        return;
      }

      var now = Date.now();
      if (now - lastSubmitTs < 10000) {
        statusBox.className = 'mt-3 text-xs font-medium text-amber-200';
        statusBox.textContent = 'Please wait a few seconds before sending another message.';
        return;
      }

      var nameEl = contactForm.querySelector('#cf-name');
      var emailEl = contactForm.querySelector('#cf-email');
      var subjectEl = contactForm.querySelector('#cf-subject');
      var messageEl = contactForm.querySelector('#cf-message');

      var nameVal = nameEl ? nameEl.value.trim() : '';
      var emailVal = emailEl ? emailEl.value.trim() : '';
      var subjectVal = (subjectEl ? subjectEl.value.trim() : '') || 'Operations Role Inquiry';
      var messageVal = messageEl ? messageEl.value.trim() : '';

      if (!nameVal || !emailVal || !messageVal) {
        statusBox.className = 'mt-3 text-xs font-medium text-amber-200';
        statusBox.textContent = 'Please fill in your name, email, and message.';
        return;
      }

      if (!emailPattern.test(emailVal)) {
        statusBox.className = 'mt-3 text-xs font-medium text-amber-200';
        statusBox.textContent = 'Please enter a valid email address (e.g. name@company.com).';
        if (emailEl) emailEl.focus();
        return;
      }

      var endpoint = (contactForm.getAttribute('data-endpoint') || '').trim();

      // Optional Formspree / Web3Forms direct POST when configured
      if (endpoint) {
        lastSubmitTs = now;
        statusBox.className = 'mt-3 text-xs font-medium text-red-100';
        statusBox.textContent = 'Sending message securely...';

        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            subject: subjectVal,
            message: messageVal
          })
        })
          .then(function (resp) {
            if (!resp.ok) throw new Error('Request failed');
            statusBox.className = 'mt-3 text-xs font-semibold text-emerald-200';
            statusBox.textContent = 'Message sent! Thank you for reaching out — Bryan will reply soon.';
            contactForm.reset();
          })
          .catch(function () {
            lastSubmitTs = 0; // Allow immediate retry after transient failure
            statusBox.className = 'mt-3 text-xs font-medium text-amber-200';
            statusBox.textContent = 'Could not reach form server. Click "Reveal Email" to contact Bryan directly.';
          });
        return;
      }

      // Default zero-backend mode: opens visitor's mail client via obfuscated JS mailto
      var fullBody =
        'Hi Bryan,\n\n' +
        messageVal +
        '\n\n—\nFrom: ' +
        nameVal +
        '\nReply-To: ' +
        emailVal;

      var mailtoUrl = getMailtoHref('[Resume Inquiry] ' + subjectVal, fullBody);
      if (mailtoUrl.length > 1900) {
        statusBox.className = 'mt-3 text-xs font-medium text-amber-200';
        statusBox.textContent = 'Your message is a bit long for automatic email drafting. Please shorten it slightly or click "Reveal Email" to send directly.';
        return;
      }

      lastSubmitTs = now;
      window.location.href = mailtoUrl;
      statusBox.className = 'mt-3 text-xs font-medium text-emerald-200';
      statusBox.textContent = 'Opening your email app with your drafted message. If nothing opened, click "Reveal Email" on the left to copy Bryan\'s address.';
    });
  }
})();
