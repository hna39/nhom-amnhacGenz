/* ==========================================================================
   GIAO THOA ÂM SẮC — INTERACTIVE HANOI OPERA HOUSE AUDITORIUM MAP
   Inspired by Sydney Opera House, Royal Opera House & Carnegie Hall UX.
   ========================================================================== */
(function () {
  'use strict';

  const MAX_SEATS = 6;

  const TIERS = {
    vvip: {
      id: 'vvip',
      name: 'VVIP - Sen Vàng',
      short: 'Sen Vàng',
      price: 2800000,
      color: '#d4af37',
      zoneText: 'Trung tâm hàng đầu & Lô Hoàng Gia',
      sightlineTitle: 'Trực Diện Sân Khấu · Chuẩn Âm Thanh Đỉnh Cao',
      sightlineMeta: 'Khoảng cách 6–12m · Kèm bộ ấn phẩm nghệ thuật & lối vào ưu tiên'
    },
    vip: {
      id: 'vip',
      name: 'VIP - Hạc Trắng',
      short: 'Hạc Trắng',
      price: 1800000,
      color: '#2ea87a',
      zoneText: 'Khán phòng chính & Ban công Tầng 2',
      sightlineTitle: 'Góc Nhìn Toàn Cảnh · Trọn Vẹn Visual 3D',
      sightlineMeta: 'Tầm nhìn bao quát sân khấu, cánh hạc & hiệu ứng đầm sen ánh sáng'
    },
    std: {
      id: 'std',
      name: 'Tiêu Chuẩn - Trăng Thanh',
      short: 'Trăng Thanh',
      price: 950000,
      color: '#68a4c4',
      zoneText: 'Khán đài vòm Tầng 3',
      sightlineTitle: 'Kiến Trúc Mái Vòm Cổ Điển Trăm Năm',
      sightlineMeta: 'Cộng hưởng âm thanh thính phòng tự nhiên dưới mái vòm Nhà Hát Lớn'
    }
  };

  const FLOORS = {
    1: {
      id: 1,
      label: 'Tầng 1 · Khán Phòng',
      title: 'Khán Phòng Chính (Parterre)',
      subtitle: 'Hàng ghế trực diện sân khấu & Lô cánh Tầng 1',
      defaultTier: 'vvip'
    },
    2: {
      id: 2,
      label: 'Tầng 2 · Ban Công & Lô',
      title: 'Ban Công & Lô Hoàng Gia (Grand Tier)',
      subtitle: 'Lô trung tâm Hoàng Gia & Ban công hình móng ngựa',
      defaultTier: 'vip'
    },
    3: {
      id: 3,
      label: 'Tầng 3 · Khán Đài Vòm',
      title: 'Khán Đài Vòm (Upper Balcony)',
      subtitle: 'Toàn cảnh kiến trúc vòm cổ điển Nhà Hát Lớn Hà Nội',
      defaultTier: 'std'
    }
  };

  // Deterministic pseudo-random so booked seats look realistic and consistent
  function isSeatBooked(seatId) {
    let h = 2166136261;
    for (let i = 0; i < seatId.length; i++) {
      h ^= seatId.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const v = Math.abs(h) % 100;
    return v < 26;
  }

  function formatVND(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  // Generate curved auditorium seats for each floor (800 x 650 SVG coordinate space)
  function buildFloorSeats(floorId) {
    const seats = [];

    if (floorId === 1) {
      // Parterre curved rows A..I with wide open corridor aisle between D (VVIP) and E (VIP)
      const rows = [
        { row: 'A', count: 14, y: 214, arc: 18, span: 410, tier: 'vvip', dist: '7m' },
        { row: 'B', count: 16, y: 248, arc: 20, span: 455, tier: 'vvip', dist: '9m' },
        { row: 'C', count: 16, y: 282, arc: 22, span: 470, tier: 'vvip', dist: '11m' },
        { row: 'D', count: 18, y: 316, arc: 24, span: 505, tier: 'vvip', dist: '13m' },
        { row: 'E', count: 18, y: 414, arc: 24, span: 520, tier: 'vip', dist: '16m' },
        { row: 'F', count: 18, y: 448, arc: 26, span: 530, tier: 'vip', dist: '18m' },
        { row: 'G', count: 18, y: 482, arc: 26, span: 540, tier: 'vip', dist: '20m' },
        { row: 'H', count: 16, y: 516, arc: 26, span: 495, tier: 'vip', dist: '22m' },
        { row: 'I', count: 14, y: 550, arc: 24, span: 440, tier: 'vip', dist: '24m' }
      ];

      rows.forEach((cfg) => {
        const half = cfg.count / 2;
        for (let i = 0; i < cfg.count; i++) {
          const isRight = i >= half;
          const norm = (i / (cfg.count - 1)) * 2 - 1; // -1..1
          const aisleOffset = isRight ? 14 : -14;
          const x = 400 + norm * (cfg.span / 2) + aisleOffset;
          const y = cfg.y + (1 - norm * norm) * cfg.arc;
          const num = i + 1;
          const id = `T1-${cfg.row}${num}`;
          seats.push({
            id,
            floor: 1,
            code: `${cfg.row}${num}`,
            section: cfg.tier === 'vvip' ? 'Khán Phòng Trung Tâm' : 'Khán Phòng Chính',
            tier: cfg.tier,
            x,
            y,
            r: 10.5,
            dist: cfg.dist,
            booked: isSeatBooked(id)
          });
        }
      });

      // Side boxes Tầng 1 (Left & Right horseshoe boxes)
      const sideBoxes = [
        { side: 'L', prefix: 'LT1', cx: 76, ys: [240, 278, 316, 418, 456, 494] },
        { side: 'R', prefix: 'PT1', cx: 724, ys: [240, 278, 316, 418, 456, 494] }
      ];
      sideBoxes.forEach((b) => {
        b.ys.forEach((y, idx) => {
          const id = `T1-${b.prefix}-${idx + 1}`;
          seats.push({
            id,
            floor: 1,
            code: `${b.prefix}-${idx + 1}`,
            section: b.side === 'L' ? 'Lô Cánh Trái Tầng 1' : 'Lô Cánh Phải Tầng 1',
            tier: 'vip',
            x: b.cx + (b.side === 'L' ? (idx % 2) * 16 : -(idx % 2) * 16),
            y,
            r: 10.5,
            dist: '14m (Lô riêng)',
            booked: isSeatBooked(id)
          });
        });
      });
    } else if (floorId === 2) {
      // Grand Tier horseshoe: Royal Box center (VVIP) + Grand Balcony rows B1-B3 (VIP) + Side Boxes (VIP)
      // Royal Center Box (HG1..HG10)
      for (let i = 0; i < 10; i++) {
        const norm = (i / 9) * 2 - 1;
        const x = 400 + norm * 140;
        const y = 265 + (1 - norm * norm) * 24;
        const id = `T2-HG${i + 1}`;
        seats.push({
          id,
          floor: 2,
          code: `HG${i + 1}`,
          section: 'Lô Hoàng Gia Trung Tâm',
          tier: 'vvip',
          x,
          y,
          r: 11.5,
          dist: '16m (Toàn cảnh trực diện)',
          booked: isSeatBooked(id)
        });
      }

      // Curved Horseshoe Balcony Rows B1..B3
      const balconyRows = [
        { row: 'B1', count: 22, rx: 270, ry: 170, cy: 260, tier: 'vip', dist: '18m' },
        { row: 'B2', count: 24, rx: 305, ry: 205, cy: 265, tier: 'vip', dist: '20m' },
        { row: 'B3', count: 24, rx: 340, ry: 240, cy: 270, tier: 'vip', dist: '22m' }
      ];
      balconyRows.forEach((cfg) => {
        for (let i = 0; i < cfg.count; i++) {
          // Angle from 15deg to 165deg (horseshoe bottom arc)
          const t = i / (cfg.count - 1);
          const angle = (16 + t * 148) * (Math.PI / 180);
          const x = 400 - Math.cos(angle) * cfg.rx;
          const y = cfg.cy + Math.sin(angle) * cfg.ry;
          const id = `T2-${cfg.row}-${i + 1}`;
          seats.push({
            id,
            floor: 2,
            code: `${cfg.row}-${i + 1}`,
            section: 'Ban Công Tầng 2',
            tier: cfg.tier,
            x,
            y,
            r: 10.5,
            dist: cfg.dist,
            booked: isSeatBooked(id)
          });
        }
      });
    } else if (floorId === 3) {
      // Upper Gallery horseshoe rows U1..U4 (Tiêu Chuẩn Trăng Thanh)
      const upperRows = [
        { row: 'U1', count: 22, rx: 255, ry: 165, cy: 255, tier: 'std', dist: '22m' },
        { row: 'U2', count: 24, rx: 290, ry: 200, cy: 260, tier: 'std', dist: '24m' },
        { row: 'U3', count: 26, rx: 325, ry: 235, cy: 265, tier: 'std', dist: '26m' },
        { row: 'U4', count: 26, rx: 358, ry: 268, cy: 270, tier: 'std', dist: '28m' }
      ];
      upperRows.forEach((cfg) => {
        for (let i = 0; i < cfg.count; i++) {
          const t = i / (cfg.count - 1);
          const angle = (14 + t * 152) * (Math.PI / 180);
          const x = 400 - Math.cos(angle) * cfg.rx;
          const y = cfg.cy + Math.sin(angle) * cfg.ry;
          const id = `T3-${cfg.row}-${i + 1}`;
          seats.push({
            id,
            floor: 3,
            code: `${cfg.row}-${i + 1}`,
            section: 'Khán Đài Vòm Tầng 3',
            tier: cfg.tier,
            x,
            y,
            r: 10,
            dist: cfg.dist,
            booked: isSeatBooked(id)
          });
        }
      });
    }

    return seats;
  }

  const ALL_SEATS_BY_FLOOR = {
    1: buildFloorSeats(1),
    2: buildFloorSeats(2),
    3: buildFloorSeats(3)
  };
  const SEAT_LOOKUP = {};
  Object.values(ALL_SEATS_BY_FLOOR).flat().forEach((s) => { SEAT_LOOKUP[s.id] = s; });

  // Application State
  const state = {
    isOpen: false,
    floor: 1,
    tierFilter: 'all',
    selectedIds: [],
    zoom: 1,
    panX: 0,
    panY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    toastTimer: null
  };

  let els = {};

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 2400);
  }

  function updateTransform() {
    if (!els.canvas) return;
    els.canvas.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  }

  function resetView() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    updateTransform();
  }

  function updateSightline(tierId) {
    const t = TIERS[tierId] || TIERS[FLOORS[state.floor].defaultTier];
    if (!els.sightBadge) return;
    els.sightBadge.textContent = `GÓC NHÌN · ${t.name.toUpperCase()}`;
    els.sightTitle.textContent = t.sightlineTitle;
    els.sightMeta.textContent = t.sightlineMeta;
  }

  function renderSVG() {
    const seats = ALL_SEATS_BY_FLOOR[state.floor];
    const isF1 = state.floor === 1;
    const isF2 = state.floor === 2;

    // Architectural backdrop of Hanoi Opera House horseshoe auditorium
    let archMarkup = `
      <defs>
        <linearGradient id="amStageGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d4af37" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#d4af37" stop-opacity="0.06"/>
        </linearGradient>
        <radialGradient id="amSpotlight" cx="50%" cy="12%" r="55%">
          <stop offset="0%" stop-color="#f6e39c" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#021d13" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <!-- Auditorium ambient light -->
      <ellipse cx="400" cy="310" rx="375" ry="295" fill="url(#amSpotlight)" />

      <!-- Horseshoe outer architectural wall -->
      <path d="M 48 150 L 48 355 C 48 565, 195 628, 400 628 C 605 628, 752 565, 752 355 L 752 150"
            fill="rgba(4, 38, 25, 0.55)" stroke="rgba(212, 175, 55, 0.28)" stroke-width="2" />

      <!-- Stage Proscenium -->
      <path d="M 165 34 L 635 34 L 615 108 Q 400 152 185 108 Z"
            fill="url(#amStageGrad)" stroke="#d4af37" stroke-width="1.6" />
      <text x="400" y="72" text-anchor="middle" fill="#f3e5de" font-family="'Playfair Display', 'Cormorant Garamond', Georgia, serif"
            font-size="19" font-weight="700" letter-spacing="2.8">SÂN KHẤU NHÀ HÁT LỚN</text>
      <text x="400" y="96" text-anchor="middle" fill="#d4af37" font-family="'Be Vietnam Pro', sans-serif" font-size="10.5" font-weight="500" letter-spacing="1.6">
        VISUAL MAPPING 3D · CÁNH HẠC &amp; ĐẦM SEN ÁNH SÁNG
      </text>

      <!-- Orchestra Pit -->
      <path d="M 245 124 Q 400 162 555 124 L 540 152 Q 400 184 260 152 Z"
            fill="rgba(243, 229, 222, 0.05)" stroke="rgba(243, 229, 222, 0.22)" stroke-dasharray="4 4" stroke-width="1" />
      <text x="400" y="152" text-anchor="middle" fill="#9eb9ac" font-family="'Be Vietnam Pro', sans-serif" font-size="9.5" font-weight="500" letter-spacing="1.4">
        HỐ NHẠC GIAO HƯỞNG &amp; NHẠC CỤ DÂN TỘC
      </text>
    `;

    if (isF1) {
      archMarkup += `
        <!-- Center aisle -->
        <line x1="400" y1="202" x2="400" y2="352" stroke="rgba(243, 229, 222, 0.09)" stroke-dasharray="5 5" />
        <line x1="400" y1="402" x2="400" y2="594" stroke="rgba(243, 229, 222, 0.09)" stroke-dasharray="5 5" />
        <!-- Zone 1 label clearly above Row A -->
        <text x="400" y="191" text-anchor="middle" fill="#facc15" font-family="'Be Vietnam Pro', sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.8">KHU VVIP - SEN VÀNG (HÀNG A - D)</text>
        <!-- Wide open corridor aisle between Row D and Row E -->
        <rect x="132" y="360" width="536" height="36" rx="18" fill="rgba(2, 24, 16, 0.65)" stroke="rgba(46, 168, 122, 0.34)" stroke-dasharray="5 4" stroke-width="1" />
        <text x="400" y="382" text-anchor="middle" fill="#4ade80" font-family="'Be Vietnam Pro', sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.8">KHU VIP - HẠC TRẮNG (HÀNG E - M)</text>
        <!-- Side box frames -->
        <rect x="54" y="218" width="52" height="298" rx="14" fill="rgba(46, 168, 122, 0.08)" stroke="rgba(46, 168, 122, 0.35)" />
        <text x="80" y="208" text-anchor="middle" fill="#9eb9ac" font-family="'Be Vietnam Pro', sans-serif" font-size="9" font-weight="600">LÔ TRÁI</text>
        <rect x="694" y="218" width="52" height="298" rx="14" fill="rgba(46, 168, 122, 0.08)" stroke="rgba(46, 168, 122, 0.35)" />
        <text x="720" y="208" text-anchor="middle" fill="#9eb9ac" font-family="'Be Vietnam Pro', sans-serif" font-size="9" font-weight="600">LÔ PHẢI</text>
      `;
    } else if (isF2) {
      archMarkup += `
        <!-- Royal Box Highlight Frame -->
        <rect x="235" y="236" width="330" height="66" rx="18" fill="rgba(212, 175, 55, 0.1)" stroke="rgba(212, 175, 55, 0.5)" />
        <text x="400" y="224" text-anchor="middle" fill="#facc15" font-family="'Be Vietnam Pro', sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.8">
          ★ LÔ HOÀNG GIA TRUNG TÂM · VVIP - SEN VÀNG ★
        </text>
        <text x="400" y="378" text-anchor="middle" fill="#4ade80" font-family="'Be Vietnam Pro', sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.8">
          BAN CÔNG HÌNH MÓNG NGỰA · VIP - HẠC TRẮNG (B1 - B3)
        </text>
      `;
    } else {
      archMarkup += `
        <text x="400" y="330" text-anchor="middle" fill="#7dd3fc" font-family="'Be Vietnam Pro', sans-serif" font-size="11" font-weight="700" letter-spacing="1.8">
          KHÁN ĐÀI VÒM CỔ ĐIỂN · TIÊU CHUẨN - TRĂNG THANH (U1 - U4)
        </text>
        <text x="400" y="352" text-anchor="middle" fill="#9eb9ac" font-family="'Be Vietnam Pro', sans-serif" font-size="10.5">
          Góc nhìn toàn cảnh mái vòm &amp; cộng hưởng âm thanh thính phòng
        </text>
      `;
    }

    const seatsMarkup = seats.map((s) => {
      const isSelected = state.selectedIds.includes(s.id);
      const isDimmed = state.tierFilter !== 'all' && s.tier !== state.tierFilter && !isSelected;
      const cls = [
        'am-seat',
        `am-seat--${s.tier}`,
        s.booked ? 'is-booked' : '',
        isSelected ? 'is-selected' : '',
        isDimmed ? 'is-dimmed' : ''
      ].filter(Boolean).join(' ');

      const shortCode = s.code.replace(/^[A-Z0-9]+-/, '');
      const rSlash = (s.r * 0.62).toFixed(1);
      const slashMarkup = s.booked
        ? `<line class="am-seat-slash" x1="${(s.x - rSlash).toFixed(1)}" y1="${(s.y + Number(rSlash)).toFixed(1)}" x2="${(s.x + Number(rSlash)).toFixed(1)}" y2="${(s.y - rSlash).toFixed(1)}" />`
        : '';

      return `
        <g class="${cls}" data-seat-id="${s.id}" tabindex="${s.booked ? -1 : 0}" role="button"
           aria-label="Ghế ${s.code}, ${TIERS[s.tier].name}, ${s.booked ? 'Đã đặt' : formatVND(TIERS[s.tier].price)}">
          <circle class="am-seat-circle" cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r}" />
          ${slashMarkup}
          ${s.booked ? '' : `<text class="am-seat-label" x="${s.x.toFixed(1)}" y="${s.y.toFixed(1)}">${shortCode}</text>`}
        </g>
      `;
    }).join('');

    els.svg.innerHTML = archMarkup + seatsMarkup;
  }

  function renderCart() {
    const selectedSeats = state.selectedIds.map((id) => SEAT_LOOKUP[id]).filter(Boolean);
    const total = selectedSeats.reduce((sum, s) => sum + TIERS[s.tier].price, 0);

    els.cartCount.textContent = `${selectedSeats.length}/${MAX_SEATS} ghế`;
    els.totalValue.textContent = formatVND(total);
    els.confirmBtn.disabled = selectedSeats.length === 0;
    els.clearBtn.style.visibility = selectedSeats.length ? 'visible' : 'hidden';

    if (selectedSeats.length === 0) {
      els.cartList.innerHTML = `
        <div class="am-cart__empty">
          Chạm vào ghế còn trống trên sơ đồ để chọn chỗ ngồi mong muốn (tối đa ${MAX_SEATS} ghế/lượt đặt).
        </div>
      `;
    } else {
      els.cartList.innerHTML = selectedSeats.map((s) => {
        const tier = TIERS[s.tier];
        return `
          <div class="am-cart-item">
            <div class="am-cart-item__info">
              <span class="am-cart-item__seat">Tầng ${s.floor} · Ghế ${s.code}</span>
              <span class="am-cart-item__tier">${tier.name} — ${s.section}</span>
            </div>
            <div class="am-cart-item__right">
              <span class="am-cart-item__price">${formatVND(tier.price)}</span>
              <button type="button" class="am-cart-item__del" data-remove-seat="${s.id}" title="Bỏ chọn ghế">×</button>
            </div>
          </div>
        `;
      }).join('');
    }

    renderInlineSelected(selectedSeats, total);
  }

  function renderInlineSelected(selectedSeats, total) {
    if (!els.inlineSelected) return;
    if (selectedSeats.length === 0) {
      els.inlineSelected.classList.remove('is-active');
      return;
    }
    els.inlineSelected.classList.add('is-active');
    els.inlinePills.innerHTML = selectedSeats.map((s) => `
      <span class="am-seat-pill">
        <span class="am-dot am-dot--${s.tier}"></span>
        T${s.floor} · ${s.code}
        <button type="button" data-remove-seat="${s.id}" aria-label="Bỏ ghế ${s.code}">×</button>
      </span>
    `).join('');
    els.inlineTotal.textContent = `Tạm tính: ${formatVND(total)}`;
  }

  function toggleSeat(seatId) {
    const seat = SEAT_LOOKUP[seatId];
    if (!seat || seat.booked) return;

    const idx = state.selectedIds.indexOf(seatId);
    if (idx >= 0) {
      state.selectedIds.splice(idx, 1);
    } else {
      if (state.selectedIds.length >= MAX_SEATS) {
        showToast(`Mỗi lượt đặt chọn tối đa ${MAX_SEATS} ghế.`);
        return;
      }
      state.selectedIds.push(seatId);
      updateSightline(seat.tier);
    }

    renderSVG();
    renderCart();
  }

  function syncSelectionToForm() {
    const selectedSeats = state.selectedIds.map((id) => SEAT_LOOKUP[id]).filter(Boolean);
    if (selectedSeats.length === 0) return;

    // Group by tier
    const byTier = {};
    let total = 0;
    selectedSeats.forEach((s) => {
      const t = TIERS[s.tier];
      byTier[t.name] = (byTier[t.name] || 0) + 1;
      total += t.price;
    });

    const tierSummary = Object.entries(byTier)
      .map(([name, count]) => `${name} (${count} vé)`)
      .join(' + ');

    const seatSummary = selectedSeats
      .map((s) => `Tầng ${s.floor} - Ghế ${s.code} (${s.section})`)
      .join(', ');

    const companyInput = document.getElementById('contact-company');
    const bodyInput = document.getElementById('contact-body');

    if (companyInput) {
      companyInput.value = `${tierSummary} — Tổng: ${formatVND(total)}`;
      companyInput.classList.remove('am-field-synced');
      void companyInput.offsetWidth;
      companyInput.classList.add('am-field-synced');
    }

    if (bodyInput) {
      bodyInput.value = `Vị trí đã chọn trên sơ đồ Nhà Hát Lớn: ${seatSummary}.`;
      bodyInput.classList.remove('am-field-synced');
      void bodyInput.offsetWidth;
      bodyInput.classList.add('am-field-synced');
    }
  }

  function openModal(options = {}) {
    if (options.tier && TIERS[options.tier]) {
      state.tierFilter = options.tier;
      if (options.tier === 'std') state.floor = 3;
      else if (options.tier === 'vip') state.floor = 2;
      else if (options.tier === 'vvip') state.floor = 1;
    } else if (options.floor && FLOORS[options.floor]) {
      state.floor = options.floor;
    }

    state.isOpen = true;
    resetView();
    updateUIState();
    els.modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    state.isOpen = false;
    els.modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (els.tooltip) els.tooltip.classList.remove('is-visible');
  }

  function updateUIState() {
    els.modal.querySelectorAll('.am-floor-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.floor) === state.floor);
    });
    els.modal.querySelectorAll('.am-filter-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tier === state.tierFilter);
    });
    els.modal.querySelectorAll('.am-tier-row').forEach((row) => {
      row.classList.toggle('is-active', row.dataset.tier === state.tierFilter);
    });
    updateSightline(state.tierFilter !== 'all' ? state.tierFilter : FLOORS[state.floor].defaultTier);
    renderSVG();
    renderCart();
  }

  function mountModal() {
    const modal = document.createElement('div');
    modal.id = 'auditorium-modal';
    modal.className = 'am-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Sơ Đồ Khán Phòng Nhà Hát Lớn Hà Nội');

    modal.innerHTML = `
      <div class="am-shell">
        <div class="am-header">
          <div class="am-header__brand">
            <h2 class="am-header__title">Sơ Đồ Khán Phòng — Nhà Hát Lớn Hà Nội</h2>
            <p class="am-header__sub">Đêm Nhạc Dân Gian: Giao Thoa Âm Sắc · Tối 25/11/2026 | 20:00</p>
          </div>
          <div class="am-floors" role="tablist" aria-label="Chọn tầng khán phòng">
            <button type="button" class="am-floor-btn is-active" data-floor="1">Tầng 1 · Khán Phòng</button>
            <button type="button" class="am-floor-btn" data-floor="2">Tầng 2 · Ban Công &amp; Lô</button>
            <button type="button" class="am-floor-btn" data-floor="3">Tầng 3 · Khán Đài Vòm</button>
          </div>
          <div class="am-header__right">
            <button type="button" class="am-close-btn" id="amCloseBtn" aria-label="Đóng sơ đồ">×</button>
          </div>
        </div>

        <div class="am-body">
          <div class="am-stage-wrap">
            <div class="am-toolbar">
              <div class="am-filters">
                <button type="button" class="am-filter-btn is-active" data-tier="all">Tất cả hạng vé</button>
                <button type="button" class="am-filter-btn" data-tier="vvip"><span class="am-dot am-dot--vvip"></span>VVIP - Sen Vàng</button>
                <button type="button" class="am-filter-btn" data-tier="vip"><span class="am-dot am-dot--vip"></span>VIP - Hạc Trắng</button>
                <button type="button" class="am-filter-btn" data-tier="std"><span class="am-dot am-dot--std"></span>Tiêu Chuẩn - Trăng Thanh</button>
              </div>
              <div class="am-legend">
                <span class="am-legend__item"><span class="am-dot am-dot--selected"></span>Đang chọn</span>
                <span class="am-legend__item"><span class="am-dot am-dot--booked"></span>Đã đặt</span>
              </div>
            </div>

            <div class="am-viewport" id="amViewport">
              <div class="am-canvas" id="amCanvas">
                <svg class="am-svg" id="amSvg" viewBox="0 0 800 650" xmlns="http://www.w3.org/2000/svg"></svg>
              </div>
              <div class="am-zoom-controls">
                <button type="button" class="am-zoom-btn" id="amZoomIn" title="Phóng to">+</button>
                <button type="button" class="am-zoom-btn" id="amZoomOut" title="Thu nhỏ">−</button>
                <button type="button" class="am-zoom-btn" id="amZoomReset" title="Đặt lại góc nhìn">↺</button>
              </div>
              <div class="am-toast" id="amToast"></div>
            </div>
          </div>

          <aside class="am-sidebar">
            <div class="am-sidebar__scroll">
              <div class="am-sightline">
                <img class="am-sightline__img" src="/nha-hat-khan-phong.jpg" alt="Góc nhìn khán phòng Nhà Hát Lớn Hà Nội" />
                <div class="am-sightline__overlay">
                  <span class="am-sightline__badge" id="amSightBadge">GÓC NHÌN · VVIP SEN VÀNG</span>
                  <h3 class="am-sightline__title" id="amSightTitle">Trực Diện Sân Khấu · Chuẩn Âm Thanh Đỉnh Cao</h3>
                  <p class="am-sightline__meta" id="amSightMeta">Khoảng cách 6–12m · Kèm bộ ấn phẩm nghệ thuật</p>
                </div>
              </div>

              <div class="am-tier-guide">
                <p class="am-section-label">Bảng Giá Hạng Vé</p>
                <div class="am-tier-row" data-tier="vvip">
                  <div class="am-tier-row__left">
                    <span class="am-dot am-dot--vvip"></span>
                    <div>
                      <div class="am-tier-row__name">VVIP - Sen Vàng</div>
                      <div class="am-tier-row__sub">Hàng đầu T1 &amp; Lô Hoàng Gia T2</div>
                    </div>
                  </div>
                  <span class="am-tier-row__price">2.800.000đ</span>
                </div>
                <div class="am-tier-row" data-tier="vip">
                  <div class="am-tier-row__left">
                    <span class="am-dot am-dot--vip"></span>
                    <div>
                      <div class="am-tier-row__name">VIP - Hạc Trắng</div>
                      <div class="am-tier-row__sub">Khán phòng T1 (E - M) &amp; Ban công T2</div>
                    </div>
                  </div>
                  <span class="am-tier-row__price">1.800.000đ</span>
                </div>
                <div class="am-tier-row" data-tier="std">
                  <div class="am-tier-row__left">
                    <span class="am-dot am-dot--std"></span>
                    <div>
                      <div class="am-tier-row__name">Tiêu Chuẩn - Trăng Thanh</div>
                      <div class="am-tier-row__sub">Khán đài vòm cổ điển Tầng 3</div>
                    </div>
                  </div>
                  <span class="am-tier-row__price">950.000đ</span>
                </div>
              </div>

              <div class="am-cart">
                <div class="am-cart__head">
                  <p class="am-section-label">Ghế Đã Chọn (<span id="amCartCount">0/6 ghế</span>)</p>
                  <button type="button" class="am-cart__clear" id="amClearBtn">Xóa tất cả</button>
                </div>
                <div class="am-cart__list" id="amCartList"></div>
              </div>
            </div>

            <div class="am-sidebar__footer">
              <div class="am-total-row">
                <span class="am-total-label">Tổng thanh toán dự kiến</span>
                <span class="am-total-value" id="amTotalValue">0đ</span>
              </div>
              <button type="button" class="am-btn-gold" id="amConfirmBtn" disabled>
                <span>Xác Nhận Ghế &amp; Đặt Vé</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    `;

    const tooltip = document.createElement('div');
    tooltip.className = 'am-tooltip';
    tooltip.id = 'amTooltip';

    document.body.appendChild(modal);
    document.body.appendChild(tooltip);

    els.modal = modal;
    els.tooltip = tooltip;
    els.svg = modal.querySelector('#amSvg');
    els.viewport = modal.querySelector('#amViewport');
    els.canvas = modal.querySelector('#amCanvas');
    els.toast = modal.querySelector('#amToast');
    els.sightBadge = modal.querySelector('#amSightBadge');
    els.sightTitle = modal.querySelector('#amSightTitle');
    els.sightMeta = modal.querySelector('#amSightMeta');
    els.cartCount = modal.querySelector('#amCartCount');
    els.cartList = modal.querySelector('#amCartList');
    els.totalValue = modal.querySelector('#amTotalValue');
    els.confirmBtn = modal.querySelector('#amConfirmBtn');
    els.clearBtn = modal.querySelector('#amClearBtn');

    // Close modal events
    modal.querySelector('#amCloseBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.isOpen) closeModal();
    });

    // Floor switcher
    modal.querySelectorAll('.am-floor-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor = Number(btn.dataset.floor);
        resetView();
        updateUIState();
      });
    });

    // Filter buttons & sidebar tier rows
    modal.querySelectorAll('.am-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tierFilter = btn.dataset.tier;
        if (state.tierFilter === 'std' && state.floor !== 3) state.floor = 3;
        if (state.tierFilter === 'vvip' && state.floor === 3) state.floor = 1;
        if (state.tierFilter === 'vip' && state.floor === 3) state.floor = 2;
        updateUIState();
      });
    });

    modal.querySelectorAll('.am-tier-row').forEach((row) => {
      row.addEventListener('click', () => {
        const tier = row.dataset.tier;
        state.tierFilter = state.tierFilter === tier ? 'all' : tier;
        if (tier === 'std') state.floor = 3;
        else if (tier === 'vip') state.floor = 2;
        else if (tier === 'vvip') state.floor = 1;
        updateUIState();
      });
    });

    // Seat click & keyboard & hover tooltip
    els.svg.addEventListener('click', (e) => {
      const seatEl = e.target.closest('.am-seat');
      if (!seatEl) return;
      toggleSeat(seatEl.dataset.seatId);
    });

    els.svg.addEventListener('mouseover', (e) => {
      const seatEl = e.target.closest('.am-seat');
      if (!seatEl) return;
      const seat = SEAT_LOOKUP[seatEl.dataset.seatId];
      if (!seat) return;
      const tier = TIERS[seat.tier];
      updateSightline(seat.tier);

      const statusText = seat.booked
        ? '<span style="color:#e57373">● Ghế đã được đặt</span>'
        : state.selectedIds.includes(seat.id)
          ? '<span style="color:#7de2bc">✓ Bạn đang chọn ghế này</span>'
          : '<span style="color:#f3e5de">○ Còn trống — Bấm để chọn</span>';

      els.tooltip.innerHTML = `
        <div class="am-tooltip__code">Tầng ${seat.floor} · Ghế ${seat.code}</div>
        <div class="am-tooltip__tier">${tier.name} · ${seat.section}</div>
        <div class="am-tooltip__price">${formatVND(tier.price)}</div>
        <div class="am-tooltip__note">Cách sân khấu: ${seat.dist}<br>${statusText}</div>
      `;
      els.tooltip.classList.add('is-visible');
    });

    els.svg.addEventListener('mousemove', (e) => {
      if (!els.tooltip.classList.contains('is-visible')) return;
      els.tooltip.style.left = `${e.clientX}px`;
      els.tooltip.style.top = `${e.clientY - 12}px`;
    });

    els.svg.addEventListener('mouseout', (e) => {
      if (e.target.closest('.am-seat')) {
        els.tooltip.classList.remove('is-visible');
      }
    });

    // Remove from cart
    modal.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-remove-seat]');
      if (!delBtn) return;
      toggleSeat(delBtn.dataset.removeSeat);
    });

    els.clearBtn.addEventListener('click', () => {
      state.selectedIds = [];
      renderSVG();
      renderCart();
    });

    // Confirm & go to booking form
    els.confirmBtn.addEventListener('click', () => {
      syncSelectionToForm();
      closeModal();
      const contact = document.getElementById('contact');
      if (contact) {
        contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const nameInput = document.getElementById('contact-name');
      if (nameInput) setTimeout(() => nameInput.focus(), 420);
    });

    // Zoom & Pan controls
    modal.querySelector('#amZoomIn').addEventListener('click', () => {
      state.zoom = Math.min(2.1, +(state.zoom + 0.25).toFixed(2));
      updateTransform();
    });
    modal.querySelector('#amZoomOut').addEventListener('click', () => {
      state.zoom = Math.max(0.85, +(state.zoom - 0.25).toFixed(2));
      if (state.zoom <= 1) { state.panX = 0; state.panY = 0; }
      updateTransform();
    });
    modal.querySelector('#amZoomReset').addEventListener('click', resetView);

    els.viewport.addEventListener('mousedown', (e) => {
      if (e.target.closest('.am-seat') || e.target.closest('.am-zoom-controls')) return;
      state.dragging = true;
      state.dragStartX = e.clientX - state.panX;
      state.dragStartY = e.clientY - state.panY;
      els.viewport.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', (e) => {
      if (!state.dragging) return;
      state.panX = e.clientX - state.dragStartX;
      state.panY = e.clientY - state.dragStartY;
      updateTransform();
    });
    window.addEventListener('mouseup', () => {
      if (!state.dragging) return;
      state.dragging = false;
      els.viewport.classList.remove('is-dragging');
    });
  }

  function mountInlineBookingCard() {
    const form = document.querySelector('#contact .c-contact__form');
    if (!form || document.getElementById('amInlineCard')) return;

    const card = document.createElement('div');
    card.id = 'amInlineCard';
    card.className = 'am-inline-card';
    card.innerHTML = `
      <div class="am-inline-card__info">
        <div class="am-inline-card__eyebrow">Chọn Ghế Trực Tiếp · Nhà Hát Lớn Hà Nội</div>
        <h4 class="am-inline-card__title">Sơ Đồ Khán Phòng 3 Tầng Tương Tác</h4>
        <p class="am-inline-card__desc">
          Xem góc nhìn từng khu vực, chọn vị trí ghế yêu thích trên sơ đồ hình móng ngựa 3 tầng và tự động điền vào biểu mẫu đặt vé.
        </p>
        <div class="am-inline-tiers">
          <button type="button" class="am-inline-tier-chip" data-open-tier="vvip">
            <span class="am-dot am-dot--vvip"></span>VVIP Sen Vàng · <strong>2.800.000đ</strong>
          </button>
          <button type="button" class="am-inline-tier-chip" data-open-tier="vip">
            <span class="am-dot am-dot--vip"></span>VIP Hạc Trắng · <strong>1.800.000đ</strong>
          </button>
          <button type="button" class="am-inline-tier-chip" data-open-tier="std">
            <span class="am-dot am-dot--std"></span>Tiêu Chuẩn Trăng Thanh · <strong>950.000đ</strong>
          </button>
        </div>
      </div>
      <div class="am-inline-card__actions">
        <button type="button" class="am-btn-gold" id="amOpenMapBtn">
          <span>Mở Sơ Đồ Khán Phòng</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div class="am-inline-selected" id="amInlineSelected">
        <div class="am-inline-selected__pills" id="amInlinePills"></div>
        <div class="am-inline-selected__total" id="amInlineTotal"></div>
      </div>
    `;

    form.parentNode.insertBefore(card, form);

    els.inlineSelected = card.querySelector('#amInlineSelected');
    els.inlinePills = card.querySelector('#amInlinePills');
    els.inlineTotal = card.querySelector('#amInlineTotal');

    card.querySelector('#amOpenMapBtn').addEventListener('click', () => openModal());
    card.querySelectorAll('[data-open-tier]').forEach((btn) => {
      btn.addEventListener('click', () => openModal({ tier: btn.dataset.openTier }));
    });
    card.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-remove-seat]');
      if (!delBtn) return;
      toggleSeat(delBtn.dataset.removeSeat);
      syncSelectionToForm();
    });

    // Enhance form submit message with booking reference code
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.querySelector('.c-contact__status');
      const code = 'GTAS-' + Math.floor(1000 + Math.random() * 9000);
      const seatNote = state.selectedIds.length
        ? ` Ghế đã giữ: ${state.selectedIds.map((id) => SEAT_LOOKUP[id].code).join(', ')}.`
        : '';
      if (status) {
        status.textContent = `Đăng ký giữ vé thành công (Mã đặt chỗ: ${code})!${seatNote} Ban tổ chức sẽ gửi vé điện tử qua email của bạn.`;
      }
    }, true);
  }

  function wireExistingTriggers() {
    // 1. Replace placeholder PDF link "Sơ Đồ Khán Phòng"
    document.querySelectorAll('.c-contact__guide-link, [data-open-auditorium]').forEach((el) => {
      el.setAttribute('href', '#auditorium-map');
      el.removeAttribute('target');
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const tier = el.dataset.openAuditorium || undefined;
        openModal(tier && tier !== 'all' ? { tier } : {});
      });
    });

    // 2. Wire the 3 ticket cards in #document to open their exact tier on the map
    const docItems = document.querySelectorAll('#document .p-home-document__contents .item-link');
    const tierOrder = ['vvip', 'vip', 'std'];
    docItems.forEach((link, idx) => {
      const tier = tierOrder[idx];
      if (!tier) return;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openModal({ tier });
      });
    });
  }

  function init() {
    if (document.getElementById('auditorium-modal')) return;
    mountModal();
    mountInlineBookingCard();
    wireExistingTriggers();
    updateUIState();
    window.GiaoThoaAuditorium = { open: openModal, close: closeModal };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
