/* ==========================================================================
   DJI OSMO ACTION 4 — INTERACTIVE 3D TEARDOWN
   Pure Three.js + HTML + CSS + JavaScript. No external 3D assets.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (current, target, lambda, dt) => lerp(current, target, 1 - Math.exp(-lambda * dt));
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const pad2 = (n) => String(n).padStart(2, '0');
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  /* ------------------------------------------------------------------------
     Part data
     ------------------------------------------------------------------------ */

  const PARTS = [
    {
      id: 'lensCover',
      index: '01',
      cn: '光学镜头盖',
      en: 'GLASS LENS COVER',
      role: 'OPTICAL PROTECTION / GASKET SEAL',
      short: '155° / f2.8',
      side: 'right',
      labelDy: -98,
      offset: [2.15, 0.62, 4.65],
      anchor: [1.36, 0.12, 1.72],
      description:
        '旋拧式高透玻璃保护盖，外圈采用金属锁环与密封胶圈。拆下后可清洁镜片或加装滤镜，同时维持整机 IP68 防护。',
      specs: [
        ['视场角', '155°'],
        ['光圈', 'f/2.8'],
        ['镜片', '高透钢化玻璃'],
        ['拆装', '旋拧式 · 免工具'],
      ],
      integration: 64,
      difficulty: 'EASY',
      metricSuffix: '02 MIN',
      icon: 'lensCover',
    },
    {
      id: 'optics',
      index: '02',
      cn: '光学镜头模组',
      en: 'LENS & SENSOR MODULE',
      role: 'ULTRA-WIDE OPTICS / 1/1.3" CMOS',
      short: '1/1.3" CMOS',
      side: 'right',
      labelDy: 52,
      offset: [0.25, 0.0, 2.9],
      anchor: [1.36, 0.12, 1.16],
      description:
        '由 155° 超广角镜组与 1/1.3 英寸 CMOS 组成。更大的感光面积令等效像素尺寸达到 2.4 μm，在弱光环境中保留更多层次。',
      specs: [
        ['影像传感器', '1/1.3 英寸 CMOS'],
        ['等效像素尺寸', '2.4 μm'],
        ['对焦范围', '0.4 m — ∞'],
        ['最高视频', '4K / 120 fps'],
      ],
      integration: 96,
      difficulty: 'HIGH',
      metricSuffix: '04 LENS',
      icon: 'optics',
    },
    {
      id: 'frontScreen',
      index: '03',
      cn: '前置触控屏',
      en: 'FRONT TOUCHSCREEN',
      role: 'SELFIE MONITOR / QUICK CONTROL',
      short: '1.4" · 750 nit',
      side: 'left',
      labelDy: -86,
      offset: [-2.32, 1.0, 3.05],
      anchor: [-1.96, 0.2, 1.49],
      description:
        '1.4 英寸方形触控屏，用于自拍取景与快速调参。750 cd/m² 高亮面板在户外强光下依然清晰，并支持湿手触控。',
      specs: [
        ['屏幕尺寸', '1.4 英寸'],
        ['分辨率', '320 × 320'],
        ['像素密度', '323 ppi'],
        ['峰值亮度', '750 ± 50 cd/m²'],
      ],
      integration: 72,
      difficulty: 'MEDIUM',
      metricSuffix: '01 PANEL',
      icon: 'frontScreen',
    },
    {
      id: 'chassis',
      index: '04',
      cn: '机身结构中框',
      en: 'STRUCTURAL CHASSIS',
      role: 'MAGNESIUM FRAME / THERMAL CORE',
      short: '70.5 × 44.2 × 32.8',
      side: 'left',
      labelDy: 82,
      offset: [0, 0, 0],
      anchor: [0, 0, 0],
      description:
        '紧凑的 70.5 × 44.2 × 32.8 mm 机身同时承担镜头法兰、双屏固定与快拆结构基准。裸机实现 18 米防水，并可在 -20°C 环境持续工作。',
      specs: [
        ['机身尺寸', '70.5 × 44.2 × 32.8 mm'],
        ['整机重量', '145 g'],
        ['防水能力', '18 m（裸机）'],
        ['工作温度', '-20 — 45 °C'],
      ],
      integration: 89,
      difficulty: 'HIGH',
      metricSuffix: 'IP68',
      icon: 'chassis',
    },
    {
      id: 'mainboard',
      index: '05',
      cn: '影像主板',
      en: 'IMAGING MAINBOARD',
      role: 'ISP / WIRELESS / STABILIZATION',
      short: '4K120 · 130Mbps',
      side: 'right',
      labelDy: 120,
      offset: [0.08, 4.05, -1.25],
      anchor: [0.28, 0.12, 0.35],
      description:
        '影像处理与无线连接中枢，负责 4K/120fps 编码、RockSteady 3.0 增稳与 10-bit D-Log M 色彩处理；板载双频 Wi-Fi 与 BLE 5.0。',
      specs: [
        ['视频规格', '4K / 120 fps'],
        ['最大码流', '130 Mbps'],
        ['增稳系统', 'RockSteady 3.0'],
        ['无线连接', 'Wi-Fi 5 / BLE 5.0'],
      ],
      integration: 98,
      difficulty: 'EXPERT',
      metricSuffix: 'SOC + ISP',
      icon: 'mainboard',
    },
    {
      id: 'battery',
      index: '06',
      cn: '耐寒动力电池',
      en: 'EXTREME BATTERY',
      role: '1770 mAh / LiPo 1S',
      short: '1770 mAh',
      side: 'left',
      labelDy: -120,
      offset: [-4.3, -0.65, -0.52],
      anchor: [-0.25, -1.1, 0.4],
      description:
        '1770 mAh / 6.8 Wh 耐寒电池，支持 -20°C 低温放电。在 1080p/24fps、开启超强增稳且关闭 Wi-Fi 的条件下，最长可录制 160 分钟。',
      specs: [
        ['电池容量', '1770 mAh'],
        ['电池能量', '6.8 Wh'],
        ['标称电压', '3.85 V'],
        ['最长续航', '160 min'],
      ],
      integration: 81,
      difficulty: 'EASY',
      metricSuffix: 'LiPo 1S',
      icon: 'battery',
    },
    {
      id: 'rearScreen',
      index: '07',
      cn: '后置触控屏',
      en: 'REAR TOUCHSCREEN',
      role: '2.25" LIVE-VIEW DISPLAY',
      short: '2.25" / 750 nit',
      side: 'right',
      labelDy: -10,
      offset: [0.72, 0.04, -4.15],
      anchor: [0.08, 0.1, -1.39],
      description:
        '2.25 英寸后置触控屏，360 × 640 显示与 750 cd/m² 亮度兼顾监看与回放。高亮面板保证强光下的取景可见性。',
      specs: [
        ['屏幕尺寸', '2.25 英寸'],
        ['分辨率', '360 × 640'],
        ['像素密度', '326 ppi'],
        ['峰值亮度', '750 ± 50 cd/m²'],
      ],
      integration: 74,
      difficulty: 'MEDIUM',
      metricSuffix: '01 PANEL',
      icon: 'rearScreen',
    },
    {
      id: 'mount',
      index: '08',
      cn: '磁吸快拆底座',
      en: 'MAGNETIC QUICK-RELEASE',
      role: 'MAGNET ARRAY / CLAW LOCK',
      short: 'MAGNETIC LOCK',
      side: 'left',
      labelDy: 98,
      offset: [0.18, -4.3, 0.28],
      anchor: [0, -2.45, 0.15],
      description:
        '磁吸与卡爪双重锁定结构，无需工具即可完成快拆。底部定位槽兼容横竖拍切换，并可沿用 Osmo Action 3 的配件生态。',
      specs: [
        ['锁止结构', '磁吸 + 卡爪'],
        ['拆装方式', '免工具快拆'],
        ['兼容生态', 'Osmo Action 3 配件'],
        ['拓展方向', '横拍 / 竖拍'],
      ],
      integration: 67,
      difficulty: 'EASY',
      metricSuffix: '04 MAGNET',
      icon: 'mount',
    },
    {
      id: 'topControls',
      index: '09',
      cn: '顶部控制模块',
      en: 'TOP CONTROL MODULE',
      role: 'SHUTTER / 3-MIC ARRAY',
      short: '3-MIC ARRAY',
      side: 'right',
      labelDy: -140,
      offset: [3.0, 2.75, 0.0],
      anchor: [1.8, 2.31, -0.1],
      description:
        '顶部集成录制启停键与三麦克风阵列。带凸环的红色快门按键提供明确的盲操作反馈，并具备防风噪与立体声收音结构。',
      specs: [
        ['主按键', '录制启停'],
        ['麦克风', '3 阵列'],
        ['交互设计', '凸环盲操作'],
        ['防护结构', '密封按键'],
      ],
      integration: 58,
      difficulty: 'MEDIUM',
      metricSuffix: '03 MIC',
      icon: 'topControls',
    },
  ];

  const OVERVIEW = {
    id: 'overview',
    index: 'A4',
    cn: '结构总览',
    en: 'OSMO ACTION 4 / FULL SYSTEM',
    role: 'FULL SYSTEM OVERVIEW',
    description:
      '一台为极限环境而生的运动相机。点击任意部件触发拆解动画，逐层查看光学、影像与结构设计。',
    specs: [
      ['影像传感器', '1/1.3 英寸 CMOS'],
      ['最高视频', '4K / 120 fps'],
      ['整机重量', '145 g'],
      ['裸机防水', '18 m'],
    ],
    integration: 92,
    difficulty: 'LOW',
    metricSuffix: '09 MODULES',
    icon: 'overview',
  };

  const OVERVIEW_ICON = `
    <svg viewBox="0 0 160 110" aria-hidden="true">
      <rect class="bp-fill" x="20" y="18" width="120" height="74" rx="11" />
      <rect class="bp-dim" x="28" y="25" width="104" height="60" rx="7" />
      <circle class="bp-fill" cx="101" cy="55" r="22" />
      <circle class="bp-dim" cx="101" cy="55" r="15" />
      <circle class="bp-dim" cx="101" cy="55" r="8" />
      <rect class="bp-dim" x="40" y="38" width="31" height="31" rx="2" />
      <path class="bp-dim" d="M45 63l7-7 5 4 7-9" />
      <path class="bp-dim" d="M40 31h31" />
      <path class="bp-dim" d="M129 38v14M126 41l3-3 3 3M126 49l3 3 3-3" />
      <path class="bp-hot" d="M20 70h-9M20 80h-5M140 30h5" />
      <path class="bp-dim" d="M20 98v5M140 98v5M20 101h120" />
    </svg>`;

  const ICONS = {
    lensCover: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <circle class="bp-fill" cx="80" cy="55" r="38" />
        <circle class="bp-dim" cx="80" cy="55" r="31" />
        <circle class="bp-dim" cx="80" cy="55" r="23" />
        <circle class="bp-fill" cx="80" cy="55" r="14" />
        <path class="bp-dim" d="M44 29c8-9 19-14 31-15" />
        <path class="bp-hot" d="M102 24l8-6M111 31l9-4M116 41l10-1" />
        <path class="bp-dim" d="M34 95h92M34 91v8M126 91v8" />
        <path class="bp-dim" d="M34 88v-5M126 88v-5" />
        <text x="79" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">Ø 24 MM</text>
      </svg>`,
    optics: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect class="bp-dim" x="20" y="28" width="68" height="54" rx="4" />
        <rect class="bp-fill" x="28" y="36" width="34" height="34" rx="2" />
        <path class="bp-dim" d="M30 40h30v26H30z" />
        <path class="bp-dim" d="M34 44h22v18H34z" />
        <circle class="bp-fill" cx="112" cy="55" r="30" />
        <circle class="bp-dim" cx="112" cy="55" r="22" />
        <circle class="bp-dim" cx="112" cy="55" r="13" />
        <circle class="bp-fill" cx="112" cy="55" r="5" />
        <path class="bp-hot" d="M104 32l-8-7M119 32l7-8M124 43l10-3" />
        <path class="bp-dim" d="M81 55h11M88 40h34M88 70h34" />
        <path class="bp-dim" d="M46 25v-5M119 25v-5M46 21h73" />
        <text x="82" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">1/1.3" CMOS · 155°</text>
      </svg>`,
    frontScreen: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect class="bp-fill" x="44" y="16" width="72" height="72" rx="7" />
        <rect class="bp-dim" x="51" y="23" width="58" height="58" rx="3" />
        <path class="bp-dim" d="M51 35h58M58 44v15l10-7.5z" />
        <path class="bp-dim" d="M51 68h58M58 74h18M80 74h10" />
        <path class="bp-hot" d="M124 26h8M124 32h5" />
        <path class="bp-dim" d="M34 82h92M34 78v8M126 78v8" />
        <path class="bp-dim" d="M34 75v-4M126 75v-4" />
        <text x="80" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">1.4" · 320 × 320</text>
      </svg>`,
    chassis: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <path class="bp-fill" d="M33 26h94l10 10v39l-10 10H33L23 75V36z" />
        <path class="bp-dim" d="M38 33h84l8 8v29l-8 8H38l-8-8V41z" />
        <circle class="bp-fill" cx="104" cy="55" r="17" />
        <circle class="bp-dim" cx="104" cy="55" r="11" />
        <rect class="bp-dim" x="45" y="42" width="26" height="26" rx="2" />
        <path class="bp-dim" d="M52 49h12M52 55h12M52 61h8" />
        <path class="bp-hot" d="M121 38h8M121 46h5M23 84h114" />
        <path class="bp-dim" d="M23 89v5M137 89v5M23 92h114" />
        <text x="80" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">70.5 × 44.2 × 32.8 MM</text>
      </svg>`,
    mainboard: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect class="bp-fill" x="32" y="22" width="96" height="66" rx="3" />
        <rect class="bp-dim" x="40" y="29" width="31" height="25" rx="2" />
        <rect class="bp-dim" x="79" y="29" width="20" height="15" rx="1" />
        <rect class="bp-dim" x="105" y="29" width="15" height="25" rx="1" />
        <path class="bp-dim" d="M40 64h36v16H40zM84 54h36M84 62h26M84 70h32M84 78h18" />
        <circle class="bp-hot" cx="52" cy="42" r="2.5" />
        <path class="bp-dim" d="M112 40h5M112 46h5M112 52h5" />
        <path class="bp-dim" d="M32 16v-4M128 16v-4M32 12h96" />
        <path class="bp-hot" d="M139 76l7 4M139 82l5 3" />
        <text x="80" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">ISP · WIRELESS · STABILIZATION</text>
      </svg>`,
    battery: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect class="bp-fill" x="43" y="24" width="67" height="58" rx="5" />
        <path class="bp-dim" d="M50 31h53v44H50z" />
        <path class="bp-hot" d="M116 25h7v7h-7z" />
        <path class="bp-dim" d="M116 37h7M116 43h7" />
        <path class="bp-dim" d="M74 37l-10 19h9l-4 17 17-22h-9l6-14z" />
        <path class="bp-dim" d="M50 84v5M103 84v5M50 88h53" />
        <path class="bp-dim" d="M50 80v-3M103 80v-3" />
        <path class="bp-hot" d="M126 57h8M126 63h5" />
        <text x="80" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">1770 mAh / 6.8 Wh</text>
      </svg>`,
    rearScreen: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect class="bp-fill" x="24" y="27" width="112" height="54" rx="5" />
        <rect class="bp-dim" x="31" y="33" width="98" height="42" rx="2" />
        <path class="bp-dim" d="M31 44h98M76 44l5-8 5 8M107 44h14" />
        <path class="bp-dim" d="M31 64h98M38 70h18M64 70h12M84 70h18M110 70h12" />
        <path class="bp-hot" d="M110 35h10M38 35h5" />
        <path class="bp-dim" d="M24 87v5M136 87v5M24 90h112" />
        <text x="80" y="103" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">2.25" · 360 × 640</text>
      </svg>`,
    mount: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <rect class="bp-fill" x="32" y="36" width="96" height="36" rx="5" />
        <rect class="bp-dim" x="39" y="42" width="82" height="24" rx="3" />
        <circle class="bp-dim" cx="54" cy="54" r="6" />
        <circle class="bp-dim" cx="80" cy="54" r="6" />
        <circle class="bp-dim" cx="106" cy="54" r="6" />
        <path class="bp-hot" d="M24 62h7M129 62h7" />
        <path class="bp-dim" d="M40 80h80M46 85h68M46 80v5M114 80v5" />
        <path class="bp-dim" d="M58 30h44M63 25h34" />
        <path class="bp-dim" d="M32 92v5M128 92v5M32 95h96" />
        <text x="80" y="105" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">MAGNETIC QUICK-RELEASE</text>
      </svg>`,
    topControls: `
      <svg viewBox="0 0 160 110" aria-hidden="true">
        <path class="bp-fill" d="M31 37h98l-8 26H39z" />
        <circle class="bp-fill" cx="108" cy="47" r="12" />
        <circle class="bp-dim" cx="108" cy="47" r="8" />
        <circle class="bp-hot" cx="108" cy="47" r="4" />
        <path class="bp-dim" d="M48 45h9M48 51h9M48 57h9M64 45h9M64 51h9M64 57h9M80 45h7M80 51h7M80 57h7" />
        <path class="bp-dim" d="M31 70v8M129 70v8M31 74h98" />
        <path class="bp-dim" d="M76 82v9M84 82v9" />
        <text x="80" y="105" fill="currentColor" font-family="monospace" font-size="5" text-anchor="middle" opacity=".55">SHUTTER · 3-MIC ARRAY</text>
      </svg>`,
    overview: OVERVIEW_ICON,
  };

  /* ------------------------------------------------------------------------
     Runtime state
     ------------------------------------------------------------------------ */

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    selected: null,
    hovered: null,
    explode: 0,
    targetExplode: 0,
    autoRotate: !prefersReducedMotion,
    labels: true,
    booted: false,
    guideSeen: false,
    dragging: false,
    pointerDown: false,
    moved: false,
    width: window.innerWidth,
    height: window.innerHeight,
    lastScreenUpdate: 0,
    lastTelemetry: 0,
    lastMeter: -1,
    zoomedByUser: false,
    explodeTween: { active: false, from: 0, to: 0, start: 0, duration: 1.1 },
  };

  const dom = {
    boot: null,
    bootFill: null,
    bootPct: null,
    bootStatus: null,
    partList: null,
    partTooltip: null,
    tipIndex: null,
    tipName: null,
    tipEn: null,
    labelLayer: null,
    leaderLayer: null,
    inspectCn: null,
    inspectEn: null,
    inspectNo: null,
    inspectDesc: null,
    blueprintIcon: null,
    blueprintGhost: null,
    blueprintCaption: null,
    specList: null,
    metricAValue: null,
    metricAFill: null,
    metricBValue: null,
    explodePct: null,
    meterFill: null,
    meterState: null,
    explodeToggle: null,
    explodeToggleLabel: null,
    explodeToggleSmall: null,
    autoRotateBtn: null,
    labelsBtn: null,
    figureReadout: null,
    explodeReadout: null,
    azReadout: null,
    elReadout: null,
    collapseBtn: null,
    collapseLabel: null,
    inspectExplodeBtn: null,
    guideCard: null,
    toast: null,
    toastText: null,
    partsPanel: null,
    inspector: null,
    mobilePartsBtn: null,
    mobileInspectorBtn: null,
  };

  /* ------------------------------------------------------------------------
     Three.js globals
     ------------------------------------------------------------------------ */

  let THREE_READY = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let assembly = null;
  let envTexture = null;
  let clock = null;
  let raycaster = null;
  let pointerNdc = new THREE.Vector2();
  let pickables = [];
  let partMap = new Map();
  let labelEntries = [];
  let selectionRig = null;
  let selectionRingSpin = null;
  let particleField = null;
  let screenCanvases = null;
  let lensHighlight = null;
  let bootStartedAt = 0;
  let toastTimer = null;
  let currentPreset = { fov: 34, base: 15.3, exploded: 22.8 };
  let guideAutoTimer = null;

  const glowTextureCache = { ring: null, dot: null };

  const camState = {
    theta: 0.68,
    phi: 1.14,
    radius: 20,
    thetaTarget: 0.68,
    phiTarget: 1.14,
    radiusTarget: 17,
    target: new THREE.Vector3(0, 0.12, 0),
    targetGoal: new THREE.Vector3(0, 0.12, 0),
    intro: 0,
  };

  const pointerState = {
    pointers: new Map(),
    dragMode: null,
    lastX: 0,
    lastY: 0,
    downX: 0,
    downY: 0,
    pinchDistance: 0,
    pinchX: 0,
    pinchY: 0,
    hoverRaf: 0,
    hoverX: 0,
    hoverY: 0,
    hoverDirty: false,
  };

  /* ------------------------------------------------------------------------
     Boot helpers
     ------------------------------------------------------------------------ */

  function cacheDom() {
    dom.boot = $('#boot');
    dom.bootFill = $('#bootFill');
    dom.bootPct = $('#bootPct');
    dom.bootStatus = $('#bootStatus');
    dom.partList = $('#partList');
    dom.partTooltip = $('#partTooltip');
    dom.tipIndex = $('#tipIndex');
    dom.tipName = $('#tipName');
    dom.tipEn = $('#tipEn');
    dom.labelLayer = $('#labelLayer');
    dom.leaderLayer = $('#leaderLayer');
    dom.inspectCn = $('#inspectCn');
    dom.inspectEn = $('#inspectEn');
    dom.inspectNo = $('#inspectNo');
    dom.inspectDesc = $('#inspectDesc');
    dom.blueprintIcon = $('#blueprintIcon');
    dom.blueprintGhost = $('#blueprintGhost');
    dom.blueprintCaption = $('#blueprintCaption');
    dom.specList = $('#specList');
    dom.metricAValue = $('#metricAValue');
    dom.metricAFill = $('#metricAFill');
    dom.metricBValue = $('#metricBValue');
    dom.explodePct = $('#explodePct');
    dom.meterFill = $('#meterFill');
    dom.meterState = $('#meterState');
    dom.explodeToggle = $('#explodeToggle');
    dom.explodeToggleLabel = dom.explodeToggle.querySelector('.btn-copy b');
    dom.explodeToggleSmall = dom.explodeToggle.querySelector('.btn-copy small');
    dom.autoRotateBtn = $('#autoRotateBtn');
    dom.labelsBtn = $('#labelsBtn');
    dom.figureReadout = $('#figureReadout');
    dom.explodeReadout = $('#explodeReadout');
    dom.azReadout = $('#azReadout');
    dom.elReadout = $('#elReadout');
    dom.collapseBtn = $('#collapseBtn');
    dom.collapseLabel = $('#collapseLabel');
    dom.inspectExplodeBtn = $('#inspectExplodeBtn');
    dom.resetViewBtn = $('#resetViewBtn');
    dom.guideCard = $('#guideCard');
    dom.toast = $('#toast');
    dom.toastText = $('#toastText');
    dom.partsPanel = $('#partsPanel');
    dom.inspector = $('#inspector');
    dom.mobilePartsBtn = $('#mobilePartsBtn');
    dom.mobileInspectorBtn = $('#mobileInspectorBtn');
  }

  function setBoot(progress, status) {
    const p = Math.round(clamp(progress, 0, 100));
    if (dom.bootFill) dom.bootFill.style.width = `${p}%`;
    if (dom.bootPct) dom.bootPct.textContent = `${pad2(p)}%`;
    if (dom.bootStatus && status) dom.bootStatus.textContent = status;
  }

  function bootError(error) {
    console.error('[A4] failed to initialize', error);
    if (dom.bootStatus) dom.bootStatus.textContent = '场景初始化失败，请刷新重试';
    if (dom.bootPct) dom.bootPct.textContent = 'ERR';
    if (dom.bootFill) {
      dom.bootFill.style.width = '100%';
      dom.bootFill.style.background = '#ff6d4d';
    }
  }

  function finishBoot() {
    if (!dom.boot) return;
    setBoot(100, '系统就绪');
    window.setTimeout(() => {
      dom.boot.classList.add('is-hidden');
      state.booted = true;
      window.__A4_READY__ = true;
      window.setTimeout(() => {
        if (!state.guideSeen) openGuide();
      }, 500);
    }, 420);
  }

  /* ------------------------------------------------------------------------
     Canvas / texture helpers
     ------------------------------------------------------------------------ */

  function roundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(Math.max(r, 0), Math.min(w, h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function createCanvasTexture(width, height, draw, options = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
    if (options.wrapS) texture.wrapS = options.wrapS;
    if (options.wrapT) texture.wrapT = options.wrapT;
    if (options.repeat) texture.repeat.set(options.repeat[0], options.repeat[1]);
    return { texture, canvas, ctx };
  }

  function drawSpacedText(ctx, text, x, y, spacing) {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((sum, value) => sum + value, 0) + spacing * Math.max(0, chars.length - 1);
    let cursor = x - total / 2;
    ctx.textAlign = 'left';
    chars.forEach((ch, i) => {
      ctx.fillText(ch, cursor, y);
      cursor += widths[i] + spacing;
    });
    return total;
  }

  function makeTextTexture(text, options = {}) {
    const width = options.width || 512;
    const height = options.height || 128;
    const fontSize = options.fontSize || 64;
    const color = options.color || '#f3ffff';
    const weight = options.weight || 600;
    const spacing = options.spacing ?? 8;
    return createCanvasTexture(width, height, (ctx) => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      ctx.font = `${weight} ${fontSize}px "Segoe UI", "Microsoft YaHei", sans-serif`;
      ctx.textBaseline = 'middle';
      drawSpacedText(ctx, text, width / 2, height / 2 + 2, spacing);
    });
  }

  function makeRingGlowTexture() {
    if (glowTextureCache.ring) return glowTextureCache.ring;
    const { texture } = createCanvasTexture(256, 256, (ctx, w, h) => {
      const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.28, 'rgba(255,255,255,0)');
      gradient.addColorStop(0.46, 'rgba(255,255,255,0.04)');
      gradient.addColorStop(0.62, 'rgba(255,255,255,0.36)');
      gradient.addColorStop(0.69, 'rgba(255,255,255,0.1)');
      gradient.addColorStop(0.84, 'rgba(255,255,255,0.025)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    });
    glowTextureCache.ring = texture;
    return texture;
  }

  function makeDotGlowTexture() {
    if (glowTextureCache.dot) return glowTextureCache.dot;
    const { texture } = createCanvasTexture(128, 128, (ctx, w, h) => {
      const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
      gradient.addColorStop(0.2, 'rgba(255,255,255,0.55)');
      gradient.addColorStop(0.55, 'rgba(255,255,255,0.08)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    });
    glowTextureCache.dot = texture;
    return texture;
  }

  function roundedShape(w, h, r) {
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    const radius = Math.min(r, w / 2, h / 2);
    shape.moveTo(x + radius, y);
    shape.lineTo(x + w - radius, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + radius);
    shape.lineTo(x + w, y + h - radius);
    shape.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    shape.lineTo(x + radius, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    shape.closePath();
    return shape;
  }

  function roundedPlateGeometry(w, h, r, depth = 0.08, bevel = 0.015) {
    const shape = roundedShape(w, h, r);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      steps: 1,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 24,
    });
    geometry.center();
    geometry.computeVertexNormals();
    return geometry;
  }

  function makeMesh(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0], options = {}) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;
    if (options.renderOrder !== undefined) mesh.renderOrder = options.renderOrder;
    if (options.noPick) mesh.userData.noPick = true;
    return mesh;
  }

  function addMesh(group, geometry, material, position, rotation, options) {
    const mesh = makeMesh(geometry, material, position, rotation, options);
    group.add(mesh);
    return mesh;
  }

  function makeScrew(radius = 0.065, depth = 0.028) {
    const screw = new THREE.Group();
    const head = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 20), materialMetal());
    head.rotation.x = Math.PI / 2;
    screw.add(head);
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.25, radius * 0.18, depth + 0.008),
      materialDarkMetal()
    );
    slot.position.z = 0.002;
    screw.add(slot);
    screw.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return screw;
  }

  /* ------------------------------------------------------------------------
     Screen content
     ------------------------------------------------------------------------ */

  function drawPreviewScene(ctx, w, h, variant = 0) {
    ctx.clearRect(0, 0, w, h);

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (variant === 0) {
      sky.addColorStop(0, '#0b2330');
      sky.addColorStop(0.42, '#155263');
      sky.addColorStop(0.7, '#d07d4b');
      sky.addColorStop(1, '#241814');
    } else {
      sky.addColorStop(0, '#0a1926');
      sky.addColorStop(0.52, '#174b59');
      sky.addColorStop(0.82, '#c77249');
      sky.addColorStop(1, '#18110d');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sunX = w * 0.68;
    const sunY = h * 0.58;
    const sun = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.22);
    sun.addColorStop(0, 'rgba(255,218,170,0.8)');
    sun.addColorStop(0.1, 'rgba(255,155,94,0.38)');
    sun.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,220,180,0.7)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(6, w * 0.025), 0, TAU);
    ctx.fill();

    // Layered mountain silhouettes.
    const drawRidge = (yBase, amplitude, color, seed) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, yBase);
      let x = 0;
      let i = 0;
      while (x <= w) {
        const phase = i * 0.9 + seed;
        const y = yBase - Math.sin(phase) * amplitude - Math.cos(phase * 2.1) * amplitude * 0.34;
        ctx.lineTo(x, y);
        x += w / 18;
        i += 1;
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    drawRidge(h * 0.68, h * 0.09, 'rgba(21,35,39,0.72)', 1.4);
    drawRidge(h * 0.78, h * 0.08, 'rgba(10,20,24,0.88)', 4.2);
    drawRidge(h * 0.9, h * 0.055, 'rgba(4,10,12,0.95)', 8.8);

    // Water reflection lines.
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#ffbd86';
    ctx.lineWidth = Math.max(1, w * 0.002);
    for (let i = 0; i < 9; i += 1) {
      const y = h * (0.74 + i * 0.027);
      const spread = (i / 9) * w * 0.44;
      ctx.beginPath();
      ctx.moveTo(sunX - spread / 2, y);
      ctx.lineTo(sunX + spread / 2, y);
      ctx.stroke();
    }
    ctx.restore();

    // Viewfinder grid.
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo((w / 3) * i, h * 0.1);
      ctx.lineTo((w / 3) * i, h * 0.82);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.06, (h * 0.1) + ((h * 0.72) / 3) * i);
      ctx.lineTo(w * 0.94, (h * 0.1) + ((h * 0.72) / 3) * i);
      ctx.stroke();
    }
    ctx.restore();

    // Center crosshair.
    ctx.save();
    ctx.strokeStyle = 'rgba(235,255,255,0.55)';
    ctx.lineWidth = 1.4;
    const cx = w * 0.5;
    const cy = h * 0.47;
    const arm = Math.max(9, w * 0.032);
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy);
    ctx.lineTo(cx - arm * 0.35, cy);
    ctx.moveTo(cx + arm * 0.35, cy);
    ctx.lineTo(cx + arm, cy);
    ctx.moveTo(cx, cy - arm);
    ctx.lineTo(cx, cy - arm * 0.35);
    ctx.moveTo(cx, cy + arm * 0.35);
    ctx.lineTo(cx, cy + arm);
    ctx.stroke();
    ctx.restore();

    return { cx, cy };
  }

  function createScreenTextures() {
    const front = createCanvasTexture(640, 640, (ctx, w, h) => drawFrontScreen(ctx, w, h, 0));
    const rear = createCanvasTexture(960, 540, (ctx, w, h) => drawRearScreen(ctx, w, h, 0));
    screenCanvases = { front, rear, last: 0 };
  }

  function drawFrontScreen(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    roundedRectPath(ctx, 0, 0, w, h, 34);
    ctx.save();
    ctx.clip();

    drawPreviewScene(ctx, w, h, 1);

    // Top status
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(0, 0, w, h * 0.14);
    ctx.fillStyle = '#ff5f49';
    ctx.beginPath();
    ctx.arc(w * 0.075, h * 0.064, w * 0.016, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f4ffff';
    ctx.font = `600 ${Math.round(w * 0.034)}px ${'Segoe UI, sans-serif'}`;
    ctx.textAlign = 'left';
    ctx.fillText('REC', w * 0.11, h * 0.076);
    ctx.font = `500 ${Math.round(w * 0.028)}px "Cascadia Code", monospace`;
    ctx.fillStyle = 'rgba(240,255,255,0.88)';
    ctx.fillText('00:12:36', w * 0.38, h * 0.076);

    // Battery icon
    const bx = w * 0.84;
    const by = h * 0.048;
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.strokeRect(bx, by, w * 0.08, h * 0.035);
    ctx.fillStyle = '#78f4df';
    ctx.fillRect(bx + 3, by + 3, w * 0.058, h * 0.027);
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillRect(bx + w * 0.082, by + h * 0.01, w * 0.007, h * 0.015);

    // Corner frame
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    const inset = w * 0.07;
    const corner = w * 0.1;
    ctx.beginPath();
    ctx.moveTo(inset, inset + corner);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + corner, inset);
    ctx.moveTo(w - inset - corner, inset);
    ctx.lineTo(w - inset, inset);
    ctx.lineTo(w - inset, inset + corner);
    ctx.stroke();

    // Bottom status
    const bottom = ctx.createLinearGradient(0, h * 0.76, 0, h);
    bottom.addColorStop(0, 'rgba(0,0,0,0)');
    bottom.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = bottom;
    ctx.fillRect(0, h * 0.68, w, h * 0.32);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#eaffff';
    ctx.font = `600 ${Math.round(w * 0.056)}px "Segoe UI", sans-serif`;
    ctx.fillText('4K', w * 0.08, h * 0.87);
    ctx.fillStyle = '#80f8e4';
    ctx.font = `500 ${Math.round(w * 0.035)}px "Cascadia Code", monospace`;
    ctx.fillText('120', w * 0.17, h * 0.87);
    ctx.fillStyle = 'rgba(255,255,255,0.64)';
    ctx.font = `400 ${Math.round(w * 0.027)}px "Cascadia Code", monospace`;
    ctx.fillText('16:9  ·  155°', w * 0.08, h * 0.93);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('D-LOG M', w * 0.92, h * 0.93);

    // Tap hint
    if (Math.floor(elapsed / 2) % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.font = `400 ${Math.round(w * 0.025)}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('轻触屏幕以切换', w / 2, h * 0.83);
    }

    ctx.restore();
    // Glass edge
    roundedRectPath(ctx, 1, 1, w - 2, h - 2, 33);
    ctx.strokeStyle = 'rgba(180,255,250,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawRearScreen(ctx, w, h, elapsed) {
    ctx.clearRect(0, 0, w, h);
    roundedRectPath(ctx, 0, 0, w, h, 22);
    ctx.save();
    ctx.clip();

    drawPreviewScene(ctx, w, h, 0);

    // Top bar
    ctx.fillStyle = 'rgba(2,10,14,0.48)';
    ctx.fillRect(0, 0, w, h * 0.18);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.18);
    ctx.lineTo(w, h * 0.18);
    ctx.stroke();

    // top left status
    ctx.fillStyle = '#ff5b45';
    ctx.beginPath();
    ctx.arc(w * 0.036, h * 0.09, h * 0.016, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f4ffff';
    ctx.font = `600 ${Math.round(h * 0.048)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('REC', w * 0.058, h * 0.106);
    ctx.font = `500 ${Math.round(h * 0.038)}px "Cascadia Code", monospace`;
    ctx.fillStyle = 'rgba(240,255,255,0.88)';
    ctx.fillText('00:12:36', w * 0.14, h * 0.106);

    // histogram
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(w * 0.33, h * 0.035, w * 0.16, h * 0.102);
    ctx.fillStyle = 'rgba(123,248,232,0.78)';
    const bars = 22;
    for (let i = 0; i < bars; i += 1) {
      const bh = (Math.sin(i * 1.7) * 0.32 + Math.cos(i * 0.8) * 0.18 + 0.55) * h * 0.075;
      ctx.fillRect(w * 0.337 + (i * w * 0.007), h * 0.127 - bh, w * 0.0038, bh);
    }

    // battery + wifi
    const bx = w * 0.84;
    const by = h * 0.056;
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = Math.max(1.5, h * 0.0045);
    ctx.strokeRect(bx, by, w * 0.06, h * 0.05);
    ctx.fillStyle = '#7af5df';
    ctx.fillRect(bx + 3, by + 3, w * 0.044, h * 0.038);
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillRect(bx + w * 0.061, by + h * 0.015, w * 0.005, h * 0.02);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(w * 0.805, h * 0.095, h * (0.013 + i * 0.014), Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    }

    // Safe-area corners
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 1.5;
    const insetX = w * 0.04;
    const insetY = h * 0.1;
    const cLen = w * 0.032;
    ctx.beginPath();
    ctx.moveTo(insetX, insetY + cLen);
    ctx.lineTo(insetX, insetY);
    ctx.lineTo(insetX + cLen, insetY);
    ctx.moveTo(w - insetX - cLen, insetY);
    ctx.lineTo(w - insetX, insetY);
    ctx.lineTo(w - insetX, insetY + cLen);
    ctx.stroke();

    // Center focus brackets
    ctx.strokeStyle = 'rgba(255,255,255,0.48)';
    ctx.lineWidth = 1.2;
    const focusW = w * 0.13;
    const focusH = h * 0.18;
    const fx = w * 0.5 - focusW / 2;
    const fy = h * 0.44;
    ctx.beginPath();
    ctx.moveTo(fx, fy + focusH * 0.3);
    ctx.lineTo(fx, fy);
    ctx.lineTo(fx + focusW * 0.3, fy);
    ctx.moveTo(fx + focusW - focusW * 0.3, fy);
    ctx.lineTo(fx + focusW, fy);
    ctx.lineTo(fx + focusW, fy + focusH * 0.3);
    ctx.moveTo(fx, fy + focusH - focusH * 0.3);
    ctx.lineTo(fx, fy + focusH);
    ctx.lineTo(fx + focusW * 0.3, fy + focusH);
    ctx.moveTo(fx + focusW - focusW * 0.3, fy + focusH);
    ctx.lineTo(fx + focusW, fy + focusH);
    ctx.lineTo(fx + focusW, fy + focusH - focusH * 0.3);
    ctx.stroke();

    // Bottom control dock
    const dockY = h * 0.76;
    const grad = ctx.createLinearGradient(0, dockY, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.28, 'rgba(0,0,0,0.42)');
    grad.addColorStop(1, 'rgba(0,0,0,0.74)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, dockY, w, h * 0.24);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(0, dockY + h * 0.04);
    ctx.lineTo(w, dockY + h * 0.04);
    ctx.stroke();

    // Mode pills
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.font = `400 ${Math.round(h * 0.027)}px "Segoe UI", sans-serif`;
    ctx.fillText('视频', w * 0.16, dockY + h * 0.072);
    ctx.fillText('照片', w * 0.34, dockY + h * 0.072);
    ctx.fillText('延时', w * 0.52, dockY + h * 0.072);
    ctx.fillStyle = '#7cf7e4';
    ctx.fillText('慢动作', w * 0.71, dockY + h * 0.072);
    ctx.fillText('设置', w * 0.88, dockY + h * 0.072);
    ctx.fillStyle = '#7cf7e4';
    ctx.fillRect(w * 0.67, dockY + h * 0.088, w * 0.085, 2);

    // Record button
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.71, h * 0.065, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#ff5d46';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.71, h * 0.043, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffb7a5';
    ctx.beginPath();
    ctx.arc(w * 0.5 - h * 0.012, h * 0.71 - h * 0.012, h * 0.013, 0, TAU);
    ctx.fill();

    // Exposure values
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = `400 ${Math.round(h * 0.024)}px "Cascadia Code", monospace`;
    ctx.fillText('ISO 400', w * 0.055, h * 0.84);
    ctx.fillText('1/240', w * 0.055, h * 0.88);
    ctx.textAlign = 'right';
    ctx.fillText('EV +0.3', w * 0.945, h * 0.84);
    ctx.fillText('WB 5600K', w * 0.945, h * 0.88);

    // Tap hint pulse
    if (Math.floor(elapsed / 2) % 2 === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = `400 ${Math.round(h * 0.022)}px "Segoe UI", sans-serif`;
      ctx.fillText('上滑解锁屏幕', w / 2, h * 0.94);
    }

    // Watermark-esque model label
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = `500 ${Math.round(h * 0.019)}px "Cascadia Code", monospace`;
    ctx.fillText('ACTION 4', w * 0.94, h * 0.21);

    ctx.restore();
    roundedRectPath(ctx, 1.5, 1.5, w - 3, h - 3, 21);
    ctx.strokeStyle = 'rgba(180,255,250,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function updateScreenTextures(now) {
    if (!screenCanvases) return;
    if (now - screenCanvases.last < 420) return;
    screenCanvases.last = now;
    const elapsed = now / 1000;
    drawFrontScreen(screenCanvases.front.ctx, screenCanvases.front.canvas.width, screenCanvases.front.canvas.height, elapsed);
    drawRearScreen(screenCanvases.rear.ctx, screenCanvases.rear.canvas.width, screenCanvases.rear.canvas.height, elapsed);
    screenCanvases.front.texture.needsUpdate = true;
    screenCanvases.rear.texture.needsUpdate = true;
  }

  /* ------------------------------------------------------------------------
     Environment / renderer
     ------------------------------------------------------------------------ */

  function createProceduralEnvironment() {
    const size = 256;
    const gradients = [
      ['#070d12', '#0b252b', '#123b42'],
      ['#05090d', '#0a1a20', '#0e2f35'],
      ['#111d23', '#214d53', '#0a1216'],
      ['#020405', '#060a0c', '#0a1114'],
      ['#081016', '#1f4e54', '#0c1f25'],
      ['#05090c', '#0b181d', '#160f0b'],
    ];
    const faces = gradients.map((colors, index) => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, size, size);
      gradient.addColorStop(0, colors[0]);
      gradient.addColorStop(0.55, colors[1]);
      gradient.addColorStop(1, colors[2]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);

      ctx.globalCompositeOperation = 'screen';
      const glow = ctx.createRadialGradient(
        size * (index === 0 ? 0.2 : 0.7),
        size * 0.25,
        0,
        size * 0.5,
        size * 0.5,
        size * 0.8
      );
      glow.addColorStop(0, index === 5 ? 'rgba(255,145,90,0.22)' : 'rgba(136,255,244,0.22)');
      glow.addColorStop(0.4, 'rgba(90,200,210,0.045)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = index === 5 ? 'rgba(255,155,100,0.18)' : 'rgba(190,255,252,0.18)';
      ctx.fillRect(size * (index === 4 ? 0.1 : 0.62), 0, size * 0.025, size);
      ctx.fillStyle = 'rgba(240,255,255,0.08)';
      ctx.fillRect(0, size * 0.18, size, size * 0.012);
      ctx.globalCompositeOperation = 'source-over';
      return canvas;
    });

    const cube = new THREE.CubeTexture(faces);
    cube.needsUpdate = true;
    cube.encoding = THREE.sRGBEncoding;
    return cube;
  }

  function initThree() {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: $('#scene'),
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch (error) {
      throw new Error('WebGL 不可用: ' + error.message);
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(currentPreset.fov, window.innerWidth / window.innerHeight, 0.1, 200);
    envTexture = createProceduralEnvironment();

    clock = new THREE.Clock();
    raycaster = new THREE.Raycaster();
    raycaster.params.Points.threshold = 0.1;
    THREE_READY = true;
  }

  function addLights() {
    const hemi = new THREE.HemisphereLight(0x86e5e2, 0x040508, 0.72);
    scene.add(hemi);

    const ambient = new THREE.AmbientLight(0x4a7e88, 0.38);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff1de, 1.75);
    key.position.set(9.5, 13, 12);
    key.castShadow = true;
    const shadowSize = window.innerWidth < 900 ? 1024 : 2048;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 45;
    key.shadow.camera.left = -12;
    key.shadow.camera.right = 12;
    key.shadow.camera.top = 12;
    key.shadow.camera.bottom = -12;
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x8ce9f2, 0.72);
    fill.position.set(-10, 5, 8);
    scene.add(fill);

    const rimCyan = new THREE.PointLight(0x60f8ef, 3.0, 28, 2);
    rimCyan.position.set(-8, 5.5, -8);
    scene.add(rimCyan);

    const rimWarm = new THREE.PointLight(0xff8a50, 2.1, 26, 2);
    rimWarm.position.set(8.5, -3.5, -5.5);
    scene.add(rimWarm);

    const lensGlow = new THREE.PointLight(0x65fff0, 1.2, 8, 2);
    lensGlow.position.set(1.3, 0.2, 4.2);
    scene.add(lensGlow);
  }

  function createParticles() {
    const count = 620;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const colorA = new THREE.Color(0x63e9df);
    const colorB = new THREE.Color(0x9fc9d4);

    for (let i = 0; i < count; i += 1) {
      const radius = 10 + Math.pow(Math.random(), 0.55) * 26;
      const theta = Math.random() * TAU;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72 + 1.5;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      const color = (Math.random() > 0.82 ? colorA : colorB).clone();
      color.multiplyScalar(0.3 + Math.random() * 0.7);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.045,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    particleField = new THREE.Points(geometry, material);
    particleField.userData.ignoreGlow = true;
    particleField.frustumCulled = false;
    scene.add(particleField);
  }

  /* ------------------------------------------------------------------------
     Materials
     ------------------------------------------------------------------------ */

  const materialCache = new Map();
  let shellMicroTexture = null;

  function getShellMicroTexture() {
    if (shellMicroTexture) return shellMicroTexture;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(256, 256);
    for (let i = 0; i < image.data.length; i += 4) {
      const grain = 104 + Math.random() * 70;
      image.data[i] = grain;
      image.data[i + 1] = grain;
      image.data[i + 2] = grain;
      image.data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#dedede';
    ctx.lineWidth = 1;
    for (let i = 0; i < 26; i += 1) {
      const y = Math.random() * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + (Math.random() - 0.5) * 8);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    shellMicroTexture = new THREE.CanvasTexture(canvas);
    shellMicroTexture.wrapS = THREE.RepeatWrapping;
    shellMicroTexture.wrapT = THREE.RepeatWrapping;
    shellMicroTexture.repeat.set(4, 3);
    shellMicroTexture.encoding = THREE.LinearEncoding;
    return shellMicroTexture;
  }

  function standardMaterial(key, options) {
    if (materialCache.has(key)) return materialCache.get(key);
    const material = new THREE.MeshStandardMaterial(Object.assign({
      envMap: envTexture,
      envMapIntensity: 0.9,
    }, options));
    materialCache.set(key, material);
    return material;
  }

  function physicalMaterial(key, options) {
    if (materialCache.has(key)) return materialCache.get(key);
    const material = new THREE.MeshPhysicalMaterial(Object.assign({
      envMap: envTexture,
      envMapIntensity: 1.25,
    }, options));
    materialCache.set(key, material);
    return material;
  }

  function materialShell() {
    return standardMaterial('shell', {
      color: 0x1b2024,
      metalness: 0.76,
      roughness: 0.33,
      bumpMap: getShellMicroTexture(),
      bumpScale: 0.012,
    });
  }

  function materialShellDark() {
    return standardMaterial('shellDark', {
      color: 0x0a0d10,
      metalness: 0.55,
      roughness: 0.47,
    });
  }

  function materialRubber() {
    return standardMaterial('rubber', {
      color: 0x070a0c,
      metalness: 0.04,
      roughness: 0.88,
      envMapIntensity: 0.35,
    });
  }

  function materialMetal() {
    return standardMaterial('metal', {
      color: 0x8a989c,
      metalness: 1.0,
      roughness: 0.24,
    });
  }

  function materialDarkMetal() {
    return standardMaterial('darkMetal', {
      color: 0x22292c,
      metalness: 0.95,
      roughness: 0.28,
    });
  }

  function materialTealMetal() {
    return standardMaterial('tealMetal', {
      color: 0x1a4d50,
      metalness: 0.88,
      roughness: 0.26,
      emissive: 0x0a3e40,
      emissiveIntensity: 0.35,
    });
  }

  function materialAccent() {
    return standardMaterial('accent', {
      color: 0x79f7e6,
      metalness: 0.5,
      roughness: 0.2,
      emissive: 0x36e4d5,
      emissiveIntensity: 1.15,
    });
  }

  function materialOrange() {
    return standardMaterial('orange', {
      color: 0xff7449,
      metalness: 0.45,
      roughness: 0.32,
      emissive: 0xb42b09,
      emissiveIntensity: 0.62,
    });
  }

  function materialButton() {
    return standardMaterial('button', {
      color: 0x101417,
      metalness: 0.6,
      roughness: 0.37,
    });
  }

  function materialGold() {
    return standardMaterial('gold', {
      color: 0xc79b4e,
      metalness: 1.0,
      roughness: 0.3,
    });
  }

  function materialBattery() {
    return standardMaterial('battery', {
      color: 0x161b1d,
      metalness: 0.55,
      roughness: 0.46,
    });
  }

  function materialBoard() {
    return standardMaterial('board', {
      color: 0x0b211d,
      metalness: 0.42,
      roughness: 0.54,
    });
  }

  function materialLensCoating() {
    if (materialCache.has('lensCoating')) return materialCache.get('lensCoating');
    const draw = (ctx, w, h) => {
      ctx.fillStyle = '#02090c';
      ctx.fillRect(0, 0, w, h);
      const base = ctx.createRadialGradient(w * 0.45, h * 0.42, 2, w * 0.5, h * 0.5, w * 0.5);
      base.addColorStop(0, '#0b3f4a');
      base.addColorStop(0.24, '#061b25');
      base.addColorStop(0.58, '#02090e');
      base.addColorStop(0.82, '#061820');
      base.addColorStop(1, '#010406');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'screen';
      const glint = ctx.createLinearGradient(w * 0.18, h * 0.18, w * 0.8, h * 0.86);
      glint.addColorStop(0, 'rgba(170,255,252,0)');
      glint.addColorStop(0.34, 'rgba(120,245,240,0.12)');
      glint.addColorStop(0.5, 'rgba(200,255,255,0.3)');
      glint.addColorStop(0.62, 'rgba(75,235,230,0.1)');
      glint.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glint;
      ctx.beginPath();
      ctx.ellipse(w * 0.44, h * 0.42, w * 0.33, h * 0.17, -0.65, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = 'rgba(88,235,230,0.17)';
      ctx.lineWidth = w * 0.006;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, w * (0.12 + i * 0.07), 0, TAU);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(1,4,6,0.7)';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, w * 0.09, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,255,250,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, w * 0.09, 0, TAU);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    };
    const { texture } = createCanvasTexture(640, 640, draw);
    const material = new THREE.MeshPhysicalMaterial({
      map: texture,
      envMap: envTexture,
      color: 0xffffff,
      metalness: 0.25,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.9,
    });
    materialCache.set('lensCoating', material);
    return material;
  }

  function materialLensGlass() {
    return physicalMaterial('lensGlass', {
      color: 0x87ccc8,
      metalness: 0.05,
      roughness: 0.02,
      transparent: true,
      opacity: 0.17,
      clearcoat: 1,
      clearcoatRoughness: 0.01,
      envMapIntensity: 2.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  function materialScreenGlass() {
    return physicalMaterial('screenGlass', {
      color: 0x9adad8,
      metalness: 0.05,
      roughness: 0.02,
      transparent: true,
      opacity: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.7,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  function materialBlackGloss() {
    return standardMaterial('blackGloss', {
      color: 0x050708,
      metalness: 0.62,
      roughness: 0.16,
      envMapIntensity: 1.3,
    });
  }

  /* ------------------------------------------------------------------------
     Model builders
     ------------------------------------------------------------------------ */

  function lensKnurl(group, centerX, centerY) {
    const count = 42;
    const geometry = new THREE.BoxGeometry(0.16, 0.095, 0.33);
    const material = materialDarkMetal();
    const instances = new THREE.InstancedMesh(geometry, material, count);
    instances.castShadow = true;
    instances.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * TAU;
      dummy.position.set(
        centerX + Math.cos(angle) * 1.035,
        centerY + Math.sin(angle) * 1.035,
        1.49
      );
      dummy.rotation.set(0, 0, angle);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instances.setMatrixAt(i, dummy.matrix);
    }
    instances.instanceMatrix.needsUpdate = true;
    group.add(instances);
  }

  function buildChassis() {
    const group = new THREE.Group();
    const shellMat = materialShell();
    const darkMat = materialShellDark();
    const rubberMat = materialRubber();
    const metalMat = materialMetal();

    // Core body: a rounded rectangular extrusion with soft bevelled edges.
    const body = addMesh(
      group,
      roundedPlateGeometry(7.05, 4.42, 0.6, 2.3, 0.15),
      shellMat,
      [0, 0, 0],
      [0, 0, 0]
    );
    body.name = 'A4_CHASSIS_CORE';

    // Front / rear cover planes, slightly inset to create a strong edge line.
    addMesh(group, roundedPlateGeometry(6.9, 4.27, 0.54, 0.07, 0.018), darkMat, [0, 0, 1.29]);
    addMesh(group, roundedPlateGeometry(6.9, 4.27, 0.54, 0.07, 0.018), darkMat, [0, 0, -1.29]);

    // Side bumpers / grip plates.
    [-1, 1].forEach((dir) => {
      const side = addMesh(
        group,
        roundedPlateGeometry(2.42, 3.92, 0.3, 0.08, 0.03),
        rubberMat,
        [dir * 3.51, 0, 0],
        [0, dir * Math.PI / 2, 0]
      );
      side.name = dir > 0 ? 'A4_RIGHT_GRIP' : 'A4_LEFT_GRIP';
    });

    // Thin top and bottom rails.
    addMesh(group, roundedPlateGeometry(6.4, 0.16, 0.06, 0.35, 0.02), rimMaterialSafe(), [0, 2.22, 0], [Math.PI / 2, 0, 0]);
    addMesh(group, roundedPlateGeometry(6.4, 0.16, 0.06, 0.35, 0.02), rimMaterialSafe(), [0, -2.22, 0], [Math.PI / 2, 0, 0]);

    // Front lens recess and screen recess.
    const recess = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.12, 0.08, 64),
      darkMat
    );
    recess.rotation.x = Math.PI / 2;
    recess.position.set(1.36, 0.12, 1.34);
    recess.receiveShadow = true;
    group.add(recess);

    const screenRecess = addMesh(
      group,
      roundedPlateGeometry(2.18, 2.18, 0.32, 0.04, 0.012),
      darkMat,
      [-1.96, 0.2, 1.34]
    );
    screenRecess.name = 'A4_FRONT_SCREEN_WELL';

    // Rear display recess.
    addMesh(
      group,
      roundedPlateGeometry(5.8, 3.32, 0.32, 0.035, 0.012),
      darkMat,
      [0.05, 0.12, -1.33],
      [0, Math.PI, 0]
    );

    // Top control recess.
    addMesh(
      group,
      roundedPlateGeometry(2.48, 1.9, 0.28, 0.03, 0.01),
      darkMat,
      [1.8, 2.2, -0.08],
      [-Math.PI / 2, 0, 0]
    );

    // Micro chamfers on the body corners.
    const chamferMat = materialDarkMetal();
    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sy) => {
        addMesh(
          group,
          new THREE.BoxGeometry(0.32, 0.32, 0.028),
          chamferMat,
          [sx * 2.88, sy * 1.77, 1.345],
          [0, 0, Math.PI / 4],
          { castShadow: false }
        );
      });
    });

    // Right side: USB-C door + power button.
    addMesh(
      group,
      roundedPlateGeometry(1.95, 1.24, 0.22, 0.06, 0.018),
      darkMat,
      [3.54, -0.58, 0.45],
      [0, Math.PI / 2, 0]
    );
    addMesh(
      group,
      roundedPlateGeometry(0.7, 0.09, 0.03, 0.02, 0.005),
      metalMat,
      [3.59, -0.58, 0.45],
      [0, Math.PI / 2, 0],
      { castShadow: false }
    );

    const powerButton = new THREE.Group();
    const powerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 32), materialOrange());
    powerRing.rotation.z = Math.PI / 2;
    powerRing.position.set(3.57, 1.18, -0.63);
    powerRing.castShadow = true;
    group.add(powerRing);
    const powerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.065, 32), materialButton());
    powerCap.rotation.z = Math.PI / 2;
    powerCap.position.set(3.6, 1.18, -0.63);
    powerCap.castShadow = true;
    group.add(powerCap);

    // Left side battery door + latch.
    addMesh(
      group,
      roundedPlateGeometry(2.18, 2.3, 0.22, 0.065, 0.02),
      darkMat,
      [-3.54, -0.4, 0.28],
      [0, -Math.PI / 2, 0]
    );
    addMesh(
      group,
      roundedPlateGeometry(0.16, 0.5, 0.05, 0.04, 0.01),
      metalMat,
      [-3.61, -0.88, 1.15],
      [0, -Math.PI / 2, 0]
    );

    // Fine seam lines around the front cover.
    const seamMat = standardMaterial('seam', {
      color: 0x020405,
      metalness: 0.2,
      roughness: 0.7,
    });
    addMesh(group, new THREE.BoxGeometry(5.9, 0.012, 0.01), seamMat, [0, 1.38, 1.343], [0, 0, 0], { castShadow: false });
    addMesh(group, new THREE.BoxGeometry(5.9, 0.012, 0.01), seamMat, [0, -1.42, 1.343], [0, 0, 0], { castShadow: false });

    // Screws.
    const screwPositions = [
      [-3.03, -1.71, 1.346],
      [2.93, -1.73, 1.346],
      [-3.03, 1.69, 1.346],
    ];
    screwPositions.forEach((position) => {
      const screw = makeScrew();
      screw.position.set(position[0], position[1], position[2]);
      group.add(screw);
    });

    // Front brand / status.
    const brand = makeTextTexture('DJI', { width: 256, height: 96, fontSize: 58, color: '#f2ffff', weight: 700, spacing: 5 });
    const brandMat = new THREE.MeshBasicMaterial({ map: brand.texture, transparent: true, depthWrite: false, toneMapped: false });
    addMesh(group, new THREE.PlaneGeometry(0.52, 0.19), brandMat, [2.55, -1.74, 1.353], [0, 0, 0], { castShadow: false, receiveShadow: false, noPick: false });

    const modelText = makeTextTexture('ACTION 4', { width: 512, height: 80, fontSize: 38, color: '#9cb8bd', weight: 500, spacing: 7 });
    const modelMat = new THREE.MeshBasicMaterial({ map: modelText.texture, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.78 });
    addMesh(group, new THREE.PlaneGeometry(1.0, 0.156), modelMat, [-1.98, -1.78, 1.352], [0, 0, 0], { castShadow: false, receiveShadow: false });

    const recLed = new THREE.Mesh(
      new THREE.CircleGeometry(0.045, 20),
      new THREE.MeshBasicMaterial({ color: 0xff6a45, toneMapped: false })
    );
    recLed.position.set(-0.55, 1.51, 1.352);
    group.add(recLed);

    // USB-C tiny marking.
    const usbText = makeTextTexture('USB-C', { width: 256, height: 80, fontSize: 36, color: '#7f9da4', weight: 500, spacing: 4 });
    const usbMat = new THREE.MeshBasicMaterial({ map: usbText.texture, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.65 });
    addMesh(group, new THREE.PlaneGeometry(0.42, 0.13), usbMat, [3.582, -1.0, 0.45], [0, Math.PI / 2, 0], { castShadow: false, receiveShadow: false });

    // Internal structural rib visible when modules separate.
    addMesh(
      group,
      roundedPlateGeometry(4.6, 2.6, 0.22, 0.06, 0.01),
      darkMat,
      [0, 0, 0.05],
      [0, 0, 0],
      { castShadow: false }
    );

    group.name = 'part-chassis';
    return group;
  }

  function rimMaterialSafe() {
    return standardMaterial('rail', {
      color: 0x2b3438,
      metalness: 0.9,
      roughness: 0.3,
    });
  }

  function buildLensCover() {
    const group = new THREE.Group();
    const cx = 1.36;
    const cy = 0.12;

    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.09, 1.09, 0.3, 80), materialDarkMetal());
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cx, cy, 1.48);
    ring.castShadow = true;
    ring.receiveShadow = true;
    group.add(ring);

    // Outer knurled grip texture.
    lensKnurl(group, cx, cy);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.027, 12, 80), materialTealMetal());
    trim.position.set(cx, cy, 1.65);
    group.add(trim);

    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.93, 80), materialLensCoating());
    glass.position.set(cx, cy, 1.665);
    glass.castShadow = false;
    group.add(glass);

    const glassCap = new THREE.Mesh(new THREE.CircleGeometry(0.92, 80), materialLensGlass());
    glassCap.position.set(cx, cy, 1.677);
    glassCap.renderOrder = 3;
    group.add(glassCap);

    const innerTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.011, 8, 80),
      materialAccent()
    );
    innerTrim.position.set(cx, cy, 1.68);
    group.add(innerTrim);

    // A small optical highlight arc for the exploded view.
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.83, 0.008, 6, 64, Math.PI * 0.55),
      new THREE.MeshBasicMaterial({
        color: 0xd8fff9,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    arc.position.set(cx, cy, 1.688);
    arc.rotation.z = 0.7;
    group.add(arc);

    group.name = 'part-lensCover';
    return group;
  }

  function buildOptics() {
    const group = new THREE.Group();
    const cx = 1.36;
    const cy = 0.12;

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.97, 0.72, 64, 1, true),
      materialDarkMetal()
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(cx, cy, 1.18);
    barrel.castShadow = true;
    group.add(barrel);

    const frontRing = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.024, 10, 64), materialMetal());
    frontRing.position.set(cx, cy, 1.54);
    group.add(frontRing);

    const elements = [
      { radius: 0.74, z: 1.5, color: 0x0a2b33, opacity: 0.78 },
      { radius: 0.6, z: 1.41, color: 0x0b3740, opacity: 0.7 },
      { radius: 0.46, z: 1.33, color: 0x154851, opacity: 0.65 },
    ];
    elements.forEach((element, index) => {
      const material = physicalMaterial(`optic${index}`, {
        color: element.color,
        metalness: 0.2,
        roughness: 0.04,
        transparent: true,
        opacity: element.opacity,
        clearcoat: 1,
        clearcoatRoughness: 0.015,
        envMapIntensity: 2.4,
        depthWrite: false,
      });
      const lens = new THREE.Mesh(new THREE.CircleGeometry(element.radius, 64), material);
      lens.position.set(cx, cy, element.z);
      group.add(lens);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(element.radius + 0.012, 0.008, 6, 64),
        materialDarkMetal()
      );
      ring.position.set(cx, cy, element.z + 0.002);
      group.add(ring);
    });

    // Sensor board and 1/1.3" CMOS.
    addMesh(
      group,
      roundedPlateGeometry(1.66, 1.58, 0.08, 0.075, 0.012),
      materialBoard(),
      [cx, cy, 0.72]
    );
    addMesh(
      group,
      roundedPlateGeometry(0.78, 0.7, 0.025, 0.045, 0.008),
      materialDarkMetal(),
      [cx, cy, 0.79]
    );
    const sensor = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.56),
      new THREE.MeshStandardMaterial({
        color: 0x071b22,
        metalness: 0.6,
        roughness: 0.03,
        envMap: envTexture,
        emissive: 0x0a5c62,
        emissiveIntensity: 0.45,
      })
    );
    sensor.position.set(cx, cy, 0.822);
    group.add(sensor);
    const sensorTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.008, 6, 48),
      materialAccent()
    );
    sensorTrim.position.set(cx, cy, 0.827);
    group.add(sensorTrim);

    // Flex cable.
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx + 0.7, cy - 0.6, 0.71),
      new THREE.Vector3(1.7, -1.1, 0.62),
      new THREE.Vector3(1.1, -1.65, 0.44),
      new THREE.Vector3(0.5, -1.85, 0.32),
    ]);
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.035, 4, false),
      standardMaterial('flexCable', {
        color: 0xae7745,
        metalness: 0.35,
        roughness: 0.55,
      })
    );
    cable.castShadow = true;
    group.add(cable);

    // Tiny optical screws.
    for (let i = 0; i < 3; i += 1) {
      const a = (i / 3) * TAU + 0.4;
      const screw = makeScrew(0.045, 0.018);
      screw.position.set(cx + Math.cos(a) * 0.67, cy + Math.sin(a) * 0.67, 1.552);
      group.add(screw);
    }

    group.name = 'part-optics';
    return group;
  }

  function buildFrontScreen() {
    const group = new THREE.Group();
    const cx = -1.96;
    const cy = 0.2;

    addMesh(group, roundedPlateGeometry(2.25, 2.25, 0.34, 0.075, 0.02), materialBlackGloss(), [cx, cy, 1.33]);
    addMesh(group, roundedPlateGeometry(2.08, 2.08, 0.3, 0.05, 0.012), materialShellDark(), [cx, cy, 1.375]);

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenCanvases.front.texture,
      toneMapped: false,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), screenMat);
    screen.position.set(cx, cy, 1.409);
    screen.userData.ignoreGlow = true;
    group.add(screen);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.97, 1.97), materialScreenGlass());
    glass.position.set(cx, cy, 1.424);
    glass.renderOrder = 2;
    glass.userData.ignoreGlow = true;
    group.add(glass);

    // Bezel highlight lines.
    const bezelLineMat = new THREE.MeshBasicMaterial({
      color: 0x3c6c72,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      toneMapped: false,
    });
    addMesh(group, new THREE.BoxGeometry(1.6, 0.008, 0.005), bezelLineMat, [cx, cy + 1.03, 1.43], [0, 0, 0], { castShadow: false, receiveShadow: false });
    addMesh(group, new THREE.BoxGeometry(1.3, 0.006, 0.005), bezelLineMat, [cx, cy - 1.03, 1.43], [0, 0, 0], { castShadow: false, receiveShadow: false });

    group.name = 'part-frontScreen';
    return group;
  }

  function buildRearScreen() {
    const group = new THREE.Group();
    const cx = 0.05;
    const cy = 0.12;

    addMesh(
      group,
      roundedPlateGeometry(5.92, 3.45, 0.35, 0.08, 0.02),
      materialBlackGloss(),
      [cx, cy, -1.32],
      [0, Math.PI, 0]
    );
    addMesh(
      group,
      roundedPlateGeometry(5.72, 3.22, 0.31, 0.04, 0.012),
      materialShellDark(),
      [cx, cy, -1.36],
      [0, Math.PI, 0]
    );

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenCanvases.rear.texture,
      toneMapped: false,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.0), screenMat);
    screen.position.set(cx, cy, -1.389);
    screen.rotation.y = Math.PI;
    screen.userData.ignoreGlow = true;
    group.add(screen);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.12), materialScreenGlass());
    glass.position.set(cx, cy, -1.398);
    glass.rotation.y = Math.PI;
    glass.renderOrder = 2;
    glass.userData.ignoreGlow = true;
    group.add(glass);

    const logo = makeTextTexture('DJI', { width: 256, height: 80, fontSize: 44, color: '#bacfd2', weight: 700, spacing: 4 });
    const logoMat = new THREE.MeshBasicMaterial({ map: logo.texture, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
    const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.13), logoMat);
    logoMesh.position.set(cx, cy - 1.57, -1.405);
    logoMesh.rotation.y = Math.PI;
    logoMesh.userData.ignoreGlow = true;
    group.add(logoMesh);

    const model = makeTextTexture('OSMO ACTION 4', { width: 512, height: 80, fontSize: 34, color: '#6f8f95', weight: 500, spacing: 5 });
    const modelMat = new THREE.MeshBasicMaterial({ map: model.texture, transparent: true, opacity: 0.65, depthWrite: false, toneMapped: false });
    const modelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.18), modelMat);
    modelMesh.position.set(cx, cy + 1.57, -1.405);
    modelMesh.rotation.y = Math.PI;
    modelMesh.userData.ignoreGlow = true;
    group.add(modelMesh);

    const screws = [
      [-2.78, 1.48],
      [2.87, 1.48],
      [-2.78, -1.48],
      [2.87, -1.48],
    ];
    screws.forEach(([x, y]) => {
      const screw = makeScrew(0.05, 0.02);
      screw.position.set(x, y, -1.412);
      screw.rotation.y = Math.PI;
      group.add(screw);
    });

    group.name = 'part-rearScreen';
    return group;
  }

  function buildBattery() {
    const group = new THREE.Group();
    const cx = -0.25;
    const cy = -1.08;

    addMesh(
      group,
      roundedPlateGeometry(4.18, 1.72, 0.25, 0.56, 0.026),
      materialBattery(),
      [cx, cy, 0.35]
    );

    // Orange status rail.
    addMesh(
      group,
      new THREE.BoxGeometry(3.6, 0.09, 0.02),
      materialOrange(),
      [cx, cy - 0.7, 0.662],
      [0, 0, 0],
      { castShadow: false }
    );

    // Printed battery label.
    const label = createCanvasTexture(1024, 420, (ctx, w, h) => {
      ctx.fillStyle = '#111719';
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0.035)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0)');
      grad.addColorStop(1, 'rgba(255,255,255,0.025)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ff7d4e';
      ctx.fillRect(0, 0, w * 0.07, h);
      ctx.fillStyle = '#ecfbff';
      ctx.textAlign = 'left';
      ctx.font = '700 72px "Segoe UI", sans-serif';
      drawSpacedText(ctx, 'DJI', w * 0.23, h * 0.3, 10);
      ctx.fillStyle = '#9fb7bc';
      ctx.font = '500 36px "Segoe UI", sans-serif';
      ctx.fillText('OSMO ACTION 4', w * 0.23, h * 0.44);
      ctx.fillStyle = '#f4ffff';
      ctx.font = '600 76px "Cascadia Code", monospace';
      ctx.fillText('1770 mAh', w * 0.23, h * 0.68);
      ctx.fillStyle = '#7af5e2';
      ctx.font = '400 32px "Cascadia Code", monospace';
      ctx.fillText('6.8 Wh  /  LiPo 1S  /  3.85 V', w * 0.23, h * 0.81);
      ctx.fillStyle = '#ff8f63';
      ctx.font = '500 28px "Cascadia Code", monospace';
      ctx.fillText('EXTREME BATTERY', w * 0.72, h * 0.3);
      ctx.strokeStyle = 'rgba(160,220,225,0.22)';
      ctx.lineWidth = 3;
      ctx.strokeRect(w * 0.68, h * 0.18, w * 0.24, h * 0.25);
      ctx.fillStyle = 'rgba(160,220,225,0.22)';
      for (let i = 0; i < 18; i += 1) {
        ctx.fillRect(w * 0.7 + i * w * 0.012, h * 0.36, w * 0.006, h * 0.045);
      }
    });
    const labelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.7, 1.35),
      new THREE.MeshBasicMaterial({ map: label.texture, toneMapped: false })
    );
    labelMesh.position.set(cx, cy, 0.666);
    group.add(labelMesh);

    // Contacts.
    const contactMat = materialGold();
    for (let i = 0; i < 4; i += 1) {
      addMesh(
        group,
        new THREE.BoxGeometry(0.16, 0.36, 0.05),
        contactMat,
        [cx + 1.42 + i * 0.18, cy + 0.2, 0.668],
        [0, 0, 0],
        { castShadow: false }
      );
    }

    // Small side LEDs.
    for (let i = 0; i < 3; i += 1) {
      const led = new THREE.Mesh(
        new THREE.CircleGeometry(0.035, 12),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0x7cf7e5 : 0x33484b, toneMapped: false })
      );
      led.position.set(cx + 1.65, cy - 0.12 - i * 0.12, 0.669);
      group.add(led);
    }

    group.name = 'part-battery';
    return group;
  }

  function buildMainboard() {
    const group = new THREE.Group();
    const cx = 0.28;
    const cy = 0.12;

    addMesh(
      group,
      roundedPlateGeometry(4.55, 3.08, 0.11, 0.075, 0.012),
      materialBoard(),
      [cx, cy, 0.32]
    );

    // Procedural PCB traces / silkscreen.
    const boardTex = createCanvasTexture(1024, 700, (ctx, w, h) => {
      ctx.fillStyle = '#08241e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(105,226,198,0.24)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 28; i += 1) {
        const y = (i / 28) * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x < w; x += 44) {
          ctx.lineTo(x, y + Math.sin(i * 2 + x * 0.03) * 12);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(218,186,113,0.3)';
      for (let i = 0; i < 18; i += 1) {
        const x = (i / 18) * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 16, h);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(218,240,240,0.52)';
      ctx.font = '500 18px "Cascadia Code", monospace';
      ctx.fillText('A4-MB-01 / REV.C', w * 0.05, h * 0.08);
      ctx.fillText('ISP CORE', w * 0.6, h * 0.86);
      ctx.fillText('WIFI/BT', w * 0.12, h * 0.9);
      ctx.fillStyle = 'rgba(220,190,100,0.5)';
      for (let i = 0; i < 90; i += 1) {
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 2, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(230,250,250,0.24)';
      ctx.strokeRect(w * 0.06, h * 0.1, w * 0.88, h * 0.8);
    });
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.35, 2.92),
      new THREE.MeshStandardMaterial({
        map: boardTex.texture,
        metalness: 0.35,
        roughness: 0.62,
        envMap: envTexture,
      })
    );
    boardFace.position.set(cx, cy, 0.362);
    group.add(boardFace);

    // Chips, shields and connectors.
    const chipMat = standardMaterial('chip', {
      color: 0x151b1c,
      metalness: 0.72,
      roughness: 0.35,
    });
    const chipLight = standardMaterial('chipLight', {
      color: 0x233034,
      metalness: 0.8,
      roughness: 0.28,
    });

    const addChip = (x, y, w, h, material, label) => {
      addMesh(group, roundedPlateGeometry(w, h, 0.035, 0.11, 0.01), material, [cx + x, cy + y, 0.44]);
      if (label) {
        const texture = makeTextTexture(label, {
          width: 320,
          height: 96,
          fontSize: 38,
          color: '#9bb4b8',
          weight: 500,
          spacing: 2,
        });
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(Math.min(w * 0.72, 0.66), Math.min(h * 0.33, 0.18)),
          new THREE.MeshBasicMaterial({ map: texture.texture, transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false })
        );
        mesh.position.set(cx + x, cy + y, 0.505);
        group.add(mesh);
      }
    };

    addChip(-1.35, 0.55, 1.14, 0.92, chipLight, 'DJI X1');
    addChip(0.35, 0.65, 0.78, 0.6, chipMat, 'IMX');
    addChip(1.42, 0.32, 0.63, 0.9, chipMat, null);
    addChip(-0.78, -0.67, 0.82, 0.48, chipMat, null);
    addChip(0.58, -0.55, 1.22, 0.62, chipLight, 'WIFI 5');

    // Shield can texture lines.
    const shield = standardMaterial('shield', {
      color: 0x7b898c,
      metalness: 1,
      roughness: 0.34,
    });
    addMesh(group, new THREE.BoxGeometry(1.14, 0.03, 0.06), shield, [cx - 1.35, cy + 0.02, 0.51], [0, 0, 0], { castShadow: false });
    addMesh(group, new THREE.BoxGeometry(1.14, 0.03, 0.06), shield, [cx - 1.35, cy + 0.35, 0.51], [0, 0, 0], { castShadow: false });

    // Connectors along board edge.
    const connectorMat = standardMaterial('connector', {
      color: 0xd1b071,
      metalness: 0.95,
      roughness: 0.38,
    });
    for (let i = 0; i < 7; i += 1) {
      addMesh(group, new THREE.BoxGeometry(0.035, 0.17, 0.08), connectorMat, [cx - 1.85 + i * 0.065, cy + 1.26, 0.38], [0, 0, 0], { castShadow: false });
    }

    // Ribbon cable to lens module.
    const ribbon = new THREE.Mesh(
      new THREE.PlaneGeometry(0.25, 1.5),
      standardMaterial('ribbon', {
        color: 0x8c5b36,
        metalness: 0.15,
        roughness: 0.74,
        side: THREE.DoubleSide,
      })
    );
    ribbon.position.set(cx + 1.33, cy + 0.88, 0.35);
    ribbon.rotation.z = -0.34;
    ribbon.castShadow = true;
    group.add(ribbon);

    // Board support posts.
    const postMat = materialDarkMetal();
    [[-1.75, -1.15], [1.75, -1.15], [-1.75, 1.15], [1.75, 1.15]].forEach(([x, y]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 14), postMat);
      post.rotation.x = Math.PI / 2;
      post.position.set(cx + x, cy + y, 0.29);
      group.add(post);
    });

    group.name = 'part-mainboard';
    return group;
  }

  function buildTopControls() {
    const group = new THREE.Group();

    // Top cap plate.
    addMesh(
      group,
      roundedPlateGeometry(2.54, 1.92, 0.32, 0.1, 0.018),
      materialShellDark(),
      [1.82, 2.24, -0.08],
      [-Math.PI / 2, 0, 0]
    );

    // Shutter button ring.
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.13, 48), materialOrange());
    ring.position.set(2.34, 2.35, -0.38);
    ring.castShadow = true;
    group.add(ring);

    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.18, 48), materialButton());
    button.position.set(2.34, 2.41, -0.38);
    button.castShadow = true;
    group.add(button);

    const buttonTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.018, 40),
      standardMaterial('buttonTop', {
        color: 0x20272a,
        metalness: 0.72,
        roughness: 0.3,
      })
    );
    buttonTop.position.set(2.34, 2.505, -0.38);
    group.add(buttonTop);

    const recDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 18),
      new THREE.MeshBasicMaterial({ color: 0xff6b49, toneMapped: false })
    );
    recDot.rotation.x = -Math.PI / 2;
    recDot.position.set(2.34, 2.516, -0.3);
    group.add(recDot);

    // Three microphone ports.
    for (let i = 0; i < 3; i += 1) {
      const x = -2.32 + i * 0.37;
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.03, 24),
        new THREE.MeshBasicMaterial({ color: 0x010304 })
      );
      hole.position.set(x, 2.253, 0.28);
      group.add(hole);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 6, 28), materialMetal());
      rim.rotation.x = Math.PI / 2;
      rim.position.set(x, 2.258, 0.28);
      group.add(rim);
    }

    // Top engraving.
    const topText = makeTextTexture('REC / 4K', {
      width: 384,
      height: 80,
      fontSize: 30,
      color: '#869fa3',
      weight: 500,
      spacing: 5,
    });
    const topTextMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.18),
      new THREE.MeshBasicMaterial({ map: topText.texture, transparent: true, opacity: 0.65, depthWrite: false, toneMapped: false })
    );
    topTextMesh.position.set(1.15, 2.317, 0.58);
    topTextMesh.rotation.x = -Math.PI / 2;
    group.add(topTextMesh);

    // Front-facing top LED.
    const led = new THREE.Mesh(
      new THREE.CircleGeometry(0.035, 16),
      new THREE.MeshBasicMaterial({ color: 0x79f7e6, toneMapped: false })
    );
    led.position.set(2.98, 2.317, 0.72);
    led.rotation.x = -Math.PI / 2;
    group.add(led);

    group.name = 'part-topControls';
    return group;
  }

  function buildMount() {
    const group = new THREE.Group();

    addMesh(
      group,
      roundedPlateGeometry(4.55, 2.62, 0.28, 0.17, 0.022),
      materialShellDark(),
      [0, -2.34, 0.22],
      [-Math.PI / 2, 0, 0]
    );
    addMesh(
      group,
      roundedPlateGeometry(4.16, 2.25, 0.23, 0.06, 0.012),
      materialDarkMetal(),
      [0, -2.44, 0.22],
      [-Math.PI / 2, 0, 0]
    );

    // Magnetic pads.
    [[-1.38, -0.62], [1.38, -0.62], [-1.38, 0.85], [1.38, 0.85]].forEach(([x, z]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.045, 32), materialMetal());
      pad.position.set(x, -2.48, z + 0.22);
      group.add(pad);
      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(0.22, 32),
        standardMaterial('magnet', {
          color: 0x1f292c,
          metalness: 0.9,
          roughness: 0.25,
        })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(x, -2.505, z + 0.22);
      group.add(inner);
    });

    // Quick-release claw rails.
    const railMat = materialDarkMetal();
    [-0.72, 0.72].forEach((x) => {
      addMesh(group, new THREE.BoxGeometry(0.36, 0.22, 1.75), railMat, [x, -2.54, 0.42], [0, 0, 0]);
      addMesh(group, new THREE.BoxGeometry(0.18, 0.08, 1.4), materialMetal(), [x, -2.66, 0.42], [0, 0, 0], { castShadow: false });
    });

    // Release latch.
    addMesh(group, new THREE.BoxGeometry(1.1, 0.12, 0.24), materialMetal(), [0, -2.55, -0.94], [0, 0, 0]);
    addMesh(group, new THREE.BoxGeometry(0.54, 0.065, 0.12), materialOrange(), [0, -2.61, -1.03], [0, 0, 0], { castShadow: false });

    // Alignment marker.
    addMesh(
      group,
      new THREE.CircleGeometry(0.08, 24),
      materialAccent(),
      [0, -2.667, 0.22],
      [-Math.PI / 2, 0, 0],
      { castShadow: false, receiveShadow: false }
    );

    group.name = 'part-mount';
    return group;
  }

  const BUILDERS = {
    chassis: buildChassis,
    lensCover: buildLensCover,
    optics: buildOptics,
    frontScreen: buildFrontScreen,
    rearScreen: buildRearScreen,
    battery: buildBattery,
    mainboard: buildMainboard,
    topControls: buildTopControls,
    mount: buildMount,
  };

  /* ------------------------------------------------------------------------
     Part registration, glow, materials
     ------------------------------------------------------------------------ */

  function isolatePartMaterials(group) {
    const cache = new Map();
    const mats = [];
    group.traverse((object) => {
      if (!object.isMesh || !object.material || object.userData.ignoreGlow) return;
      const assign = (material) => {
        if (!material || material.isSpriteMaterial) return material;
        if (!cache.has(material.uuid)) {
          const clone = material.clone();
          clone.userData = clone.userData || {};
          clone.userData.baseEmissive = material.emissive ? material.emissive.clone() : null;
          clone.userData.baseEmissiveIntensity = typeof material.emissiveIntensity === 'number' ? material.emissiveIntensity : 1;
          clone.userData.baseEnvMapIntensity = typeof material.envMapIntensity === 'number' ? material.envMapIntensity : 1;
          cache.set(material.uuid, clone);
          mats.push(clone);
        }
        return cache.get(material.uuid);
      };
      if (Array.isArray(object.material)) {
        object.material = object.material.map(assign);
      } else {
        object.material = assign(object.material);
      }
    });
    return mats;
  }

  function registerPart(data) {
    const group = assembly.getObjectByName(`part-${data.id}`);
    if (!group) {
      console.warn('[A4] missing group', data.id);
      return null;
    }
    group.userData.partId = data.id;

    const box = new THREE.Box3().setFromObject(group);
    const sphere = new THREE.Sphere();
    box.getBoundingSphere(sphere);
    const anchor = data.anchor
      ? new THREE.Vector3(data.anchor[0], data.anchor[1], data.anchor[2])
      : box.getCenter(new THREE.Vector3());

    const part = {
      data,
      group,
      basePosition: group.position.clone(),
      offset: new THREE.Vector3(data.offset[0], data.offset[1], data.offset[2]),
      anchor,
      radius: Math.max(0.35, sphere.radius),
      glow: 0,
      glowTarget: 0,
      mats: [],
      meshes: [],
      aura: null,
    };

    part.mats = isolatePartMaterials(group);

    group.traverse((object) => {
      if (!object.isMesh || object.userData.noPick) return;
      object.userData.partId = data.id;
      part.meshes.push(object);
      pickables.push(object);
    });

    // Soft ring halo for selection. It uses an additive sprite and lives in the group.
    const auraMat = new THREE.SpriteMaterial({
      map: makeRingGlowTexture(),
      color: 0x78f4e5,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const aura = new THREE.Sprite(auraMat);
    aura.position.copy(anchor);
    aura.scale.setScalar(clamp(part.radius * 2.7, 2.2, 9.0));
    aura.renderOrder = 20;
    aura.userData.ignoreGlow = true;
    group.add(aura);
    part.aura = aura;

    partMap.set(data.id, part);
    return part;
  }

  function buildAssembly() {
    assembly = new THREE.Group();
    assembly.name = 'A4_ASSEMBLY';
    scene.add(assembly);

    PARTS.forEach((data) => {
      const group = BUILDERS[data.id]();
      group.position.set(0, 0, 0);
      assembly.add(group);
      registerPart(data);
    });
  }

  function buildSelectionRig() {
    selectionRig = new THREE.Group();
    selectionRig.visible = false;
    selectionRig.userData.ignoreGlow = true;
    scene.add(selectionRig);

    selectionRingSpin = new THREE.Group();
    selectionRig.add(selectionRingSpin);

    const makeRing = (inner, outer, color, opacity) => {
      const geometry = new THREE.RingGeometry(inner, outer, 128);
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = 18;
      return mesh;
    };

    selectionRingSpin.add(makeRing(0.985, 0.994, 0x7cf7e6, 0.8));
    selectionRingSpin.add(makeRing(0.91, 0.914, 0x7cf7e6, 0.35));
    selectionRingSpin.add(makeRing(0.72, 0.722, 0x7cf7e6, 0.14));

    // Tick ring.
    const tickPositions = [];
    const tickCount = 56;
    for (let i = 0; i < tickCount; i += 1) {
      const a = (i / tickCount) * TAU;
      const length = i % 4 === 0 ? 0.055 : 0.026;
      tickPositions.push(
        Math.cos(a), Math.sin(a), 0,
        Math.cos(a) * (1 + length), Math.sin(a) * (1 + length), 0
      );
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
    const tickMat = new THREE.LineBasicMaterial({
      color: 0x8af8e8,
      transparent: true,
      opacity: 0.5,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const ticks = new THREE.LineSegments(tickGeo, tickMat);
    ticks.renderOrder = 19;
    selectionRingSpin.add(ticks);
    selectionRingSpin.userData.tickMesh = ticks;

    // A faint central glow to connect the ring to the part.
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeDotGlowTexture(),
      color: 0x7cf7e6,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }));
    glow.scale.setScalar(0.5);
    glow.renderOrder = 17;
    selectionRig.add(glow);
    selectionRig.userData.glowSprite = glow;
  }

  /* ------------------------------------------------------------------------
     Labels and anchors
     ------------------------------------------------------------------------ */

  function buildLabels() {
    if (!dom.labelLayer || !dom.leaderLayer) return;
    dom.labelLayer.innerHTML = '';
    dom.leaderLayer.innerHTML = '';
    labelEntries = [];

    PARTS.forEach((data) => {
      const part = partMap.get(data.id);
      if (!part) return;

      const label = document.createElement('div');
      label.className = `part-label side-${data.side}`;
      label.dataset.part = data.id;
      label.innerHTML = `
        <span class="lbl-index">${data.index}</span>
        <div class="lbl-copy">
          <strong>${data.cn}</strong>
          <em>${data.en}</em>
        </div>
        <span class="lbl-spec">${data.short}</span>
      `;
      dom.labelLayer.appendChild(label);

      const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      group.setAttribute('class', 'leader-group');
      group.style.opacity = '0';
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', 'leader-line');
      const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      halo.setAttribute('class', 'leader-halo');
      halo.setAttribute('r', '5');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('class', 'leader-dot');
      dot.setAttribute('r', '2');
      group.appendChild(path);
      group.appendChild(halo);
      group.appendChild(dot);
      dom.leaderLayer.appendChild(group);

      labelEntries.push({
        id: data.id,
        part,
        data,
        label,
        group,
        path,
        halo,
        dot,
        currentX: 0,
        currentY: 0,
        labelWidth: 0,
        visible: false,
      });

      label.addEventListener('pointerdown', (event) => {
        event.stopPropagation();
        selectPart(data.id);
      });
    });
  }

  function projectWorldPoint(position) {
    const projected = position.clone().project(camera);
    const behind = projected.z > 1 || projected.z < -1;
    return {
      x: (projected.x * 0.5 + 0.5) * state.width,
      y: (-projected.y * 0.5 + 0.5) * state.height,
      behind,
      z: projected.z,
    };
  }

  function updateLabels() {
    if (!camera || labelEntries.length === 0) return;

    const isMobile = state.width <= 620;
    const panelsVisible = state.width > 900;
    const leftPanelEdge = panelsVisible ? dom.partsPanel.getBoundingClientRect().right + 18 : 12;
    const rightPanelEdge = panelsVisible ? dom.inspector.getBoundingClientRect().left - 18 : state.width - 12;
    const topSafe = state.width > 900 ? 128 : 88;
    const bottomSafe = state.height - (state.width > 900 ? 136 : 100);

    const globalOpacity = state.labels ? smoothstep(0.16, 0.78, state.explode) : 0;
    const buckets = { left: [], right: [] };

    labelEntries.forEach((entry) => {
      const world = entry.part.anchor.clone();
      entry.part.group.localToWorld(world);
      const point = projectWorldPoint(world);
      entry.anchorX = point.x;
      entry.anchorY = point.y;
      entry.visible = !point.behind && globalOpacity > 0.02;

      if (isMobile) {
        entry.visible = entry.visible && state.selected === entry.id;
      }

      if (!entry.visible) {
        entry.label.classList.remove('is-visible');
        entry.group.style.opacity = '0';
        return;
      }

      if (!entry.labelWidth) {
        entry.labelWidth = entry.label.offsetWidth || 128;
      }
      const labelWidth = entry.labelWidth;

      let side = entry.data.side;
      if (point.x < leftPanelEdge + 110) side = 'right';
      else if (point.x > rightPanelEdge - 110) side = 'left';

      // Flip the label when its measured width cannot fit on the preferred side.
      const rightRoom = rightPanelEdge - (point.x + 28);
      const leftRoom = (point.x - 28) - leftPanelEdge;
      if (side === 'right' && rightRoom < labelWidth) {
        side = leftRoom >= labelWidth || leftRoom > rightRoom ? 'left' : 'right';
      } else if (side === 'left' && leftRoom < labelWidth) {
        side = rightRoom >= labelWidth || rightRoom > leftRoom ? 'right' : 'left';
      }

      const desiredY = clamp(point.y + entry.data.labelDy, topSafe + 18, bottomSafe - 14);
      buckets[side].push({
        entry,
        side,
        labelWidth,
        desiredY,
        anchorX: point.x,
        anchorY: point.y,
      });
    });

    const layout = [];
    Object.keys(buckets).forEach((side) => {
      const items = buckets[side].sort((a, b) => a.desiredY - b.desiredY);
      const gap = 54;
      let lastY = topSafe - gap;
      items.forEach((item) => {
        item.y = Math.max(item.desiredY, lastY + gap);
        lastY = item.y;
      });
      let overflow = lastY - (bottomSafe - 6);
      if (overflow > 0) {
        items.forEach((item) => {
          item.y -= overflow;
        });
        for (let i = items.length - 2; i >= 0; i -= 1) {
          if (items[i].y > items[i + 1].y - gap) {
            items[i].y = items[i + 1].y - gap;
          }
        }
      }

      items.forEach((item) => {
        const width = item.labelWidth || 128;
        if (side === 'right') {
          item.xLeft = Math.max(leftPanelEdge, Math.min(item.anchorX + 28, rightPanelEdge - width));
          item.xRight = item.xLeft + width;
        } else {
          item.xRight = Math.min(rightPanelEdge, Math.max(item.anchorX - 28, leftPanelEdge + width));
          item.xLeft = item.xRight - width;
        }
        layout.push(item);
      });
    });

    // Resolve vertical collisions across both label columns. The two columns can
    // meet in the narrow space between the side panels, so same-side spacing alone
    // is not sufficient.
    const minCenterGap = 56;
    for (let pass = 0; pass < 12; pass += 1) {
      let changed = false;
      for (let i = 0; i < layout.length; i += 1) {
        for (let j = i + 1; j < layout.length; j += 1) {
          const a = layout[i];
          const b = layout[j];
          const xOverlap = a.xLeft < b.xRight - 2 && a.xRight > b.xLeft + 2;
          if (!xOverlap || Math.abs(a.y - b.y) >= minCenterGap) continue;
          const aLower = a.y >= b.y;
          const upper = aLower ? b : a;
          const lower = aLower ? a : b;
          const downTarget = upper.y + minCenterGap;
          if (downTarget <= bottomSafe - 24) {
            if (lower.y !== downTarget) {
              lower.y = downTarget;
              changed = true;
            }
          } else {
            const upTarget = lower.y - minCenterGap;
            if (upTarget >= topSafe + 24 && upper.y !== upTarget) {
              upper.y = upTarget;
              changed = true;
            }
          }
        }
      }
      if (!changed) break;
    }

    layout.forEach((item) => {
      const entry = item.entry;
      const side = item.side;
      const labelLeft = item.xLeft;
      const labelTop = item.y;

      entry.currentX = labelLeft;
      entry.currentY = labelTop;
      entry.label.classList.toggle('side-left', side === 'left');
      entry.label.classList.toggle('side-right', side === 'right');
      entry.label.style.transform = side === 'left'
        ? 'translate(-100%, -50%)'
        : 'translate(0, -50%)';
      entry.label.style.left = `${labelLeft}px`;
      entry.label.style.top = `${labelTop}px`;
      entry.label.classList.add('is-visible');
      entry.label.classList.toggle('is-active', state.selected === entry.id);

      const elbowX = item.anchorX + (side === 'right' ? 14 : -14);
      const endX = side === 'right' ? item.xLeft : item.xRight;
      const endY = item.y;
      entry.path.setAttribute(
        'd',
        `M ${item.anchorX.toFixed(2)} ${item.anchorY.toFixed(2)} L ${elbowX.toFixed(2)} ${item.anchorY.toFixed(2)} L ${endX.toFixed(2)} ${endY.toFixed(2)}`
      );
      entry.halo.setAttribute('cx', item.anchorX.toFixed(2));
      entry.halo.setAttribute('cy', item.anchorY.toFixed(2));
      entry.dot.setAttribute('cx', item.anchorX.toFixed(2));
      entry.dot.setAttribute('cy', item.anchorY.toFixed(2));
      entry.group.style.opacity = String(globalOpacity * (state.selected && state.selected !== entry.id ? 0.72 : 1));
      entry.path.style.stroke = state.selected === entry.id ? 'rgba(255, 138, 80, 0.72)' : '';
      entry.halo.style.stroke = state.selected === entry.id ? 'rgba(255, 138, 80, 0.5)' : '';
      entry.dot.style.fill = state.selected === entry.id ? 'var(--orange)' : '';
    });
  }

  /* ------------------------------------------------------------------------
     UI
     ------------------------------------------------------------------------ */

  function iconMarkup(name) {
    return ICONS[name] || ICONS.overview;
  }

  function buildPartList() {
    dom.partList.innerHTML = PARTS.map((part) => `
      <button class="part-row" type="button" data-part="${part.id}" aria-label="查看 ${part.cn}">
        <span class="part-index">${part.index}</span>
        <span class="part-meta">
          <strong>${part.cn}</strong>
          <em>${part.en}</em>
        </span>
        <span class="part-arrow" aria-hidden="true">↗</span>
      </button>
    `).join('');

    dom.partList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-part]');
      if (!button) return;
      const id = button.dataset.part;
      if (state.selected === id) {
        selectPart(id);
      } else {
        selectPart(id);
      }
    });
  }

  function renderOverview() {
    dom.inspectCn.textContent = OVERVIEW.cn;
    dom.inspectEn.textContent = OVERVIEW.en;
    dom.inspectNo.textContent = 'A4';
    dom.inspectDesc.textContent = OVERVIEW.description;
    dom.blueprintIcon.innerHTML = iconMarkup('overview');
    dom.blueprintGhost.textContent = 'A4';
    dom.blueprintCaption.textContent = 'FIG. A4 — SYSTEM OVERVIEW';
    dom.specList.innerHTML = OVERVIEW.specs.map(([label, value]) => `
      <div class="spec-row"><dt>${label}</dt><dd>${value}</dd></div>
    `).join('');
    dom.metricAValue.textContent = String(OVERVIEW.integration);
    dom.metricAFill.style.width = `${OVERVIEW.integration}%`;
    dom.metricBValue.textContent = OVERVIEW.difficulty;
    dom.figureReadout.textContent = 'FIG. 00';
    dom.explodeReadout.textContent = `DEPTH ${String(Math.round(state.explode * 100)).padStart(2, '0')}`;
    dom.collapseLabel.textContent = state.targetExplode > 0.5 ? '组装还原' : '展开全部';
    $$('.part-row', dom.partList).forEach((row) => {
      row.classList.remove('is-active');
      row.removeAttribute('aria-current');
    });
  }

  function renderPart(id) {
    const part = partMap.get(id);
    if (!part) {
      renderOverview();
      return;
    }
    const data = part.data;
    dom.inspectCn.textContent = data.cn;
    dom.inspectEn.textContent = data.en;
    dom.inspectNo.textContent = data.index;
    dom.inspectDesc.textContent = data.description;
    dom.blueprintIcon.innerHTML = iconMarkup(data.icon);
    dom.blueprintGhost.textContent = data.index;
    dom.blueprintCaption.textContent = `FIG. ${data.index} — ${data.en}`;
    dom.specList.innerHTML = data.specs.map(([label, value]) => `
      <div class="spec-row"><dt>${label}</dt><dd>${value}</dd></div>
    `).join('');
    dom.metricAValue.textContent = String(data.integration);
    dom.metricAFill.style.width = '0%';
    window.requestAnimationFrame(() => {
      dom.metricAFill.style.width = `${data.integration}%`;
    });
    dom.metricBValue.textContent = data.difficulty;
    dom.figureReadout.textContent = `FIG. ${data.index}`;
    dom.collapseLabel.textContent = '组装还原';
    $$('.part-row', dom.partList).forEach((row) => {
      const active = row.dataset.part === id;
      row.classList.toggle('is-active', active);
      if (active) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    });
  }

  function syncExplodeUI() {
    const open = state.targetExplode > 0.5;
    dom.explodeToggle.setAttribute('aria-pressed', String(open));
    dom.explodeToggleLabel.textContent = open ? '组装还原' : '拆解视图';
    dom.explodeToggleSmall.textContent = open ? 'ASSEMBLE' : 'EXPLODE';
    dom.collapseLabel.textContent = open ? '组装还原' : '展开全部';
    dom.inspectExplodeBtn.querySelector('span:last-child').textContent = open ? '组装还原' : '拆解视图';
    dom.meterState.textContent = open ? 'EXPLODED' : 'ASSEMBLED';
  }

  function updateMeter(force = false) {
    const pct = Math.round(state.explode * 100);
    if (!force && pct === state.lastMeter) return;
    state.lastMeter = pct;
    dom.explodePct.textContent = `${pad2(pct)}%`;
    dom.meterFill.style.width = `${pct}%`;
    dom.explodeReadout.textContent = `DEPTH ${pad2(pct)}`;
    if (state.explode > 0.985) dom.meterState.textContent = 'EXPLODED';
    else if (state.explode < 0.015) dom.meterState.textContent = 'ASSEMBLED';
    else dom.meterState.textContent = 'TRANSITION';
  }

  function setAutoRotate(value) {
    state.autoRotate = value;
    dom.autoRotateBtn.setAttribute('aria-pressed', String(value));
  }

  function setLabels(value) {
    state.labels = value;
    dom.labelsBtn.setAttribute('aria-pressed', String(value));
    if (!value) {
      labelEntries.forEach((entry) => {
        entry.label.classList.remove('is-visible');
        entry.group.style.opacity = '0';
      });
    }
    showToast(value ? '部件标注已开启' : '部件标注已隐藏');
  }

  function setExploded(exploded, options = {}) {
    const next = exploded ? 1 : 0;
    const changed = state.targetExplode !== next;
    state.targetExplode = next;
    if (changed) {
      state.explodeTween.from = state.explode;
      state.explodeTween.to = next;
      state.explodeTween.start = performance.now();
      state.explodeTween.duration = 0.62 + Math.abs(next - state.explode) * 0.6;
      state.explodeTween.active = true;
    }
    const preset = getCameraPreset();
    if (!options.keepZoom) {
      camState.radiusTarget = exploded ? preset.exploded : preset.base;
      state.zoomedByUser = false;
    }
    if (!exploded) {
      if (state.selected) {
        selectPart(null, { keepExplode: true, silent: true });
      }
    }
    syncExplodeUI();
    updateMeter(true);
    if (changed && !options.silent) {
      showToast(exploded ? '装配体已展开 · 拖拽查看各结构层' : '模块已归位 · 恢复整机形态');
    }
    if (exploded) hideGuide();
  }

  function showToast(message) {
    if (!dom.toast || !dom.toastText) return;
    dom.toastText.textContent = message;
    dom.toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      dom.toast.classList.remove('is-visible');
    }, 2500);
  }

  function openGuide() {
    if (!dom.guideCard) return;
    dom.guideCard.classList.add('is-open');
    state.guideSeen = true;
    if (guideAutoTimer) window.clearTimeout(guideAutoTimer);
    guideAutoTimer = window.setTimeout(() => {
      hideGuide();
    }, 15000);
  }

  function hideGuide() {
    if (!dom.guideCard) return;
    dom.guideCard.classList.remove('is-open');
    if (guideAutoTimer) {
      window.clearTimeout(guideAutoTimer);
      guideAutoTimer = null;
    }
  }

  function openPartsPanel(open) {
    const isOpen = open ?? !dom.partsPanel.classList.contains('is-open');
    dom.partsPanel.classList.toggle('is-open', isOpen);
    dom.mobilePartsBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      dom.inspector.classList.remove('is-open');
      dom.mobileInspectorBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function openInspector(open) {
    const isOpen = open ?? !dom.inspector.classList.contains('is-open');
    dom.inspector.classList.toggle('is-open', isOpen);
    dom.mobileInspectorBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      dom.partsPanel.classList.remove('is-open');
      dom.mobilePartsBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function selectPart(id, options = {}) {
    if (!partMap.has(id)) id = null;
    const previous = state.selected;
    state.selected = id;

    if (id) {
      if (!options.silent) hideGuide();
      setExploded(true, { silent: true, keepZoom: false });
      renderPart(id);
      if (!options.silent) {
        const part = partMap.get(id);
        showToast(`已展开 · ${part.data.cn}`);
      }
      if (state.width <= 900 && !options.keepPanels) {
        dom.partsPanel.classList.remove('is-open');
        dom.mobilePartsBtn.setAttribute('aria-expanded', 'false');
        openInspector(true);
      }
    } else {
      renderOverview();
      if (state.width <= 900) {
        openInspector(false);
      }
      if (previous && !options.keepExplode && !options.silent) {
        showToast('已取消选择');
      }
    }

    if (previous !== id && !options.silent) {
      hideTooltip();
      hideGuide();
    }
    updateSelectionState();
    updateLabels();
  }

  function updateSelectionState() {
    labelEntries.forEach((entry) => {
      entry.label.classList.toggle('is-active', state.selected === entry.id);
    });
    if (state.selected) {
      const part = partMap.get(state.selected);
      if (part) {
        selectionRig.visible = true;
        const world = part.anchor.clone();
        part.group.localToWorld(world);
        selectionRig.position.copy(world);
        selectionRig.scale.setScalar(Math.max(0.55, part.radius * 1.17));
        part.glowTarget = 1;
        if (part.aura) {
          part.aura.material.opacity = 0.42;
        }
      }
    } else {
      selectionRig.visible = false;
      partMap.forEach((part) => {
        part.glowTarget = 0;
        if (part.aura) part.aura.material.opacity = 0;
      });
    }
    partMap.forEach((part) => {
      if (part.data.id !== state.selected) {
        part.glowTarget = 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Camera / controls
     ------------------------------------------------------------------------ */

  function getCameraPreset() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    let fov = 34;
    let base = 15.0;
    let exploded = 22.9;

    if (aspect < 0.7) {
      fov = 44;
      base = 27.5;
      exploded = 35.5;
    } else if (aspect < 1.0) {
      fov = 41;
      base = 23;
      exploded = 30;
    } else if (aspect < 1.32) {
      fov = 37;
      base = 19;
      exploded = 26;
    } else if (aspect < 1.55) {
      fov = 35;
      base = 17;
      exploded = 24.2;
    } else if (aspect > 2.1) {
      fov = 33;
      base = 14.5;
      exploded = 22;
    }

    return { fov, base, exploded };
  }

  function initCamera() {
    currentPreset = getCameraPreset();
    camera.fov = currentPreset.fov;
    camera.updateProjectionMatrix();

    const introScale = prefersReducedMotion ? 1 : 1.2;
    camState.radius = currentPreset.base * introScale;
    camState.radiusTarget = currentPreset.base;
    camState.theta = 0.52;
    camState.thetaTarget = 0.68;
    camState.phi = 1.17;
    camState.phiTarget = 1.1;
    camState.target.set(0, 0.1, 0);
    camState.targetGoal.set(0, 0.1, 0);
    camState.intro = 0;
    updateCameraTransform();
  }

  function updateCameraTransform(dt = 1 / 60) {
    const ease = 7.4;
    camState.theta = damp(camState.theta, camState.thetaTarget, ease, dt);
    camState.phi = damp(camState.phi, camState.phiTarget, ease, dt);
    camState.radius = damp(camState.radius, camState.radiusTarget, 4.6, dt);
    camState.target.lerp(camState.targetGoal, 1 - Math.exp(-6 * dt));

    const sinPhi = Math.sin(camState.phi);
    camera.position.set(
      camState.target.x + camState.radius * sinPhi * Math.sin(camState.theta),
      camState.target.y + camState.radius * Math.cos(camState.phi),
      camState.target.z + camState.radius * sinPhi * Math.cos(camState.theta)
    );
    camera.lookAt(camState.target);
  }

  function resetView() {
    currentPreset = getCameraPreset();
    camera.fov = currentPreset.fov;
    camera.updateProjectionMatrix();
    camState.thetaTarget = 0.68;
    camState.phiTarget = 1.1;
    camState.radiusTarget = state.targetExplode > 0.5 ? currentPreset.exploded : currentPreset.base;
    camState.targetGoal.set(0, 0.1, 0);
    state.zoomedByUser = false;
    setAutoRotate(false);
    showToast('视角已复位');
  }

  function zoomBy(factor) {
    const preset = getCameraPreset();
    const min = state.targetExplode > 0.5 ? preset.exploded * 0.58 : preset.base * 0.52;
    const max = state.targetExplode > 0.5 ? preset.exploded * 1.65 : preset.base * 1.9;
    camState.radiusTarget = clamp(camState.radiusTarget * factor, min, max);
    state.zoomedByUser = true;
    hideGuide();
  }

  function panCamera(dx, dy) {
    const scale = camState.radius * 0.0016;
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
    camState.targetGoal.addScaledVector(right, -dx * scale);
    camState.targetGoal.addScaledVector(up, dy * scale);
    camState.targetGoal.x = clamp(camState.targetGoal.x, -8, 8);
    camState.targetGoal.y = clamp(camState.targetGoal.y, -6, 8);
    camState.targetGoal.z = clamp(camState.targetGoal.z, -8, 8);
  }

  function updatePointerNdc(clientX, clientY) {
    pointerNdc.x = (clientX / state.width) * 2 - 1;
    pointerNdc.y = -(clientY / state.height) * 2 + 1;
  }

  function pickAt(clientX, clientY) {
    if (!raycaster || !camera) return null;
    updatePointerNdc(clientX, clientY);
    raycaster.setFromCamera(pointerNdc, camera);
    const intersections = raycaster.intersectObjects(pickables, false);
    for (let i = 0; i < intersections.length; i += 1) {
      const hit = intersections[i];
      if (hit.object.userData.partId) return hit.object.userData.partId;
    }
    return null;
  }

  function showTooltip(id, x, y) {
    const part = partMap.get(id);
    if (!part) return;
    dom.tipIndex.textContent = part.data.index;
    dom.tipName.textContent = part.data.cn;
    dom.tipEn.textContent = part.data.en;
    dom.partTooltip.classList.add('is-visible');
    const tipWidth = dom.partTooltip.offsetWidth || 280;
    const tipHeight = dom.partTooltip.offsetHeight || 44;
    let left = x + 18;
    let top = y + 18;
    if (left + tipWidth > state.width - 16) left = x - tipWidth - 18;
    if (top + tipHeight > state.height - 16) top = y - tipHeight - 18;
    dom.partTooltip.style.left = `${left}px`;
    dom.partTooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    if (dom.partTooltip) dom.partTooltip.classList.remove('is-visible');
  }

  function scheduleHover(clientX, clientY) {
    pointerState.hoverX = clientX;
    pointerState.hoverY = clientY;
    pointerState.hoverDirty = true;
    if (pointerState.hoverRaf) return;
    pointerState.hoverRaf = window.requestAnimationFrame(() => {
      pointerState.hoverRaf = 0;
      if (!pointerState.hoverDirty || pointerState.dragMode) return;
      pointerState.hoverDirty = false;
      const id = pickAt(pointerState.hoverX, pointerState.hoverY);
      if (id !== state.hovered) {
        state.hovered = id;
        const canvas = $('#scene');
        canvas.classList.toggle('is-hovering', Boolean(id) && !pointerState.dragMode);
        if (id) {
          showTooltip(id, pointerState.hoverX, pointerState.hoverY);
          partMap.forEach((part) => {
            if (part.data.id !== state.selected) {
              part.glowTarget = part.data.id === id ? 0.32 : 0;
            }
          });
        } else {
          hideTooltip();
          partMap.forEach((part) => {
            if (part.data.id !== state.selected) part.glowTarget = 0;
          });
        }
      } else if (id) {
        showTooltip(id, pointerState.hoverX, pointerState.hoverY);
      }
    });
  }

  function initInteraction() {
    const canvas = $('#scene');

    canvas.addEventListener('contextmenu', (event) => event.preventDefault());

    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 1 && event.button !== 2) return;
      pointerState.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, button: event.button });
      pointerState.pointerDown = true;
      pointerState.moved = false;
      pointerState.lastX = event.clientX;
      pointerState.lastY = event.clientY;
      pointerState.downX = event.clientX;
      pointerState.downY = event.clientY;
      pointerState.dragMode = event.button === 2 || event.button === 1 ? 'pan' : 'rotate';
      if (pointerState.pointers.size === 2) {
        const points = Array.from(pointerState.pointers.values());
        pointerState.pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        pointerState.pinchX = (points[0].x + points[1].x) / 2;
        pointerState.pinchY = (points[0].y + points[1].y) / 2;
        pointerState.dragMode = 'pinch';
      }
      canvas.focus({ preventScroll: true });
      canvas.classList.add('is-dragging');
      canvas.classList.remove('is-hovering');
      if (event.pointerType !== 'mouse' || event.button === 0) {
        try { canvas.setPointerCapture(event.pointerId); } catch (_) { /* noop */ }
      }
      hideTooltip();
      hideGuide();
      if (camState.intro < 1) camState.intro = 1;
      event.preventDefault();
    });

    canvas.addEventListener('pointermove', (event) => {
      if (pointerState.pointers.has(event.pointerId)) {
        pointerState.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }

      if (!pointerState.pointerDown) {
        scheduleHover(event.clientX, event.clientY);
        return;
      }

      const dx = event.clientX - pointerState.lastX;
      const dy = event.clientY - pointerState.lastY;
      pointerState.lastX = event.clientX;
      pointerState.lastY = event.clientY;

      if (Math.hypot(event.clientX - pointerState.downX, event.clientY - pointerState.downY) > 4) {
        pointerState.moved = true;
      }

      if (pointerState.pointers.size >= 2) {
        const points = Array.from(pointerState.pointers.values());
        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        const centerX = (points[0].x + points[1].x) / 2;
        const centerY = (points[0].y + points[1].y) / 2;
        if (pointerState.pinchDistance > 0) {
          zoomBy(pointerState.pinchDistance / Math.max(30, distance));
          panCamera(centerX - pointerState.pinchX, centerY - pointerState.pinchY);
        }
        pointerState.pinchDistance = distance;
        pointerState.pinchX = centerX;
        pointerState.pinchY = centerY;
        pointerState.dragMode = 'pinch';
      } else if (pointerState.dragMode === 'pan') {
        panCamera(dx, dy);
      } else if (pointerState.dragMode === 'rotate') {
        camState.thetaTarget -= dx * 0.0062;
        camState.phiTarget = clamp(camState.phiTarget - dy * 0.0058, 0.18, Math.PI - 0.14);
        if (state.autoRotate) setAutoRotate(false);
        if (state.moved) state.zoomedByUser = true;
      }
      event.preventDefault();
    });

    const endPointer = (event) => {
      const wasDragging = pointerState.dragMode;
      pointerState.pointers.delete(event.pointerId);
      if (pointerState.pointers.size === 0) {
        pointerState.pointerDown = false;
        const shouldPick = !pointerState.moved && wasDragging === 'rotate' && event.button === 0 && event.pointerType === 'mouse';
        const shouldPickTouch = !pointerState.moved && pointerState.pointers.size === 0 && event.pointerType !== 'mouse';
        pointerState.dragMode = null;
        canvas.classList.remove('is-dragging');
        if (shouldPick || shouldPickTouch) {
          const id = pickAt(event.clientX, event.clientY);
          if (id) {
            if (state.selected === id) {
              selectPart(null);
            } else {
              selectPart(id);
            }
          } else if (state.selected) {
            selectPart(null);
          } else {
            hideGuide();
          }
        }
      } else if (pointerState.pointers.size === 1) {
        const remaining = Array.from(pointerState.pointers.values())[0];
        pointerState.dragMode = 'rotate';
        pointerState.lastX = remaining.x;
        pointerState.lastY = remaining.y;
        pointerState.pinchDistance = 0;
      }
      if (canvas.hasPointerCapture && canvas.hasPointerCapture(event.pointerId)) {
        try { canvas.releasePointerCapture(event.pointerId); } catch (_) { /* noop */ }
      }
      scheduleHover(event.clientX, event.clientY);
    };

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);

    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      const factor = Math.pow(1.0015, event.deltaY);
      zoomBy(clamp(factor, 0.8, 1.25));
    }, { passive: false });

    canvas.addEventListener('mouseleave', () => {
      if (!pointerState.pointerDown) {
        hideTooltip();
        state.hovered = null;
        partMap.forEach((part) => {
          if (part.data.id !== state.selected) part.glowTarget = 0;
        });
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
      if (event.code === 'Space' && !event.repeat) {
        if (event.target && /BUTTON/.test(event.target.tagName)) return;
        event.preventDefault();
        setExploded(state.targetExplode < 0.5);
      } else if (event.key === 'r' || event.key === 'R') {
        resetView();
      } else if (event.key === 'l' || event.key === 'L') {
        setLabels(!state.labels);
      } else if (event.key === 'a' || event.key === 'A') {
        setAutoRotate(!state.autoRotate);
        showToast(state.autoRotate ? '自动旋转已开启' : '自动旋转已暂停');
      } else if (event.key === 'Escape') {
        if (dom.guideCard.classList.contains('is-open')) hideGuide();
        else if (state.width <= 900 && (dom.partsPanel.classList.contains('is-open') || dom.inspector.classList.contains('is-open'))) {
          dom.partsPanel.classList.remove('is-open');
          dom.inspector.classList.remove('is-open');
          dom.mobilePartsBtn.setAttribute('aria-expanded', 'false');
          dom.mobileInspectorBtn.setAttribute('aria-expanded', 'false');
        } else if (state.selected) {
          selectPart(null);
        }
      } else if (/^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        if (PARTS[index]) {
          selectPart(PARTS[index].id);
        }
      }
    });

    dom.partsPanel.addEventListener('pointerenter', hideTooltip);
    dom.inspector.addEventListener('pointerenter', hideTooltip);

    stopPanelScrollPropagation();
  }

  function stopPanelScrollPropagation() {
    [dom.partsPanel, dom.inspector].forEach((panel) => {
      panel.addEventListener('wheel', (event) => event.stopPropagation(), { passive: true });
    });
  }

  function initUI() {
    buildPartList();
    buildLabels();
    renderOverview();
    syncExplodeUI();
    updateMeter(true);

    dom.autoRotateBtn.setAttribute('aria-pressed', String(state.autoRotate));
    dom.labelsBtn.setAttribute('aria-pressed', String(state.labels));

    dom.explodeToggle.addEventListener('click', () => {
      setExploded(state.targetExplode < 0.5);
      setAutoRotate(false);
    });

    dom.collapseBtn.addEventListener('click', () => {
      setExploded(state.targetExplode < 0.5);
    });

    dom.inspectExplodeBtn.addEventListener('click', () => {
      setExploded(state.targetExplode < 0.5);
    });

    dom.autoRotateBtn.addEventListener('click', () => {
      setAutoRotate(!state.autoRotate);
      showToast(state.autoRotate ? '自动旋转已开启' : '自动旋转已暂停');
      hideGuide();
    });

    dom.labelsBtn.addEventListener('click', () => {
      setLabels(!state.labels);
    });

    dom.resetViewBtn.addEventListener('click', resetView);

    $('#helpBtn').addEventListener('click', () => {
      if (dom.guideCard.classList.contains('is-open')) hideGuide();
      else openGuide();
    });

    $('#closeGuideBtn').addEventListener('click', hideGuide);
    $('#startExploreBtn').addEventListener('click', () => {
      hideGuide();
      showToast('提示：点击机身部件即可拆解');
    });

    dom.mobilePartsBtn.addEventListener('click', () => openPartsPanel());
    dom.mobileInspectorBtn.addEventListener('click', () => openInspector());
    $('#closePartsBtn').addEventListener('click', () => openPartsPanel(false));
    $('#closeInspectorBtn').addEventListener('click', () => openInspector(false));

    window.addEventListener('resize', onWindowResize, { passive: true });
    onWindowResize();
  }

  function onWindowResize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    if (!renderer || !camera) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(state.width, state.height, false);
    camera.aspect = state.width / state.height;
    currentPreset = getCameraPreset();
    camera.fov = currentPreset.fov;
    camera.updateProjectionMatrix();
    if (!state.zoomedByUser) {
      camState.radiusTarget = state.targetExplode > 0.5 ? currentPreset.exploded : currentPreset.base;
    }
    if (state.width > 900) {
      dom.partsPanel.classList.remove('is-open');
      dom.inspector.classList.remove('is-open');
    }
    labelEntries.forEach((entry) => { entry.labelWidth = 0; });
  }

  /* ------------------------------------------------------------------------
     Animation
     ------------------------------------------------------------------------ */

  function updateExplosion() {
    const tween = state.explodeTween;
    if (tween.active) {
      const elapsed = (performance.now() - tween.start) / (tween.duration * 1000);
      const raw = clamp(elapsed, 0, 1);
      state.explode = lerp(tween.from, tween.to, easeInOutCubic(raw));
      if (raw >= 1) {
        state.explode = tween.to;
        tween.active = false;
      }
    }

    PARTS.forEach((data, index) => {
      const part = partMap.get(data.id);
      if (!part) return;
      const delay = index * 0.035;
      const local = clamp((state.explode - delay) / (1 - delay), 0, 1);
      const eased = easeInOutCubic(local);
      part.group.position.copy(part.basePosition).addScaledVector(part.offset, eased);
    });
    updateMeter();
  }

  function updatePartGlow(dt) {
    if (!THREE_READY) return;
    const separationGlow = !state.selected ? smoothstep(0.28, 0.96, state.explode) * 0.085 : 0;
    partMap.forEach((part) => {
      const target = state.selected === part.data.id
        ? 1
        : state.hovered === part.data.id
          ? 0.38
          : separationGlow;
      part.glow = damp(part.glow, target, 8.5, dt);
      if (part.glow < 0.002) part.glow = 0;
      const glowColor = new THREE.Color(0x65f5e2);

      part.mats.forEach((material) => {
        if (!material.emissive) return;
        const base = material.userData.baseEmissive || new THREE.Color(0x000000);
        const baseIntensity = material.userData.baseEmissiveIntensity ?? 1;
        material.emissive.copy(base).lerp(glowColor, part.glow * 0.52);
        material.emissiveIntensity = baseIntensity + part.glow * 0.85;
        if (typeof material.envMapIntensity === 'number') {
          material.envMapIntensity = (material.userData.baseEnvMapIntensity ?? 1) + part.glow * 0.18;
        }
      });

      if (part.aura) {
        const selected = state.selected === part.data.id;
        const hovered = state.hovered === part.data.id && !selected;
        const targetOpacity = selected ? 0.36 : hovered ? 0.12 : 0;
        part.aura.material.opacity = damp(part.aura.material.opacity, targetOpacity, 7, dt);
        const pulse = selected ? 1 + Math.sin(performance.now() * 0.0024) * 0.035 : 1;
        const baseScale = clamp(part.radius * 2.7, 2.2, 9.0) * pulse;
        part.aura.scale.setScalar(baseScale);
      }
    });

    if (selectionRig && selectionRig.visible && state.selected) {
      const part = partMap.get(state.selected);
      if (part) {
        const world = part.anchor.clone();
        part.group.localToWorld(world);
        selectionRig.position.copy(world);
        const time = performance.now() * 0.001;
        const pulse = 1 + Math.sin(time * 2.4) * 0.025;
        selectionRig.scale.setScalar(Math.max(0.55, part.radius * 1.17) * pulse);
        selectionRig.quaternion.copy(camera.quaternion);
        selectionRingSpin.rotation.z = time * 0.16;
        selectionRingSpin.userData.tickMesh.material.opacity = 0.32 + Math.sin(time * 3) * 0.12;
        selectionRig.userData.glowSprite.material.opacity = 0.12 + Math.sin(time * 2.2) * 0.035;
      }
    }
  }

  function updateTelemetry() {
    const now = performance.now();
    if (now - state.lastTelemetry < 120) return;
    state.lastTelemetry = now;
    const az = ((camState.theta * 180 / Math.PI) % 360 + 360) % 360;
    const el = 90 - (camState.phi * 180 / Math.PI);
    dom.azReadout.textContent = `${String(Math.round(az)).padStart(3, '0')}°`;
    dom.elReadout.textContent = `${el < 0 ? '-' : ''}${String(Math.abs(Math.round(el))).padStart(3, '0')}°`;
  }

  function animate() {
    if (!THREE_READY) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    const now = performance.now();

    if (state.autoRotate && !pointerState.pointerDown) {
      camState.thetaTarget += dt * 0.085;
    }

    updateExplosion();
    updateCameraTransform(dt);
    camera.updateMatrixWorld();
    updatePartGlow(dt);

    if (particleField) {
      particleField.rotation.y += dt * 0.006;
      particleField.rotation.x = Math.sin(now * 0.00003) * 0.03;
      particleField.material.opacity = 0.42 + Math.sin(now * 0.00055) * 0.08;
    }

    updateScreenTextures(now);
    updateLabels();
    updateTelemetry();
    renderer.render(scene, camera);
    window.requestAnimationFrame(animate);
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  async function start() {
    bootStartedAt = performance.now();
    cacheDom();
    setBoot(6, '初始化 WebGL 渲染器');
    await wait(60);

    try {
      initThree();
      setBoot(23, '生成程序化环境光照');
      await wait(50);
      addLights();
      createParticles();
      createScreenTextures();
      setBoot(40, '构建 Osmo Action 4 结构');
      await wait(40);

      buildAssembly();
      buildSelectionRig();
      initCamera();
      setBoot(69, '校准镜头与屏幕光路');
      await wait(80);

      initUI();
      initInteraction();
      setBoot(88, '连接交互与标注系统');
      await wait(90);

      // First render before revealing the interface.
      renderer.render(scene, camera);
      setBoot(96, '系统联调');
      updateLabels();
      updateMeter(true);
      hideTooltip();
      window.requestAnimationFrame(animate);
      await wait(130);
      finishBoot();

      // Debug / verification handle.
      window.__A4 = {
        scene,
        camera,
        renderer,
        parts: partMap,
        state,
        camState,
        selectPart,
        setExploded,
        resetView,
        getPartNames: () => PARTS.map((part) => part.id),
      };
      console.info('%c A4 / 3D TEARDOWN READY ', 'background:#79f7e6;color:#041014;font-weight:700');
    } catch (error) {
      bootError(error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();