/* ==========================================================================
   VoltLoop 2.0 — Theme Switcher, 3D Tilt, Particle Canvas & Global UI
   ========================================================================== */

(function applyInitialTheme() {
  try {
    const saved = localStorage.getItem('voltloop_theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefersLight ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (_) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollProgress();
  initNavbar();
  initHeroCanvas();
  init3DTilt();
  initHeroQuickOffer();
  initScrollReveal();
  initCounters();
  initCardSpotlight();
  initFAQ();
  initServicesFilter();
  initCorporateEstimator();
  initContactForm();
  initHomeEquipmentSections();
});

/* 1. Light / Dark Mode Switcher */
function initThemeToggle() {
  const btns = document.querySelectorAll('[data-theme-toggle]');
  if (!btns.length) return;

  const syncLabels = (theme) => {
    btns.forEach((btn) => {
      const label = btn.querySelector('.theme-label');
      if (label) label.textContent = theme === 'light' ? 'Dark' : 'Light';
      btn.setAttribute('aria-pressed', String(theme === 'light'));
    });
  };

  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  syncLabels(current);

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const now = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', now);
      try {
        localStorage.setItem('voltloop_theme', now);
      } catch (_) {}
      syncLabels(now);
      showToast(now === 'light' ? 'Switched to Light Mode' : 'Switched to Dark Mode');
    });
  });
}

/* 2. Top Scroll Progress Bar */
function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = `${pct}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 3. Sticky Glass Navbar & Mobile Menu */
function initNavbar() {
  const toggleBtn = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (toggleBtn && mobileMenu) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* 4. Interactive Hero Constellation Particle Network */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const mouse = { x: -9999, y: -9999 };
  const particles = [];
  const COUNT = 46;

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
  };

  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * (width || 1200),
      y: Math.random() * (height || 600),
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 2 + 1.2
    });
  }

  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const dotColor = isLight ? 'rgba(5, 150, 105, 0.5)' : 'rgba(52, 211, 153, 0.6)';
    const lineRgb = isLight ? '2, 132, 199' : '34, 211, 238';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dist / 135) * 0.25})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 160) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - md / 160) * 0.45})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  };

  requestAnimationFrame(draw);
}

/* 5. Real 3D Perspective Tilt on Hero Showcase & Cards */
function init3DTilt() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;

  const tiltTargets = document.querySelectorAll('[data-tilt], .hero-frame-3d');
  tiltTargets.forEach((el) => {
    const maxAngle = parseFloat(el.dataset.tiltMax || '7');

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-py * maxAngle).toFixed(2);
      const ry = (px * maxAngle).toFixed(2);
      el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

/* 6. Hero Quick-Offer Card Widget */
function initHeroQuickOffer() {
  const form = document.getElementById('heroQuickForm');
  if (!form) return;

  const segBtns = form.querySelectorAll('.seg-btn');
  const qtyGroup = document.getElementById('quickQtyGroup');
  let mode = 'single';

  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      segBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      if (qtyGroup) {
        qtyGroup.style.display = mode === 'bulk' ? 'block' : 'none';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const category = document.getElementById('quickCategory').value;
    const name = document.getElementById('quickName').value.trim();
    const phone = document.getElementById('quickPhone').value.trim();
    const qty = mode === 'bulk' ? document.getElementById('quickQty').value || '10' : '1';

    if (!name || !phone) {
      showToast('Please enter your name and WhatsApp / phone number.');
      return;
    }

    const params = new URLSearchParams({
      category,
      qty,
      name,
      phone
    });
    window.location.href = `quote.html?${params.toString()}`;
  });
}

/* 7. Intersection Observer Scroll Reveals */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* 8. Animated Numeric Counters */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = `${prefix}${val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${target.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((c) => observer.observe(c));
}

/* 9. Interactive Cursor Spotlight on Cards */
function initCardSpotlight() {
  const cards = document.querySelectorAll('.card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    });
  });
}

/* 10. Smooth FAQ Accordion */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const body = item.querySelector('.faq-body');
    if (!trigger || !body) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBody = other.querySelector('.faq-body');
        if (otherBody) otherBody.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = `${body.scrollHeight}px`;
      }
    });
  });
}

/* 11. Services Page Category Filter & Search */
function initServicesFilter() {
  const grid = document.getElementById('servicesCatalog');
  if (!grid) return;

  const tabs = document.querySelectorAll('.tab-btn[data-filter]');
  const searchInput = document.getElementById('serviceSearch');
  const cards = Array.from(grid.querySelectorAll('[data-category]'));
  const emptyState = document.getElementById('emptyCatalog');

  let activeFilter = 'all';

  const applyFilter = () => {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const cat = card.dataset.category || '';
      const text = card.textContent.toLowerCase();
      const matchesCat = activeFilter === 'all' || cat === activeFilter;
      const matchesQuery = !query || text.includes(query);

      if (matchesCat && matchesQuery) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
  }
}

