/** Studio illustrations (2688×1520) for services without a photograph yet. */
const INK = '#0F172A'
const RED = '#C8102E'
const TAN = '#B87948'

const frame = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="2688" height="1520" viewBox="0 0 2688 1520">
<defs>
  <linearGradient id="suede" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4f58"/><stop offset="0.5" stop-color="#363a42"/><stop offset="1" stop-color="#25282e"/></linearGradient>
  <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset="0.45" stop-color="#aeb6c2"/><stop offset="0.6" stop-color="#f4f6f9"/><stop offset="1" stop-color="#98a1ae"/></linearGradient>
  <linearGradient id="hide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98d5b"/><stop offset="1" stop-color="#8d5630"/></linearGradient>
  <pattern id="nap" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#fff" opacity="0.1"/><circle cx="10" cy="10" r="1.4" fill="#000" opacity="0.18"/></pattern>
  <pattern id="perf" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4" fill="#000" opacity="0.55"/></pattern>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="28"/></filter>
</defs>
<rect width="2688" height="1520" fill="#f1f3f6"/>
<ellipse cx="1344" cy="1370" rx="1020" ry="60" fill="${INK}" opacity="0.14" filter="url(#soft)"/>
${body}
</svg>`

const stitch = (d, color = TAN, width = 7) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="22 16" stroke-linecap="round"/>`

/* Roof seen from inside: headliner, sunroof aperture, dome console and sun visors. */
const roofShell = 'M520 300 Q1344 150 2168 300 Q2300 760 2230 1270 Q1344 1380 458 1270 Q388 760 520 300Z'
const roof = frame(`
<path d="${roofShell}" fill="url(#suede)"/><path d="${roofShell}" fill="url(#nap)"/>
<path d="${roofShell}" fill="none" stroke="${INK}" stroke-width="16"/>
${stitch('M580 360 Q1344 225 2108 360 Q2224 760 2162 1214 Q1344 1310 526 1214 Q464 760 580 360')}
<rect x="900" y="720" width="888" height="420" rx="70" fill="#cfe0ee" stroke="${INK}" stroke-width="18"/>
<path d="M960 800 L1200 740 M960 940 L1420 750" stroke="#fff" stroke-width="22" opacity="0.8"/>
<rect x="1150" y="380" width="388" height="190" rx="60" fill="#14171d" stroke="#6b7280" stroke-width="6"/>
<circle cx="1250" cy="475" r="42" fill="#f8fafc"/><circle cx="1438" cy="475" r="42" fill="#f8fafc"/>
<rect x="1324" y="430" width="40" height="90" rx="14" fill="${RED}"/>
<rect x="650" y="345" width="410" height="190" rx="48" fill="#2b2f36" stroke="#6b7280" stroke-width="6"/>
<rect x="1628" y="345" width="410" height="190" rx="48" fill="#2b2f36" stroke="#6b7280" stroke-width="6"/>
`)

