(function () {
  if (document.getElementById('nav-agent-root')) return;

  var isHomePage = /(^|\/)(index\.html)?$/i.test(window.location.pathname) || window.location.pathname.endsWith('/');
  var currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // Ordered with specific document matches (e.g., transcript) evaluated before broader terms
  var CREDENTIALS = [
    {
      label: 'Hazardous Substances Management (WSQ)',
      sub: 'Statement of Attainment \u2022 Aug 2026',
      href: 'page-hazardous-substances.html',
      keywords: ['hazardous', 'hazardous substances', 'mhs', 'chemical', 'wsh', 'avanta']
    },
    {
      label: 'Go-the-Extra-Mile Service (WSQ)',
      sub: 'Service Excellence \u2022 Sep 2017',
      href: 'page-service-excellence.html',
      keywords: ['extra mile', 'go-the-extra-mile', 'service excellence', 'customer service', 'sqc']
    },
    {
      label: 'Republic Polytechnic Transcript',
      sub: 'Academic Record \u2022 GPA 2.92',
      href: 'page-rp-transcript.html',
      keywords: ['rp transcript', 'polytechnic transcript', 'transcript', 'gpa', 'grades', 'modules']
    },
    {
      label: 'Republic Polytechnic Certificate',
      sub: 'Diploma in Business Info Systems',
      href: 'page-rp-certificate.html',
      keywords: ['rp certificate', 'rp cert', 'diploma', 'polytechnic', 'republic polytechnic']
    },
    {
      label: 'Secondary School Certificate',
      sub: 'GCE O-Level Results \u2022 2013',
      href: 'page-secondary-cert.html',
      keywords: ['secondary', 'o-level', 'olevel', 'o level', 'ordinary level']
    },
    {
      label: 'Primary School Certificate',
      sub: 'PSLE Results \u2022 2009',
      href: 'page-primary-cert.html',
      keywords: ['primary', 'psle', 'anglo-chinese', 'acs junior']
    }
  ];

  // Display order in the full Certificates list (1 through 6)
  var CREDENTIALS_DISPLAY_ORDER = [
    'page-hazardous-substances.html',
    'page-service-excellence.html',
    'page-rp-certificate.html',
    'page-rp-transcript.html',
    'page-secondary-cert.html',
    'page-primary-cert.html'
  ];

  function matchesWholeWord(query, keyword) {
    var escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|\\W)' + escaped + '($|\\W)', 'i').test(query);
  }

  function getContactHelper() {
    if (window.BryanSiteContact) return window.BryanSiteContact;
    var decode = function (arr) { return String.fromCharCode.apply(null, arr); };
    var getEmail = function () {
      return decode([108, 101, 101, 119, 101, 110, 98, 114, 121, 97, 110]) +
        String.fromCharCode(64) +
        decode([103, 109, 97, 105, 108, 46, 99, 111, 109]);
    };
    var getPhoneDisplay = function () {
      return decode([43, 54, 53, 32, 56, 53, 50, 51, 32, 56, 56, 57, 54]);
    };
    var getPhoneHref = function () {
      return 'tel:' + decode([43, 54, 53, 56, 53, 50, 51, 56, 56, 57, 54]);
    };
    return {
      getEmail: getEmail,
      getPhoneDisplay: getPhoneDisplay,
      getPhoneHref: getPhoneHref,
      getMailtoHref: function () { return 'mailto:' + getEmail(); },
      copyText: function (text, btn, defaultLabel) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(text)
            .then(function () {
              btn.textContent = 'Copied \u2713';
              clearTimeout(btn._copyTimer);
              btn._copyTimer = setTimeout(function () { btn.textContent = defaultLabel; }, 2000);
            })
            .catch(function () {
              window.prompt('Copy to clipboard:', text);
            });
        } else {
          window.prompt('Copy to clipboard:', text);
        }
      }
    };
  }

  var root = document.createElement('div');
  root.id = 'nav-agent-root';
  root.className = 'no-print fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 font-sans';

  root.innerHTML =
    '<!-- Proactive Prompt Bubble -->' +
    '<div id="nav-agent-prompt" role="status" aria-live="polite" class="hidden nav-agent-animate max-w-[calc(100vw-2.5rem)] sm:max-w-xs bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-red-200 p-4 text-left">' +
      '<div class="flex items-start justify-between gap-2">' +
        '<div class="flex items-center gap-2">' +
          '<span aria-hidden="true" class="w-7 h-7 rounded-lg bg-red-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">BL</span>' +
          '<p class="text-xs font-bold uppercase tracking-wider text-red-700">Resume Guide</p>' +
        '</div>' +
        '<button type="button" id="nav-agent-prompt-close" aria-label="Dismiss prompt" class="text-gray-500 hover:text-gray-700 p-0.5 rounded-lg">' +
          '<svg aria-hidden="true" focusable="false" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>' +
        '</button>' +
      '</div>' +
      '<p class="mt-2 text-sm text-gray-700 leading-snug">Hi there! Would you like to view <strong>Bryan\'s certificates</strong> or find his <strong>contact &amp; email</strong>?</p>' +
      '<div class="mt-3 flex flex-wrap gap-2">' +
        '<button type="button" data-prompt-action="certs" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-sm transition-colors">View Certificates</button>' +
        '<button type="button" data-prompt-action="contact" class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors">Contact &amp; Email</button>' +
      '</div>' +
    '</div>' +

    '<!-- Interactive Assistant Panel -->' +
    '<div id="nav-agent-panel" class="hidden nav-agent-animate w-[calc(100vw-2.5rem)] sm:w-96 max-h-[78dvh] bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-red-100 flex flex-col overflow-hidden" role="dialog" aria-label="Bryan Lee Resume Navigation Assistant">' +
      '<div class="bg-gradient-to-r from-red-600 to-red-700 px-4 py-3.5 text-white flex items-center justify-between">' +
        '<div class="flex items-center gap-2.5">' +
          '<span aria-hidden="true" class="w-9 h-9 rounded-xl bg-white/15 border border-white/25 font-display font-extrabold text-sm flex items-center justify-center">BL</span>' +
          '<div class="leading-tight">' +
            '<p class="font-display font-bold text-sm">Resume Navigator</p>' +
            '<p class="text-[11px] text-red-100 flex items-center gap-1.5"><span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span>Quick guide to certificates &amp; contact</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" id="nav-agent-close" aria-label="Close navigator" class="p-1.5 rounded-lg text-red-100 hover:text-white hover:bg-white/15 transition-colors">' +
          '<svg aria-hidden="true" focusable="false" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>' +
        '</button>' +
      '</div>' +
      '<div id="nav-agent-messages" role="log" aria-live="polite" class="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC] text-sm"></div>' +
      '<div id="nav-agent-quickbar" class="px-3.5 py-2.5 bg-white border-t border-gray-100 flex flex-wrap gap-1.5">' +
        '<button type="button" data-quick="certs" class="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors">Certificates</button>' +
        '<button type="button" data-quick="contact" class="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors">Contact &amp; Email</button>' +
        '<button type="button" data-quick="resume" class="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-700 text-xs font-medium transition-colors">Resume PDF</button>' +
        '<button type="button" data-quick="sections" class="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-700 text-xs font-medium transition-colors">' + (isHomePage ? 'Jump to Section' : 'Back to Resume') + '</button>' +
      '</div>' +
      '<form id="nav-agent-form" class="p-3 bg-white border-t border-gray-200 flex items-center gap-2">' +
        '<input id="nav-agent-input" type="text" autocomplete="off" aria-label="Ask the Resume Navigator" placeholder="Ask e.g. \'certificates\', \'email\', \'experience\'..." class="flex-1 px-3 py-2 text-xs sm:text-sm rounded-xl border border-gray-300 text-gray-900 placeholder-gray-500 focus-visible:outline-none focus-visible:border-red-500 focus-visible:ring-2 focus-visible:ring-red-500 bg-gray-50 focus:bg-white transition-all" />' +
        '<button type="submit" aria-label="Send message" class="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors shrink-0">' +
          '<svg aria-hidden="true" focusable="false" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 5l7 7-7 7" /></svg>' +
        '</button>' +
      '</form>' +
    '</div>' +

    '<!-- Floating Launcher Button -->' +
    '<button type="button" id="nav-agent-toggle" aria-label="Open Resume Navigator" aria-expanded="false" aria-controls="nav-agent-panel" class="group relative inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white font-semibold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">' +
      '<span aria-hidden="true" class="relative flex h-2.5 w-2.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-200 opacity-75"></span><span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span></span>' +
      '<svg aria-hidden="true" focusable="false" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>' +
      '<span class="hidden sm:inline">Need help navigating?</span>' +
    '</button>';

  document.body.appendChild(root);

  var promptBox = document.getElementById('nav-agent-prompt');
  var promptClose = document.getElementById('nav-agent-prompt-close');
  var panel = document.getElementById('nav-agent-panel');
  var closeBtn = document.getElementById('nav-agent-close');
  var toggleBtn = document.getElementById('nav-agent-toggle');
  var messagesEl = document.getElementById('nav-agent-messages');
  var formEl = document.getElementById('nav-agent-form');
  var inputEl = document.getElementById('nav-agent-input');

  var initialized = false;

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addUserBubble(text) {
    var wrap = document.createElement('div');
    wrap.className = 'flex justify-end';
    var bubble = document.createElement('div');
    bubble.className = 'max-w-[82%] px-3.5 py-2 rounded-2xl rounded-br-sm bg-red-600 text-white text-xs sm:text-sm shadow-sm';
    bubble.textContent = text;
    wrap.appendChild(bubble);
    messagesEl.appendChild(wrap);
    scrollToBottom();
  }

  function addAgentBubble(htmlContent) {
    var wrap = document.createElement('div');
    wrap.className = 'flex items-start gap-2';
    wrap.innerHTML =
      '<span aria-hidden="true" class="mt-0.5 w-6 h-6 rounded-lg bg-red-100 text-red-700 font-bold text-[10px] flex items-center justify-center shrink-0">BL</span>' +
      '<div class="flex-1 max-w-[88%] bg-white border border-gray-200/90 rounded-2xl rounded-tl-sm p-3 text-gray-700 text-xs sm:text-sm shadow-sm space-y-2.5">' +
        htmlContent +
      '</div>';
    messagesEl.appendChild(wrap);
    bindDynamicHandlers(wrap);
    scrollToBottom();
  }

  function showWelcome() {
    addAgentBubble(
      '<p>Hi! I\'m Bryan\'s navigation guide. Would you like to browse his <strong>certificates &amp; transcripts</strong> or find his <strong>contact &amp; email</strong>?</p>' +
      '<div class="flex flex-wrap gap-1.5 pt-1">' +
        '<button type="button" data-inline-action="certs" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors">See Certificates</button>' +
        '<button type="button" data-inline-action="contact" class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors">Find Contact / Email</button>' +
      '</div>'
    );
  }

  function showCertificates() {
    var ordered = CREDENTIALS_DISPLAY_ORDER.map(function (href) {
      return CREDENTIALS.find(function (c) { return c.href === href; });
    }).filter(Boolean);

    var listItems = ordered.map(function (c) {
      var isCurrent = currentFile === c.href.toLowerCase();
      return (
        '<a href="' + c.href + '" class="block px-3 py-2 rounded-xl border ' +
        (isCurrent ? 'bg-red-50 border-red-300 text-red-700' : 'bg-[#F8FAFC] hover:bg-red-50 border-gray-200/80 hover:border-red-300 text-gray-800') +
        ' transition-colors">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-semibold text-xs">' + c.label + '</span>' +
            '<span class="text-red-700 text-xs shrink-0">' + (isCurrent ? 'Viewing' : '&rarr;') + '</span>' +
          '</div>' +
          '<p class="text-[11px] text-gray-600 mt-0.5">' + c.sub + '</p>' +
        '</a>'
      );
    }).join('');

    addAgentBubble(
      '<p>Here are all <strong>6 verified certificates &amp; transcripts</strong>. Click any one to open its viewer page:</p>' +
      '<div class="space-y-1.5">' + listItems + '</div>'
    );
  }

  function showContact() {
    var contactJumpHref = isHomePage ? '#contact' : 'index.html#contact';
    addAgentBubble(
      '<p>To protect against spam bots, Bryan\'s email &amp; phone are revealed on click — or use the <strong>Safe Contact Form</strong> below:</p>' +
      '<div class="space-y-1.5 text-xs">' +
        '<div data-agent-email-slot class="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2">' +
          '<div>' +
            '<p class="text-[10px] uppercase tracking-wider text-gray-600 font-semibold">Email (Anti-Spam Protected)</p>' +
            '<p class="font-medium text-gray-700">Hidden from bots</p>' +
          '</div>' +
          '<button type="button" data-agent-reveal-email class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-[11px] shrink-0 transition-colors">Reveal</button>' +
        '</div>' +
        '<div data-agent-phone-slot class="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2">' +
          '<div>' +
            '<p class="text-[10px] uppercase tracking-wider text-gray-600 font-semibold">Phone (Singapore)</p>' +
            '<p class="font-medium text-gray-700">Hidden from bots</p>' +
          '</div>' +
          '<button type="button" data-agent-reveal-phone class="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-[11px] shrink-0 transition-colors">Reveal</button>' +
        '</div>' +
        '<a href="https://www.linkedin.com/in/bryanlee1997" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between bg-[#F8FAFC] hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-xl px-3 py-2 transition-colors">' +
          '<div>' +
            '<p class="text-[10px] uppercase tracking-wider text-gray-600 font-semibold">LinkedIn</p>' +
            '<p class="font-semibold text-gray-800">linkedin.com/in/bryanlee1997</p>' +
          '</div>' +
          '<span class="text-red-700 font-semibold">Open &nearr;</span>' +
        '</a>' +
      '</div>' +
      '<div class="pt-1 flex flex-wrap gap-2">' +
        '<a href="' + contactJumpHref + '" data-close-on-click class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors">Open Contact Form &darr;</a>' +
      '</div>'
    );
  }

  function showResumePdf() {
    addAgentBubble(
      '<p>You can open or download Bryan\'s original <strong>Operations Manager Resume (PDF)</strong> right here:</p>' +
      '<div class="flex flex-wrap gap-2 pt-1">' +
        '<a href="Bryan_Lee_Operations_Resume.pdf?v=2" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors">View Resume PDF &nearr;</a>' +
        '<a href="Bryan_Lee_Operations_Resume.pdf?v=2" download="Bryan_Lee_Operations_Resume.pdf" class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors">Download PDF</a>' +
      '</div>'
    );
  }

  function showSections() {
    var prefix = isHomePage ? '' : 'index.html';
    addAgentBubble(
      '<p>' + (isHomePage ? 'Jump straight to any section on this page:' : 'Return to any section of Bryan\'s main resume:') + '</p>' +
      '<div class="grid grid-cols-2 gap-1.5 text-xs">' +
        '<a href="' + prefix + '#about" data-close-on-click class="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-red-50 border border-gray-200 hover:border-red-300 font-semibold text-gray-800 hover:text-red-700 transition-colors">Summary &amp; Licenses</a>' +
        '<a href="' + prefix + '#experience" data-close-on-click class="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-red-50 border border-gray-200 hover:border-red-300 font-semibold text-gray-800 hover:text-red-700 transition-colors">Experience</a>' +
        '<a href="' + prefix + '#skills" data-close-on-click class="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-red-50 border border-gray-200 hover:border-red-300 font-semibold text-gray-800 hover:text-red-700 transition-colors">Core Skills</a>' +
        '<a href="' + prefix + '#education" data-close-on-click class="px-3 py-2 rounded-xl bg-[#F8FAFC] hover:bg-red-50 border border-gray-200 hover:border-red-300 font-semibold text-gray-800 hover:text-red-700 transition-colors">Education</a>' +
      '</div>'
    );
  }

  function handleAction(action) {
    if (action === 'certs') {
      addUserBubble('Show me Bryan\'s certificates');
      showCertificates();
    } else if (action === 'contact') {
      addUserBubble('Find contact & email');
      showContact();
    } else if (action === 'resume') {
      addUserBubble('View resume PDF');
      showResumePdf();
    } else if (action === 'sections') {
      addUserBubble(isHomePage ? 'Jump to a resume section' : 'Back to main resume');
      showSections();
    }
  }

  function handleQuery(rawText) {
    var q = rawText.trim().toLowerCase();
    if (!q) return;
    addUserBubble(rawText.trim());

    // Whole-word credential match (avoids partial-word traps like "ERP" -> "rp" or "national service" -> "service")
    var matchedCred = null;
    if (!/\ball\s+cert/i.test(q)) {
      matchedCred = CREDENTIALS.find(function (c) {
        return c.keywords.some(function (k) { return matchesWholeWord(q, k); });
      });
    }

    if (matchedCred) {
      addAgentBubble(
        '<p>I found that document for you:</p>' +
        '<a href="' + matchedCred.href + '" class="block px-3 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 transition-colors">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-semibold text-xs">' + matchedCred.label + '</span>' +
            '<span class="text-xs font-bold shrink-0">Open &rarr;</span>' +
          '</div>' +
          '<p class="text-[11px] text-red-700 mt-0.5">' + matchedCred.sub + '</p>' +
        '</a>' +
        '<button type="button" data-inline-action="certs" class="text-xs font-semibold text-gray-600 hover:text-red-700 underline">Or browse all 6 certificates</button>'
      );
      return;
    }

    if (/\b(email|contact|phone|call|reach|hire|linkedin|number|message|form)\b/i.test(q)) {
      showContact();
    } else if (/\b(cert|certs|certificate|certificates|transcript|transcripts|qualifications|wsq|diploma|school|results|license|licenses|credential|credentials)\b/i.test(q)) {
      showCertificates();
    } else if (/\b(pdf|resume|cv|download|print)\b/i.test(q)) {
      showResumePdf();
    } else if (/\b(experience|work|job|career|skills|competencies|erp|corporate|national service|education|about|summary|home|back)\b/i.test(q)) {
      showSections();
    } else {
      addAgentBubble(
        '<p>I can help you jump right to Bryan\'s <strong>certificates</strong>, <strong>contact &amp; email</strong>, <strong>resume PDF</strong>, or any section of his profile:</p>' +
        '<div class="flex flex-wrap gap-1.5 pt-1">' +
          '<button type="button" data-inline-action="certs" class="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors">See Certificates</button>' +
          '<button type="button" data-inline-action="contact" class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors">Contact &amp; Email</button>' +
          '<button type="button" data-inline-action="sections" class="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors">Resume Sections</button>' +
        '</div>'
      );
    }
  }

  function bindDynamicHandlers(container) {
    var helper = getContactHelper();

    container.querySelectorAll('[data-inline-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleAction(btn.getAttribute('data-inline-action'));
      });
    });

    container.querySelectorAll('[data-agent-reveal-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = helper.getEmail();
        var slot = btn.closest('[data-agent-email-slot]');
        if (!slot) return;
        slot.innerHTML = '';
        var info = document.createElement('div');
        info.className = 'truncate';
        var label = document.createElement('p');
        label.className = 'text-[10px] uppercase tracking-wider text-gray-600 font-semibold';
        label.textContent = 'Email';
        var a = document.createElement('a');
        a.href = helper.getMailtoHref();
        a.className = 'font-semibold text-red-700 hover:underline';
        a.textContent = email;
        info.appendChild(label);
        info.appendChild(a);

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-[11px] shrink-0 transition-colors';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', function () {
          helper.copyText(email, copyBtn, 'Copy');
        });

        slot.appendChild(info);
        slot.appendChild(copyBtn);
        a.focus();
      });
    });

    container.querySelectorAll('[data-agent-reveal-phone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var phone = helper.getPhoneDisplay();
        var slot = btn.closest('[data-agent-phone-slot]');
        if (!slot) return;
        slot.innerHTML = '';
        var info = document.createElement('div');
        var label = document.createElement('p');
        label.className = 'text-[10px] uppercase tracking-wider text-gray-600 font-semibold';
        label.textContent = 'Phone (Singapore)';
        var a = document.createElement('a');
        a.href = helper.getPhoneHref();
        a.className = 'font-semibold text-gray-800 hover:text-red-700 hover:underline';
        a.textContent = phone;
        info.appendChild(label);
        info.appendChild(a);

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-[11px] shrink-0 transition-colors';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', function () {
          helper.copyText(phone, copyBtn, 'Copy');
        });

        slot.appendChild(info);
        slot.appendChild(copyBtn);
        a.focus();
      });
    });

    container.querySelectorAll('[data-close-on-click]').forEach(function (link) {
      link.addEventListener('click', function () {
        if (isHomePage) setPanelOpen(false, false);
      });
    });
  }

  function dismissPrompt() {
    promptBox.classList.add('hidden');
    try { sessionStorage.setItem('navAgentPromptDismissed', '1'); } catch (e) {}
  }

  function setPanelOpen(open, restoreFocus) {
    panel.classList.toggle('hidden', !open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      dismissPrompt();
      if (!initialized) {
        initialized = true;
        showWelcome();
      }
      setTimeout(function () { inputEl.focus(); }, 100);
    } else if (restoreFocus) {
      toggleBtn.focus();
    }
  }

  toggleBtn.addEventListener('click', function () {
    setPanelOpen(panel.classList.contains('hidden'), false);
  });

  closeBtn.addEventListener('click', function () {
    setPanelOpen(false, true);
  });

  promptClose.addEventListener('click', dismissPrompt);

  promptBox.querySelectorAll('[data-prompt-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var action = btn.getAttribute('data-prompt-action');
      setPanelOpen(true, false);
      handleAction(action);
    });
  });

  document.querySelectorAll('[data-quick]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      handleAction(btn.getAttribute('data-quick'));
    });
  });

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var val = inputEl.value;
    inputEl.value = '';
    handleQuery(val);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.classList.contains('hidden')) {
      setPanelOpen(false, true);
    }
  });

  var alreadyDismissed = false;
  try { alreadyDismissed = sessionStorage.getItem('navAgentPromptDismissed') === '1'; } catch (e) {}
  if (!alreadyDismissed) {
    setTimeout(function () {
      if (panel.classList.contains('hidden')) {
        promptBox.classList.remove('hidden');
      }
    }, 1800);
  }
})();