/* 12. Corporate B2B Decommissioning Quick Estimator */
function initCorporateEstimator() {
  const form = document.getElementById('b2bFleetForm');
  if (!form) return;

  const racksInput = document.getElementById('b2bRacks');
  const workstationsInput = document.getElementById('b2bWorkstations');
  const wipeSelect = document.getElementById('b2bWipe');
  const outEstimate = document.getElementById('b2bEstimateOut');
  const outTimeline = document.getElementById('b2bTimelineOut');

  const updateB2B = () => {
    const servers = Math.max(0, parseInt(racksInput.value || '0', 10));
    const pcs = Math.max(0, parseInt(workstationsInput.value || '0', 10));
    const wipeMode = wipeSelect ? wipeSelect.value : 'nist';

    const baseMin = servers * 1100 + pcs * 420;
    const baseMax = servers * 2800 + pcs * 950;
    const wipeFeeNote = wipeMode === 'shred' ? ' (incl. On-Site Shredding)' : ' (incl. NIST 800-88 Certs)';

    if (outEstimate) {
      outEstimate.textContent = `AED ${baseMin.toLocaleString()} – ${baseMax.toLocaleString()}${wipeFeeNote}`;
    }
    if (outTimeline) {
      const totalUnits = servers + pcs;
      outTimeline.textContent = totalUnits > 80 ? '48–72 Hours Turnaround' : '24-Hour Express Fleet Pickup';
    }
  };

  [racksInput, workstationsInput, wipeSelect].forEach((el) => {
    if (el) el.addEventListener('input', updateB2B);
  });
  updateB2B();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const company = document.getElementById('b2bCompany').value.trim();
    const email = document.getElementById('b2bEmail').value.trim();
    if (!company || !email) {
      showToast('Please enter your company name and work email.');
      return;
    }
    const refId = `ITAD-${Math.floor(10000 + Math.random() * 89999)}`;
    const resultBox = document.getElementById('b2bResult');
    if (resultBox) {
      resultBox.innerHTML = `
        <strong>RFP Submitted — Reference #${refId}</strong><br>
        Our Corporate ITAD Desk will send a formal asset valuation & NDA package to <strong>${escapeHtml(email)}</strong> within 2 business hours.
      `;
      resultBox.style.display = 'block';
    }
    showToast(`Corporate ITAD request #${refId} received!`);
    form.reset();
    updateB2B();
  });
}

/* 13. Contact Form Handler */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    if (!name || !phone) {
      showToast('Please provide your name and phone/WhatsApp number.');
      return;
    }
    const ticket = `MSG-${Math.floor(1000 + Math.random() * 8999)}`;
    const box = document.getElementById('contactSuccess');
    if (box) {
      box.style.display = 'block';
      box.innerHTML = `<strong>Message Sent (${ticket})!</strong> Thanks ${escapeHtml(name)} — our Dubai pickup coordinator will reply shortly.`;
    }
    showToast('Inquiry sent! We usually respond in under 15 minutes.');
    form.reset();
  });
}

