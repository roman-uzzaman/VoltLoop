/* ==========================================================================
   VoltLoop — Interactive Smart Quote Valuation Engine
   ========================================================================== */

const HARDWARE_CATALOG = {
  'gaming-pc': {
    label: 'Custom / Branded Gaming PC',
    tiers: [
      { id: 'entry', title: 'Entry Gaming (GTX 1660 / RTX 3050)', sub: 'i5 / Ryzen 5 • 16GB RAM', min: 1100, max: 1850 },
      { id: 'mid', title: 'Mid-High (RTX 3070 / 4060 Ti)', sub: 'i7 / Ryzen 7 • 32GB RAM', min: 2300, max: 3800 },
      { id: 'flagship', title: 'Flagship Rig (RTX 4080 / 4090 / 5080)', sub: 'i9 / Ryzen 9 • Liquid Cooled', min: 5200, max: 9800 }
    ]
  },
  laptop: {
    label: 'Laptop / MacBook / Ultrabook',
    tiers: [
      { id: 'office', title: 'Business Laptop (Dell / HP / Lenovo)', sub: 'Core i5/i7 11th–14th Gen', min: 650, max: 1650 },
      { id: 'macbook', title: 'Apple MacBook Air / Pro (M1–M4)', sub: '8GB–64GB Unified Memory', min: 1700, max: 5900 },
      { id: 'gaming-lap', title: 'Gaming Laptop (ROG / Alienware / Legion)', sub: 'RTX 3060–4090 Mobile', min: 1900, max: 6200 }
    ]
  },
  server: {
    label: 'Enterprise Server & Storage',
    tiers: [
      { id: '1u2u', title: 'Rack Server 1U/2U (Dell R640 / R740 / HPE Gen10)', sub: 'Dual Xeon • ECC RAM • SAS/NVMe', min: 1800, max: 4600 },
      { id: 'highcap', title: 'High-Density / AI / SAN Storage Array', sub: 'Gen11 / NetApp / Cisco UCS', min: 5500, max: 16500 },
      { id: 'legacy-srv', title: 'Older Generation Server / Blade Lot', sub: 'G8/G9 / R720 / Decommissioned', min: 450, max: 1400 }
    ]
  },
  network: {
    label: 'Networking Switches & Firewalls',
    tiers: [
      { id: 'access', title: '24/48-Port PoE Access Switches', sub: 'Cisco Catalyst / Aruba / Ubiquiti', min: 350, max: 1400 },
      { id: 'core', title: 'Core 10G/40G/100G Switches & Firewalls', sub: 'Cisco Nexus / Juniper / FortiGate', min: 1600, max: 6800 },
      { id: 'rack-lot', title: 'Full Patch Panel & Telecom Rack Lot', sub: 'Mixed Routers, UPS & Cabling', min: 700, max: 2400 }
    ]
  },
  console: {
    label: 'Gaming Console & Peripherals',
    tiers: [
      { id: 'ps5', title: 'PlayStation 5 / PS5 Pro', sub: 'Disc or Digital + Controllers', min: 950, max: 1850 },
      { id: 'xbox', title: 'Xbox Series X / S & Handhelds', sub: 'ROG Ally / Steam Deck / Switch OLED', min: 650, max: 1750 },
      { id: 'monitor', title: 'High-Refresh Gaming / Ultrawide Monitor', sub: '144Hz–360Hz OLED / IPS', min: 450, max: 2200 }
    ]
  },
  scrap: {
    label: 'IT Scrap, Parts & Bulk Office Lot',
    tiers: [
      { id: 'parts', title: 'Standalone GPUs, CPUs & RAM Lots', sub: 'Working or Tested Pulls', min: 300, max: 2400 },
      { id: 'office-lot', title: 'Mixed Office Desktops & Monitors Lot', sub: 'Per-Lot Corporate Clearance', min: 550, max: 1500 },
      { id: 'ewaste', title: 'E-Waste / Motherboards / Non-Working Scrap', sub: 'Bulk Weight or Pallet Pickup', min: 220, max: 900 }
    ]
  }
};

const CONDITION_FACTORS = {
  mint: { label: 'Like New / Mint', factor: 1.0 },
  good: { label: 'Good (Normal Wear)', factor: 0.84 },
  fair: { label: 'Fair / Minor Issues', factor: 0.62 },
  scrap: { label: 'Faulty / For Parts & Scrap', factor: 0.34 }
};

