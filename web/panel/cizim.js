/* Kokteyl çizimleri. Sitedeki çizgiyle aynı dil: kalın koyu kontur, düz renk, eğik tarama. Bardağın tabanı 0,0. */
const CIZIM = (() => {
  const K = '#1A1A1A', BEYAZ = '#F3F5EA';
  let no = 0;
  const BARDAK = {
    kisa: { d: 'M-98 -196H98L86 -12Q85 0 72 0H-72Q-85 0 -86 -12Z', agiz: 98, ust: -196, alt: -14, dol: .82, tik: 7 },
    uzun: { d: 'M-74 -312H74L65 -12Q64 0 53 0H-53Q-64 0 -65 -12Z', agiz: 74, ust: -312, alt: -14, dol: .86 },
    coupe: { d: 'M-116 -292Q-108 -196 0 -192Q108 -196 116 -292Z', agiz: 116, ust: -292, alt: -194, dol: .74, sap: -192 },
    martini: { d: 'M-126 -304H126L4 -172H-4Z', agiz: 126, ust: -304, alt: -174, dol: .78, sap: -172 },
    margarita: { d: 'M-126 -304Q-122 -238 -64 -228Q-58 -178 0 -174Q58 -178 64 -228Q122 -238 126 -304Z', agiz: 126, ust: -304, alt: -176, dol: .76, sap: -174 },
    flut: { d: 'M-44 -362H44L38 -196Q32 -142 0 -138Q-32 -142 -38 -196Z', agiz: 44, ust: -362, alt: -140, dol: .84, sap: -138 },
    kadeh: { d: 'M-86 -334Q-116 -226 -72 -178Q-44 -152 0 -152Q44 -152 72 -178Q116 -226 86 -334Z', agiz: 86, ust: -334, alt: -154, dol: .8, sap: -152 },
    kupa: { d: 'M-94 -204H94V-14Q94 0 80 0H-80Q-94 0 -94 -14Z', agiz: 94, ust: -204, alt: -10, dol: 0, dolu: '#D9763A', kulp: 'M94 -164Q158 -168 158 -104Q158 -44 94 -46' },
    julep: { d: 'M-90 -214H90L70 -12Q69 0 58 0H-58Q-69 0 -70 -12Z', agiz: 90, ust: -214, alt: -10, dol: 0, dolu: '#C9D3D2' },
    lale: { d: 'M-78 -372Q-60 -300 -52 -262Q-94 -190 -66 -120Q-46 -84 0 -84Q46 -84 66 -120Q94 -190 52 -262Q60 -300 78 -372Z', agiz: 78, ust: -372, alt: -88, dol: .84, sap: -84 },
    irish: { d: 'M-74 -304H74Q80 -128 36 -78H-36Q-80 -128 -74 -304Z', agiz: 74, ust: -304, alt: -82, dol: .92, sap: -78, kulp: 'M76 -262Q140 -266 134 -196Q128 -142 70 -150' }
  };
  const c = (x, y, r, f, ek = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ek}/>`;
  const g = (x, y, a, s, ic) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${ic}</g>`;
  const dilim = (kabuk, et) => c(0, 0, 58, kabuk, `stroke="${K}" stroke-width="7"`) + c(0, 0, 47, BEYAZ) + `<g fill="${et}">` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -6L-14 -40Q0 -46 14 -40Z" transform="rotate(${a})"/>`).join('') + '</g>';
  const buzKup = `<g stroke="${K}" stroke-width="5.5" stroke-linejoin="round"><path fill="#DDF3F1" fill-opacity=".86" d="M-36 -26L-24 -38H26L38 -26V28L26 40H-26L-38 28Z"/><path d="M-24 14V-22H12" fill="none" stroke="#FFF" stroke-width="7" stroke-linecap="round"/><path d="M-4 26H24V0" fill="none" stroke="#8DBFC0" stroke-width="5" stroke-linecap="round"/></g>`;
  const kirikParca = `<path fill="#DDF3F1" stroke="${K}" stroke-width="5" stroke-linejoin="round" d="M-20 -8L-4 -20L18 -12L20 8L2 20L-18 12Z"/><path d="M-9 -4L2 -10" stroke="#FFF" stroke-width="5" stroke-linecap="round"/>`;
  const kiraz = c(0, 0, 21, '#C3142F', `stroke="${K}" stroke-width="6"`) + c(-7, -7, 4.5, '#FFF') + `<path d="M4 -20Q10 -54 34 -66" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
  const frambuaz = `<circle r="25" fill="#A30F3D" stroke="${K}" stroke-width="6"/>` + [[0, 0], [14, 0], [-14, 0], [7, 12], [-7, 12], [7, -12], [-7, -12]].map(([x, y]) => c(x, y, 7.4, '#E0245E', 'stroke="#A30F3D" stroke-width="2"')).join('') + c(-9, -14, 2.6, '#FFC2D5');
  const cubuk = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`;
  const naneDal = `<g stroke="${K}" stroke-width="5.5" stroke-linejoin="round"><path d="M0 30Q-4 -40 0 -96" fill="none"/><path fill="#1F8A4C" d="M0 -30Q-54 -34 -66 -80Q-14 -86 0 -30Z"/><path fill="#1F8A4C" d="M0 -30Q50 -40 58 -88Q8 -88 0 -30Z"/><path fill="#35AD66" d="M0 -68Q-34 -104 0 -154Q34 -104 0 -68Z"/><path d="M-8 -38L-48 -70M8 -38L42 -76M0 -82V-134" stroke-width="3" fill="none"/></g>`;
  const kabuk = (r1, r2) => `<path d="M-6 44Q-46 26 -30 -4Q-14 -32 22 -18Q54 -2 34 26" fill="none" stroke="${K}" stroke-width="27" stroke-linecap="round"/><path d="M-6 44Q-46 26 -30 -4Q-14 -32 22 -18Q54 -2 34 26" fill="none" stroke="${r1}" stroke-width="15" stroke-linecap="round"/><path d="M-4 39Q-38 24 -25 -2Q-12 -26 20 -13" fill="none" stroke="${r2}" stroke-width="4.5" stroke-linecap="round"/>`;
  const biberiye = `<path d="M0 60V-128" stroke="${K}" stroke-width="7" stroke-linecap="round"/>` + [-112, -90, -68, -46, -24].map(y => `<path d="M0 ${y + 20}L-26 ${y}M0 ${y + 20}L26 ${y}" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M0 ${y + 20}L-26 ${y}M0 ${y + 20}L26 ${y}" stroke="#2F9E5B" stroke-width="6" stroke-linecap="round"/>`).join('');
  const biber = `<path d="M-14 26Q-34 -20 0 -58Q26 -84 58 -84Q50 -40 30 -8Q14 20 -14 26Z" fill="#E0301E" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M56 -84Q66 -104 84 -104" fill="none" stroke="#2F7D32" stroke-width="10" stroke-linecap="round"/><path d="M-4 0Q-4 -26 18 -48" stroke="#FFF" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>`;

  /* ağızda duran süsler: [bardağın arkasında mı, çizim] */
  function sus(ad, b, i) {
    const x = b.agiz, y = b.ust, dar = x < 60 ? .8 : 1;
    switch (ad) {
      case 'lime': return [0, g(x - 6, y - 6, 12, dar, dilim('#2F7D32', '#A6DD3A'))];
      case 'limon': return [0, g(x - 6, y - 6, 12, dar, dilim('#F2B705', '#FFE36B'))];
      case 'greyfurt': return [0, g(x - 6, y - 8, 12, dar * 1.1, dilim('#FF9A4A', '#FF6F7D'))];
      case 'salatalik': return [0, g(x - 6, y - 4, 12, dar * .86, c(0, 0, 58, '#2F7D32', `stroke="${K}" stroke-width="7"`) + c(0, 0, 46, '#DDF0BE') + [0, 60, 120, 180, 240, 300].map(a => `<ellipse cy="-20" rx="4.5" ry="9" fill="#8CBF5A" transform="rotate(${a})"/>`).join(''))];
      case 'carkifelek': return [0, g(x * .1, y - 6, 0, .82, c(0, 0, 52, '#7A2C6B', `stroke="${K}" stroke-width="8"`) + c(0, 0, 38, '#FFF3D0') + c(0, 0, 30, '#FFC02E') + [[-12, -8], [8, -14], [14, 6], [-4, 12], [-16, 8], [0, -1]].map(([a, d]) => `<ellipse cx="${a}" cy="${d}" rx="4" ry="6" fill="${K}"/>`).join(''))];
      case 'ananas': return [0, g(x - 4, y - 8, 16, dar, `<path d="M-8 -40Q-44 -78 -36 -108Q-12 -96 -2 -66Q0 -106 20 -122Q32 -92 14 -62Q34 -84 54 -80Q46 -54 18 -38Z" fill="#35AD66" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/><path d="M-52 -22Q0 -58 52 -22L10 58Q0 66 -10 58Z" fill="#FFD23F" stroke="${K}" stroke-width="7.5" stroke-linejoin="round"/><path d="M-26 -20L10 34M4 -30L22 10M26 -20L-10 34M-4 -30L-22 10" stroke="#E0A100" stroke-width="5" stroke-linecap="round"/>`)];
      case 'cilek': return [0, g(x - 6, y - 2, 14, dar, `<path d="M0 50Q-54 14 -46 -22Q-36 -46 0 -36Q36 -46 46 -22Q54 14 0 50Z" fill="#E4203B" stroke="${K}" stroke-width="7.5" stroke-linejoin="round"/>${[[-22, -10], [2, -14], [24, -8], [-12, 10], [13, 10], [0, 28]].map(([a, d]) => `<ellipse cx="${a}" cy="${d}" rx="3" ry="5" fill="#FFE36B"/>`).join('')}<path d="M0 -34L-30 -52L-10 -54L0 -72L10 -54L30 -52Z" fill="#35AD66" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`)];
      case 'tarcin': return [1, `<g transform="translate(${x * .15} ${y + 60}) rotate(16)"><path d="M-12 0V-168H12V0Z" fill="#A5602C" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M-1 -8V-160" stroke="#6E3A17" stroke-width="5"/><path d="M-12 -168Q-12 -180 0 -174Q12 -180 12 -168" fill="#C98247" stroke="${K}" stroke-width="6"/></g>`];
      case 'portakal': return [0, g(x - 6, y - 8, 12, dar * 1.08, dilim('#FF8A1F', '#FFB347'))];
      case 'nane': return [1, g(-x * .42, y + 16, -12, 1.05, naneDal)];
      case 'feslegen': return [1, g(-x * .3, y + 16, -8, 1, naneDal)];
      case 'biberiye': return [1, g(x * .3, y + 26, 14, 1.05, biberiye)];
      case 'kereviz': return [1, `<g transform="translate(${-x * .3} ${y + 60}) rotate(-7)"><path d="M-15 0V-150H15V0Z" fill="#A9D25A" stroke="${K}" stroke-width="7"/><path d="M-3 -8V-140" stroke="#6FA02F" stroke-width="5"/><path d="M-12 -148Q-52 -160 -40 -196Q-10 -210 0 -176Q14 -214 42 -196Q54 -160 14 -148Z" fill="#35AD66" stroke="${K}" stroke-width="7" stroke-linejoin="round"/></g>`];
      case 'pipet': return [1, `<g transform="translate(${x * .2} ${y + 70}) rotate(13)"><path d="M0 0V-176" stroke="${K}" stroke-width="22"/><path d="M0 -4V-172" stroke="#FFF" stroke-width="11"/><path d="M0 -12V-170" stroke="#EE4C83" stroke-width="11" stroke-dasharray="13 13"/></g>`];
      case 'portakalkabuk': return [0, g(x - 14, y + 2, 0, 1, kabuk('#FF8A1F', '#FFD0A0'))];
      case 'limonkabuk': return [0, g(x - 12, y + 2, 0, dar, kabuk('#FFD12E', '#FFF1B0'))];
      case 'kiraz': return [0, cubuk(-x - 14, y - 26, -x * .1, y + 14) + g(-x * .62, y - 9, 0, 1, kiraz)];
      case 'frambuaz': return [0, cubuk(-x - 16, y - 26, x * .05, y + 14) + g(-x * .8, y - 17, 0, .84, frambuaz) + g(-x * .8 + 40, y - 3, 0, .84, frambuaz)];
      case 'zeytin': return [0, cubuk(-x * .2, y - 58, x * .22, y + 74) + `<g transform="translate(${x * .1} ${y + 38}) rotate(20)"><ellipse rx="17" ry="22" fill="#8FA83A" stroke="${K}" stroke-width="6"/><circle cy="-10" r="5.5" fill="#E0301E"/></g>`];
      case 'biber': return [0, g(x - 4, y + 4, 0, .86, biber)];
      case 'tuz': case 'seker': {
        const r = ad === 'tuz' ? '#FFFFFF' : '#FFF7E8'; let s = '';
        for (let k = 0; k < 9; k++) s += c(-x + k * x / 9, y + (k % 2 ? 4 : -3), 8.5, r, `stroke="${K}" stroke-width="3.5"`);
        return [0, s];
      }
    }
    return [0, ''];
  }

  function bardak(t) {
    const b = BARDAK[t.bardak], id = 'k' + (++no), yuk = b.alt - b.ust, seviye = b.alt - yuk * b.dol;
    let ic = '', onde = '', arka = '';
    /* sıvı katmanları */
    let y0 = b.alt + 20;
    (t.sivi || []).forEach(([renk, k]) => { const y = b.alt - (b.alt - seviye) * k; ic += `<rect x="-140" y="${y.toFixed(1)}" width="280" height="${(y0 - y).toFixed(1)}" fill="${renk}"/>`; y0 = y; });
    const son = (t.sivi || []).length ? y0 : b.ust;
    if (t.kabarcik) [[-22, .2], [16, .32], [-6, .5], [26, .62], [-28, .7], [8, .82]].forEach(([x, k]) => { ic += c(x * (b.agiz > 60 ? 1.4 : .8), b.alt - (b.alt - son) * k, 5, 'none', 'stroke="#FFF" stroke-width="3.5"'); });
    if (t.buz === 'kup') {
      const e = b.agiz * .42, n = t.bardak === 'uzun' ? 4 : 3, h = Math.min(60, (b.alt - son) / (n - .4));
      for (let i = 0; i < n; i++) ic += g((i % 2 ? 1 : -1) * e * (t.bardak === 'uzun' ? .72 : .95) * (t.bardak === 'kadeh' && i === 0 ? .2 : 1), Math.max(son + 26, b.alt - 42 - i * h) - (t.bardak === 'kadeh' ? 6 : 0), [9, -13, 17, -8][i], t.bardak === 'uzun' ? .92 : 1.04, buzKup);
    }
    if (t.buz === 'buyuk') ic += g(4, Math.min(b.alt - 60, son + 52), -7, 1.62, buzKup);
    if (t.kopuk) { const kh = t.kopuk === 2 ? 74 : Math.max(16, yuk * .13), ky = t.kopuk === 2 ? b.ust - 8 : son - kh * .55; ic += `<rect x="-140" y="${ky}" width="280" height="${kh}" fill="${t.kopukRenk || '#FFFDF2'}"/>`; onde += t.kopuk === 2 ? `<path d="M${-b.agiz + 5} ${b.ust}V${b.ust - 26}Q0 ${b.ust - 58} ${b.agiz - 5} ${b.ust - 26}V${b.ust}Z" fill="#FFFDF2" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>` : ''; }
    if ((t.sus || []).includes('kahve')) { const ky = son - 6; onde += [[-26, 8], [2, 2], [28, 9]].map(([x, y]) => `<g transform="translate(${x} ${ky + y - 8}) rotate(24)"><ellipse rx="13" ry="8.5" fill="#2A140C" stroke="${K}" stroke-width="3"/><path d="M-10 0Q0 -5 10 0" stroke="#B98A5E" stroke-width="2.5" fill="none"/></g>`).join(''); }
    if ((t.sus || []).includes('nar')) ic += [[-30, 30], [10, 18], [34, 40], [-8, 46]].map(([x, y]) => c(x, son + y, 8, '#E8264F', `stroke="${K}" stroke-width="3.5"`)).join('');
    if (b.dolu) ic += `<rect x="-140" y="${b.ust - 5}" width="280" height="${yuk + 40}" fill="${b.dolu}"/>`;
    /* eğik tarama sağ kenarda */
    let tara = ''; for (let k = 0; k < 40; k++) tara += `M${b.agiz * .5} ${b.ust + 34 + k * 13}l${b.agiz} ${-b.agiz}`;
    ic += `<path d="${tara}" stroke="${K}" stroke-width="2.6" opacity=".26" clip-path="url(#${id}t)"/>`;
    if (t.buz === 'kirik') { const n = b.agiz > 80 ? 6 : 5; let s = ''; for (let i = 0; i < n; i++) s += g(-b.agiz + 18 + i * (2 * b.agiz - 36) / (n - 1), b.ust - 6 - (i % 2 ? 16 : 0), i * 47, .98, kirikParca); s += g(-b.agiz * .3, b.ust - 32, 30, .9, kirikParca) + g(b.agiz * .3, b.ust - 34, 75, .9, kirikParca); arka += s; if (!b.dolu) for (let i = 0; i < 14; i++) ic += g((i % 3 - 1) * b.agiz * .6 + (i % 2) * 14, b.alt - 14 - i * 19, i * 53, .95, `<g opacity=".88">${kirikParca}</g>`); }
    let susArka = '', susOn = '';
    (t.sus || []).forEach((s, i) => { const [ark, ciz] = sus(s, b, i); if (ark) susArka += ciz; else susOn += ciz; });
    const sap = b.sap ? `<path d="M0 ${b.sap}V-14" stroke="${K}" stroke-width="19"/><path d="M0 ${b.sap + 2}V-12" stroke="${BEYAZ}" stroke-width="7"/><path d="M-72 0Q-66 -14 0 -17Q66 -14 72 0Z" fill="${BEYAZ}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>` : '';
    const kulp = b.kulp ? `<path d="${b.kulp}" fill="none" stroke="${K}" stroke-width="30" stroke-linecap="round"/><path d="${b.kulp}" fill="none" stroke="${b.dolu || BEYAZ}" stroke-width="15" stroke-linecap="round"/>` : '';
    const parlak = b.agiz * .74, py = b.ust + yuk * .16;
    return `<g stroke-linejoin="round"><defs><clipPath id="${id}"><path d="${b.d}"/></clipPath><clipPath id="${id}t"><rect x="${b.agiz * .42}" y="${b.ust}" width="200" height="${yuk + 20}"/></clipPath></defs>${susArka}${kulp}${sap}${b.dolu ? arka : ''}<path d="${b.d}" fill="#FFF" fill-opacity=".34"/><g clip-path="url(#${id})">${ic}</g>${b.dolu ? '' : arka}<path d="${b.d}" fill="none" stroke="${K}" stroke-width="8"/>${b.dolu ? '' : `<path d="M${-parlak} ${py}L${-parlak + yuk * .05} ${py + yuk * .34}" stroke="#FFF" stroke-width="9" stroke-linecap="round" opacity=".9"/>`}${b.dolu ? `<path d="M${-parlak} ${py}V${py + yuk * .5}" stroke="#FFF" stroke-width="10" stroke-linecap="round" opacity=".75"/>` : ''}${onde}${susOn}</g>`;
  }

  const HARF = [[-60.5, 'C'], [-43.3, 'O'], [-26.1, 'C'], [-8.9, 'K'], [8.3, 'T'], [25.5, 'A'], [42.7, 'I'], [59.9, 'L']];
  const logoIc = r => `<path d="M102.8 195A148 148 0 1 0 379.2 195" fill="none" stroke="${r}" stroke-width="10"/><g fill="${r}" font-family="'Courier Prime',monospace" font-size="33" text-anchor="middle">${HARF.map(([a, h]) => `<text transform="rotate(${a} 241 248)" x="241" y="108">${h}</text>`).join('')}</g><path fill="${r}" fill-rule="evenodd" d="M157 188H250L318 285V188H345V333H318L251 237V298H223V273H184V306H226V333H157ZM184 214V247H223V214Z"/>`;
  const logo = r => `<svg class="logo" viewBox="76 78 330 330" aria-hidden="true">${logoIc(r)}</svg>`;
  const kilavuz = r => `<g fill="none" stroke="${r}" stroke-width="2.6"><path d="M-250 -90A266 266 0 0 1 -90 -250M90 -250A266 266 0 0 1 250 -90M250 90A266 266 0 0 1 90 250M-90 250A266 266 0 0 1 -250 90"/><path stroke-dasharray="9 9" d="M-290 0H290M0 -290V290" opacity=".55"/><path d="M-268 -190V-230M-288 -210H-248M268 -190V-230M248 -210H288M-268 230V190M-288 210H-248M268 230V190M248 210H288"/></g>`;
  /* çizim kâğıdındaki bardak: kılavuz + yer çizgisi */
  const levha = (t, r) => { const b = BARDAK[t.bardak], s = 1.28; return `<svg viewBox="-300 -310 600 620" aria-hidden="true">${kilavuz(r)}<path d="M-236 214H236M-150 232H-20M30 232H170M-90 248H70" stroke="${r}" stroke-width="4" stroke-linecap="round"/><g transform="translate(0 212) scale(${s})">${bardak(t)}</g></svg>`; };
  const tek = t => { const b = BARDAK[t.bardak]; return `<svg viewBox="-200 -480 400 500" aria-hidden="true"><g transform="scale(1.02)">${bardak(t)}</g></svg>`; };
  const shaker = (r1, r2) => { let t = ''; for (let y = -318; y < -4; y += 10) t += `M${(42 + (y + 322) * -.068).toFixed(1)} ${y}H${(100 + (y + 322) * -.073).toFixed(1)}`; return `<g stroke-linejoin="round" stroke="${K}" stroke-width="7"><path fill="${r1}" d="M-104 -326H104L80 -16Q78 0 62 0H-62Q-78 0 -80 -16Z"/><path d="${t}" stroke-width="2.4" opacity=".3"/><path d="M-74 -292L-54 -34" stroke="#FFF" stroke-width="9" stroke-linecap="round" opacity=".85"/><path d="M-53 -292L-48 -226" stroke="#FFF" stroke-width="5" stroke-linecap="round" opacity=".7"/><g stroke="none" transform="translate(-52 -226) scale(.3515) translate(-76 -78)">${logoIc(K)}</g><path fill="${r2}" d="M-112 -330Q-104 -346 -84 -394H84Q104 -346 112 -330Q0 -306 -112 -330Z"/><path d="M-72 -380L-88 -342" stroke="#FFF" stroke-linecap="round" opacity=".8"/><path fill="${r1}" d="M-52 -397L-47 -453Q-46 -461 -38 -461H38Q46 -461 47 -453L52 -397Q0 -387 -52 -397Z"/><path d="M-30 -445L-33 -411" stroke="#FFF" stroke-linecap="round" opacity=".85"/></g>`; };
  return { BARDAK, bardak, levha, tek, logo, kilavuz, shaker, dilim, buzKup, naneDal, g };
})();