/* Inner door skin with butyl damping tiles, next to the trimmed door pad. */
const skin = 'M250 420 Q330 250 640 230 L1290 210 Q1390 215 1385 330 L1370 1230 Q1365 1300 1290 1300 L320 1300 Q240 1300 240 1220Z'
const tile = (x, y, w, h) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="url(#foil)" stroke="#5b6472" stroke-width="5"/>
${Array.from({ length: Math.floor(w / 46) }, (_, i) => `<path d="M${x + 24 + i * 46} ${y + 10} v${h - 20}" stroke="#7b8494" stroke-width="3" opacity="0.45"/>`).join('')}</g>`
const pad = 'M1520 430 Q1600 280 1900 265 L2360 250 Q2460 255 2455 360 L2440 1220 Q2435 1300 2355 1300 L1590 1300 Q1505 1300 1505 1215Z'
const door = frame(`
<path d="${skin}" fill="#3a414d" stroke="${INK}" stroke-width="16"/>
<path d="M360 470 Q430 330 660 320 L1270 300 L1265 620 L370 650Z" fill="#dfe7f0" stroke="${INK}" stroke-width="12"/>
${tile(330, 700, 300, 250)}${tile(650, 700, 300, 250)}${tile(970, 700, 320, 250)}
${tile(330, 975, 300, 260)}${tile(650, 975, 300, 260)}${tile(970, 975, 320, 260)}
<circle cx="640" cy="965" r="96" fill="#1f2430" stroke="#8b94a3" stroke-width="14"/><circle cx="640" cy="965" r="40" fill="#3a414d"/>
<path d="${pad}" fill="#23262d" stroke="${INK}" stroke-width="16"/>
<path d="M1590 640 Q1980 560 2370 600 L2362 900 Q1980 960 1590 920Z" fill="url(#hide)"/>
${stitch('M1620 668 Q1980 596 2342 632', '#fbe3cc')}${stitch('M1620 892 Q1980 928 2336 872', '#fbe3cc')}
<rect x="1660" y="985" width="560" height="96" rx="48" fill="#111318"/><rect x="1700" y="1010" width="220" height="44" rx="22" fill="#4b5261"/>
<path d="M2060 430 h230 q30 0 30 30 v36 q0 30 -30 30 h-230 q-30 0 -30 -30 v-36 q0 -30 30 -30Z" fill="#aeb6c2"/>
<circle cx="1800" cy="1175" r="84" fill="#111318" stroke="${RED}" stroke-width="10"/>
`)

/* Wrapped pillar meeting the door aperture seal, with a magnified seal section. */
const pillarShape = 'M1010 170 L1420 150 Q1500 700 1760 1330 L1190 1340 Q1120 760 1010 170Z'
const pillars = frame(`
<path d="M300 200 L960 175 Q1060 760 1130 1340 L300 1340Z" fill="#cfe0ee" stroke="${INK}" stroke-width="14"/>
<path d="M380 300 L760 250 M380 520 L900 420" stroke="#fff" stroke-width="28" opacity="0.8"/>
<path d="${pillarShape}" fill="url(#suede)"/><path d="${pillarShape}" fill="url(#nap)"/><path d="${pillarShape}" fill="none" stroke="${INK}" stroke-width="14"/>
${stitch('M1085 220 Q1190 780 1262 1290')}
<path d="M955 175 Q1060 760 1135 1340" fill="none" stroke="#0b0d11" stroke-width="86" stroke-linecap="round"/>
<path d="M945 178 Q1050 760 1125 1337" fill="none" stroke="#59616f" stroke-width="10" stroke-linecap="round"/>
<path d="M1085 700 L1800 560" stroke="${RED}" stroke-width="8"/><circle cx="1085" cy="700" r="26" fill="${RED}"/>
<circle cx="2030" cy="640" r="380" fill="#fff" stroke="${RED}" stroke-width="12"/>
<rect x="1800" y="730" width="460" height="90" rx="10" fill="#9aa3b2"/>
<path d="M1880 730 v-80 q0 -30 34 -30 q-60 -40 -40 -130 q30 -110 150 -110 q140 0 160 120 q14 100 -90 120 v110Z" fill="#15181f"/>
<circle cx="2025" cy="500" r="58" fill="#fff"/>
<path d="M1945 730 v-70 M2070 730 v-70" stroke="#59616f" stroke-width="18"/>
`)

/* Hand-stitched steering wheel in front of the dashboard. */
const dash = frame(`
<path d="M150 760 Q700 430 1344 470 Q2000 430 2538 760 L2538 1020 L150 1020Z" fill="#22262e"/>
<path d="M150 760 Q700 430 1344 470 Q2000 430 2538 760" fill="none" stroke="${INK}" stroke-width="14"/>
${stitch('M200 800 Q720 495 1344 535 Q1980 495 2488 800')}
<rect x="1960" y="640" width="380" height="220" rx="26" fill="#0b0d11" stroke="#59616f" stroke-width="8"/>
<rect x="330" y="720" width="300" height="80" rx="40" fill="#0b0d11"/><rect x="330" y="830" width="300" height="80" rx="40" fill="#0b0d11"/>
<circle cx="1250" cy="760" r="520" fill="none" stroke="#14171d" stroke-width="150"/>
<path d="M786 995 A520 520 0 0 1 786 525" fill="none" stroke="url(#perf)" stroke-width="150"/>
<path d="M1714 525 A520 520 0 0 1 1714 995" fill="none" stroke="url(#perf)" stroke-width="150"/>
<circle cx="1250" cy="760" r="520" fill="none" stroke="${RED}" stroke-width="9" stroke-dasharray="26 18"/>
<circle cx="1250" cy="760" r="448" fill="none" stroke="#59616f" stroke-width="5"/>
<path d="M730 725 L1110 690 L1110 850 L740 830Z M1770 725 L1390 690 L1390 850 L1760 830Z M1190 900 L1310 900 L1330 1275 L1170 1275Z" fill="#2d323c" stroke="#14171d" stroke-width="10"/>
<rect x="1070" y="650" width="360" height="270" rx="110" fill="#1a1e26" stroke="#59616f" stroke-width="7"/>
<circle cx="1250" cy="785" r="36" fill="${TAN}"/>
`)

export const illustrations = {
  'pkg-02-roof-lining': roof,
  'pkg-03-door-damping': door,
  'pkg-05-pillars-beading': pillars,
  'pkg-06-dashboard-steering': dash,
}