document.addEventListener('DOMContentLoaded', () => {
  const quoteForm = document.getElementById('quoteCalculatorForm');
  if (!quoteForm) return;

  const state = {
    category: 'gaming-pc',
    tierId: 'mid',
    condition: 'mint',
    qty: 1,
    currency: 'AED',
    currentDisplayMin: 0,
    currentDisplayMax: 0
  };

  // Pre-fill category, qty, name, phone from query parameter if provided
  const params = new URLSearchParams(window.location.search);
  const queryCat = params.get('category');
  if (queryCat && HARDWARE_CATALOG[queryCat]) {
    state.category = queryCat;
    state.tierId = HARDWARE_CATALOG[queryCat].tiers[0].id;
  }
  const queryQty = parseInt(params.get('qty') || '', 10);
  if (!isNaN(queryQty) && queryQty >= 1) {
    state.qty = Math.min(100, queryQty);
  }
  const queryName = params.get('name');
  const queryPhone = params.get('phone');
  if (queryName && document.getElementById('sellerName')) {
    document.getElementById('sellerName').value = queryName;
  }
  if (queryPhone && document.getElementById('sellerPhone')) {
    document.getElementById('sellerPhone').value = queryPhone;
  }

  const catButtons = document.querySelectorAll('[data-qcat]');
  const tierContainer = document.getElementById('tierOptions');
  const condButtons = document.querySelectorAll('[data-qcond]');
  const qtySlider = document.getElementById('qtySlider');
  const qtyValue = document.getElementById('qtyValue');
  if (qtySlider) qtySlider.value = String(state.qty);
  if (qtyValue) qtyValue.textContent = `${state.qty} Unit${state.qty > 1 ? 's' : ''}`;
  const currencyToggle = document.getElementById('currencyToggle');
  const photoInput = document.getElementById('photoUpload');
  const photoPreview = document.getElementById('photoPreviewList');

  const renderTiers = () => {
    const tiers = HARDWARE_CATALOG[state.category].tiers;
    if (!tiers.some((t) => t.id === state.tierId)) {
      state.tierId = tiers[0].id;
    }

    tierContainer.innerHTML = tiers
      .map(
        (t) => `
      <button type="button" class="option-tile ${t.id === state.tierId ? 'selected' : ''}" data-qtier="${t.id}">
        <span class="option-tile__title">${t.title}</span>
        <span class="option-tile__sub">${t.sub}</span>
      </button>
    `
      )
      .join('');

    tierContainer.querySelectorAll('[data-qtier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tierId = btn.dataset.qtier;
        renderTiers();
        recalculate();
      });
    });
  };

  const syncSelectionStyles = () => {
    catButtons.forEach((btn) => btn.classList.toggle('selected', btn.dataset.qcat === state.category));
    condButtons.forEach((btn) => btn.classList.toggle('selected', btn.dataset.qcond === state.condition));
  };

  const animatePriceRange = (targetMin, targetMax) => {
    const priceEl = document.getElementById('liveEstimatePrice');
    if (!priceEl) return;

    const startMin = state.currentDisplayMin || targetMin * 0.6;
    const startMax = state.currentDisplayMax || targetMax * 0.6;
    const startTime = performance.now();
    const duration = 380;

    const tick = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const curMin = Math.round(startMin + (targetMin - startMin) * ease);
      const curMax = Math.round(startMax + (targetMax - startMax) * ease);

      const rate = state.currency === 'USD' ? 0.272 : 1;
      const symbol = state.currency === 'USD' ? '$' : 'AED ';
      const dispMin = Math.round(curMin * rate).toLocaleString();
      const dispMax = Math.round(curMax * rate).toLocaleString();

      priceEl.textContent = `${symbol}${dispMin} – ${symbol}${dispMax}`;

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        state.currentDisplayMin = targetMin;
        state.currentDisplayMax = targetMax;
      }
    };

    requestAnimationFrame(tick);
  };

  const recalculate = () => {
    const cat = HARDWARE_CATALOG[state.category];
    const tier = cat.tiers.find((t) => t.id === state.tierId) || cat.tiers[0];
    const cond = CONDITION_FACTORS[state.condition] || CONDITION_FACTORS.good;
    const volumeBonus = state.qty >= 20 ? 1.08 : state.qty >= 5 ? 1.04 : 1.0;

    const estMin = Math.round(tier.min * cond.factor * state.qty * volumeBonus);
    const estMax = Math.round(tier.max * cond.factor * state.qty * volumeBonus);

    animatePriceRange(estMin, estMax);

    document.getElementById('sumCategory').textContent = cat.label;
    document.getElementById('sumTier').textContent = tier.title.split('(')[0].trim();
    document.getElementById('sumCondition').textContent = cond.label;
    document.getElementById('sumQty').textContent = `${state.qty} Unit${state.qty > 1 ? 's' : ''}${volumeBonus > 1 ? ' (+Bulk Bonus)' : ''}`;
  };

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.qcat;
      syncSelectionStyles();
      renderTiers();
      recalculate();
    });
  });

  condButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.condition = btn.dataset.qcond;
      syncSelectionStyles();
      recalculate();
    });
  });

  if (qtySlider) {
    qtySlider.addEventListener('input', () => {
      state.qty = parseInt(qtySlider.value, 10) || 1;
      if (qtyValue) qtyValue.textContent = `${state.qty} Unit${state.qty > 1 ? 's' : ''}`;
      recalculate();
    });
  }

  if (currencyToggle) {
    currencyToggle.addEventListener('click', () => {
      state.currency = state.currency === 'AED' ? 'USD' : 'AED';
      currencyToggle.textContent = state.currency === 'AED' ? 'Switch to USD ($)' : 'Switch to AED';
      recalculate();
    });
  }

  if (photoInput && photoPreview) {
    photoInput.addEventListener('change', () => {
      photoPreview.innerHTML = '';
      const files = Array.from(photoInput.files || []).slice(0, 4);
      files.forEach((file) => {
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = `📎 ${file.name}`;
        photoPreview.appendChild(chip);
      });
    });
  }

  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const sellerName = document.getElementById('sellerName').value.trim();
    const sellerPhone = document.getElementById('sellerPhone').value.trim();
    const city = document.getElementById('pickupCity').value;
    const payoutMethod = document.getElementById('payoutMethod').value;
    const notes = document.getElementById('deviceNotes').value.trim();

    if (!sellerName || !sellerPhone) {
      showToast('Please enter your name and phone/WhatsApp number.');
      return;
    }

    const quoteId = `VL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const priceText = document.getElementById('liveEstimatePrice').textContent;
    const catLabel = HARDWARE_CATALOG[state.category].label;
    const tierTitle = HARDWARE_CATALOG[state.category].tiers.find((t) => t.id === state.tierId)?.title || '';

    const ticketEl = document.getElementById('quoteTicketResult');
    if (ticketEl) {
      ticketEl.style.display = 'block';
      ticketEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.85rem;">
          <span class="eyebrow" style="margin:0;">Quote Confirmed • ${quoteId}</span>
          <span class="mono" style="color:#34d399;font-weight:600;">${priceText}</span>
        </div>
        <h3 class="h3" style="margin-bottom:0.5rem;">Free Pickup Scheduled for ${escapeHtml(city)}</h3>
        <p style="color:var(--text-secondary);font-size:0.94rem;margin-bottom:1rem;">
          Thank you, <strong>${escapeHtml(sellerName)}</strong>. Our inspector will contact <strong>${escapeHtml(sellerPhone)}</strong> to confirm your pickup window. Payout method: <strong>${escapeHtml(payoutMethod)}</strong>.
        </p>
        <div class="summary-line"><span>Hardware</span><span>${escapeHtml(catLabel)} (${state.qty}x)</span></div>
        <div class="summary-line"><span>Specification</span><span>${escapeHtml(tierTitle)}</span></div>
        <div class="summary-line"><span>Notes</span><span>${escapeHtml(notes || 'Standard inspection')}</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1.25rem;">
          <button type="button" class="btn btn--primary btn--sm" id="copyQuoteBtn">Copy Quote Ticket</button>
          <button type="button" class="btn btn--secondary btn--sm" onclick="window.print()">Print Summary</button>
        </div>
      `;

      document.getElementById('copyQuoteBtn')?.addEventListener('click', () => {
        const text = `VoltLoop Quote ${quoteId}\nItem: ${catLabel} (${tierTitle})\nQty: ${state.qty}\nEst: ${priceText}\nCity: ${city}\nPayout: ${payoutMethod}`;
        navigator.clipboard?.writeText(text);
        showToast('Quote ticket copied to clipboard!');
      });

      ticketEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Save locally so user can revisit recent quotes
    try {
      const saved = JSON.parse(localStorage.getItem('voltloop_quotes') || '[]');
      saved.unshift({ quoteId, catLabel, priceText, city, date: new Date().toLocaleDateString() });
      localStorage.setItem('voltloop_quotes', JSON.stringify(saved.slice(0, 5)));
      renderRecentQuotes();
    } catch (_) {
      // Ignore storage errors in restricted environments
    }

    showToast(`Quote ${quoteId} generated successfully!`);
  });

  function renderRecentQuotes() {
    const box = document.getElementById('recentQuotesBox');
    if (!box) return;
    try {
      const saved = JSON.parse(localStorage.getItem('voltloop_quotes') || '[]');
      if (!saved.length) {
        box.innerHTML = '<p style="color:var(--text-muted);font-size:0.86rem;">No recent quotes yet in this browser.</p>';
        return;
      }
      box.innerHTML = saved
        .map(
          (q) => `
        <div class="summary-line">
          <span><strong>${escapeHtml(q.quoteId)}</strong> • ${escapeHtml(q.catLabel)}</span>
          <span class="mono" style="color:#34d399;">${escapeHtml(q.priceText)}</span>
        </div>
      `
        )
        .join('');
    } catch (_) {}
  }

  syncSelectionStyles();
  renderTiers();
  recalculate();
  renderRecentQuotes();
});