/* 14. Home Page: Choose What You Want to Sell & Tell Us About Your Equipment */
function initHomeEquipmentSections() {
  const sellGrid = document.getElementById('sellChoiceGrid');
  const eqForm = document.getElementById('homeEquipmentForm');
  const eqCategorySelect = document.getElementById('eqCategory');
  const eqPhotoInput = document.getElementById('eqPhotos');
  const eqPhotoPreview = document.getElementById('homePhotoPreview');
  const tellSection = document.getElementById('tell-equipment');

  if (sellGrid && eqCategorySelect) {
    const sellCards = sellGrid.querySelectorAll('[data-sell-cat]');
    sellCards.forEach((card) => {
      card.addEventListener('click', () => {
        const chosen = card.dataset.sellCat;
        sellCards.forEach((c) => c.classList.remove('active-choice'));
        card.classList.add('active-choice');
        eqCategorySelect.value = chosen;

        if (tellSection) {
          tellSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setTimeout(() => {
          document.getElementById('eqBrand')?.focus();
        }, 450);
        showToast(`Selected "${chosen}" — fill in your equipment details below.`);
      });
    });
  }

  if (eqPhotoInput && eqPhotoPreview) {
    eqPhotoInput.addEventListener('change', () => {
      eqPhotoPreview.innerHTML = '';
      const files = Array.from(eqPhotoInput.files || []).slice(0, 6);
      files.forEach((file) => {
        const wrap = document.createElement('div');
        wrap.className = 'photo-thumb';
        const img = document.createElement('img');
        img.alt = file.name;
        img.src = URL.createObjectURL(file);
        img.onload = () => URL.revokeObjectURL(img.src);
        wrap.appendChild(img);
        eqPhotoPreview.appendChild(wrap);
      });
    });
  }

  if (eqForm) {
    eqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const sellerType = document.getElementById('eqSellerType').value;
      const category = eqCategorySelect ? eqCategorySelect.value : '';
      const brand = document.getElementById('eqBrand').value.trim();
      const model = document.getElementById('eqModel').value.trim();
      const specs = document.getElementById('eqSpecs').value.trim();
      const condition = document.getElementById('eqCondition').value;
      const qty = document.getElementById('eqQty').value || '1';
      const expected = document.getElementById('eqExpectedPrice').value.trim();
      const emirate = document.getElementById('eqEmirate').value;
      const area = document.getElementById('eqArea').value.trim();
      const fullName = document.getElementById('eqFullName').value.trim();
      const phone = document.getElementById('eqPhone').value.trim();
      const whatsapp = document.getElementById('eqWhatsapp').value.trim();

      if (!brand || !model || !fullName || !phone || !whatsapp) {
        showToast('Please fill in all required fields (*).');
        return;
      }

      const refId = `VL-EQ-${Math.floor(1000 + Math.random() * 8999)}`;
      const resultBox = document.getElementById('homeEquipmentResult');

      if (resultBox) {
        resultBox.style.display = 'block';
        resultBox.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.65rem;">
            <span class="eyebrow" style="margin:0;">Offer Request Received • ${refId}</span>
            <span class="mono" style="color:var(--emerald-bright);font-weight:700;">${escapeHtml(emirate)}</span>
          </div>
          <h3 class="h3" style="margin-bottom:0.4rem;">Thank You, ${escapeHtml(fullName)}!</h3>
          <p style="color:var(--text-secondary);font-size:0.93rem;margin-bottom:0.9rem;">
            Our valuation desk is reviewing your <strong>${escapeHtml(qty)}x ${escapeHtml(brand)} ${escapeHtml(model)}</strong> (${escapeHtml(category)}). We will send your buying offer on WhatsApp (<strong>${escapeHtml(whatsapp)}</strong>) shortly.
          </p>
          <div class="summary-line"><span>Seller Type</span><span>${escapeHtml(sellerType)}</span></div>
          <div class="summary-line"><span>Condition</span><span>${escapeHtml(condition)}</span></div>
          <div class="summary-line"><span>Location</span><span>${escapeHtml(emirate)}${area ? ' — ' + escapeHtml(area) : ''}</span></div>
          <div class="summary-line" style="border-bottom:none;"><span>Expected Price</span><span>${escapeHtml(expected || 'Open to best market offer')}</span></div>
          <div style="display:flex;flex-wrap:wrap;gap:0.7rem;margin-top:1.1rem;">
            <button type="button" class="btn btn--primary btn--sm" id="copyHomeEqBtn">Copy Summary</button>
            <a href="quote.html" class="btn btn--secondary btn--sm">Open Instant Price Calculator</a>
          </div>
        `;

        document.getElementById('copyHomeEqBtn')?.addEventListener('click', () => {
          const summary = `VoltLoop Enquiry ${refId}\nSeller: ${fullName} (${sellerType})\nCategory: ${category}\nItem: ${qty}x ${brand} ${model}\nSpecs: ${specs || 'N/A'}\nCondition: ${condition}\nLocation: ${emirate} ${area}\nWhatsApp: ${whatsapp}`;
          navigator.clipboard?.writeText(summary);
          showToast('Equipment summary copied to clipboard!');
        });

        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      try {
        const saved = JSON.parse(localStorage.getItem('voltloop_quotes') || '[]');
        saved.unshift({
          quoteId: refId,
          catLabel: `${brand} ${model}`,
          priceText: expected || 'Pending Offer',
          city: emirate,
          date: new Date().toLocaleDateString()
        });
        localStorage.setItem('voltloop_quotes', JSON.stringify(saved.slice(0, 5)));
      } catch (_) {}

      showToast(`Enquiry ${refId} submitted! Offer coming soon.`);
    });
  }
}

/* Toast Notification Helper */
function showToast(message) {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span style="color:#34d399;font-weight:700;">●</span> <span>${escapeHtml(message)}</span>`;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3400);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
