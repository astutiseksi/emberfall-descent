// art.js — every visual is drawn in code: hand-built SVG sprites for
// Wick the lantern girl and the tower's inhabitants, and a painted
// canvas backdrop of the drowned clocktower. No image files at all.
// Wick: black ponytail, brick-red cloak, a huge glowing lantern in one
// hand and a fan of cyan rune-cards in the other. Her foes: the
// Drowned Diver in his cracked copper helmet, the Clockwork Crab with
// a clock for a shell, the Sunken Librarian owl in her moss robe, and
// the Mother of the Drowned Bell in her bronze bell gown.

/** A gear outline as SVG: toothed ring around a hub. */
function gear(cx, cy, r, teeth, fill, opacity = 1) {
  let spokes = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * 360;
    spokes += `<rect x="${cx - r * 0.13}" y="${cy - r * 1.18}" width="${r * 0.26}" height="${r * 0.42}" rx="${r * 0.06}" fill="${fill}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  return `<g opacity="${opacity}">${spokes}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="#0d2229"/><circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="${fill}"/></g>`;
}

/** A glowing lantern with handle, glass, flame and gear ornaments. */
function lantern(x, y, s, flame = '#ffb347') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <circle cx="0" cy="26" r="34" fill="url(#glow)"/>
    <path d="M-14 -18 Q0 -34 14 -18" fill="none" stroke="#8a5a2b" stroke-width="4"/>
    <rect x="-17" y="-18" width="34" height="9" rx="3" fill="#7a4a21"/>
    <path d="M-15 -9 L15 -9 L19 38 L-19 38 Z" fill="#2b1c0e" stroke="#a06a30" stroke-width="3"/>
    <path d="M-11 -5 L11 -5 L14 34 L-14 34 Z" fill="#ffdf9e" opacity="0.9"/>
    <path d="M0 30 Q-9 14 0 0 Q9 14 0 30" fill="${flame}"/>
    <path d="M0 28 Q-4 18 0 9 Q4 18 0 28" fill="#fff3c4"/>
    <rect x="-20" y="38" width="40" height="8" rx="3" fill="#7a4a21"/>
    ${gear(-19, 40, 7, 8, '#b07a35')}${gear(19, 40, 7, 8, '#b07a35')}
  </g>`;
}

const DEFS = `<defs>
  <radialGradient id="glow"><stop offset="0%" stop-color="#ffca7a" stop-opacity="0.85"/><stop offset="55%" stop-color="#ff9a3c" stop-opacity="0.28"/><stop offset="100%" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
  <radialGradient id="cyanGlow"><stop offset="0%" stop-color="#9ff3ff" stop-opacity="0.9"/><stop offset="100%" stop-color="#2fd8f0" stop-opacity="0"/></radialGradient>
  <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b04a32"/><stop offset="100%" stop-color="#6e2418"/></linearGradient>
  <linearGradient id="copper" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d98d5a"/><stop offset="55%" stop-color="#a35a30"/><stop offset="100%" stop-color="#6e3a1e"/></linearGradient>
  <linearGradient id="bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c98d4e"/><stop offset="100%" stop-color="#7a4d22"/></linearGradient>
  <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7fe8f5" stop-opacity="0.95"/><stop offset="100%" stop-color="#1d7d94" stop-opacity="0.15"/></linearGradient>
  <linearGradient id="waterHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3f7d6b"/><stop offset="100%" stop-color="#37c8dc" stop-opacity="0.55"/></linearGradient>
</defs>`;

/** Wick, the lantern girl — hero sprite. */
function heroSprite() {
  const fan = [-32, -16, 0, 16, 32].map((a, i) => `
    <g transform="translate(158 108) rotate(${a})">
      <rect x="-13" y="-52" width="26" height="52" rx="4" fill="#0e3a47" stroke="#4fe3f5" stroke-width="2"/>
      <circle cx="0" cy="-30" r="8" fill="none" stroke="#4fe3f5" stroke-width="1.6"/>
      <path d="M0 -40 L0 -20 M-7 -30 L7 -30" stroke="#4fe3f5" stroke-width="1.2"/>
      <text x="-9" y="-42" font-size="9" fill="#9ff3ff" font-family="Georgia">${i + 1}</text>
    </g>`).join('');
  return `<svg viewBox="0 0 220 250" class="sprite" role="img" aria-label="Wick, the lantern girl">
  ${DEFS}
  <ellipse cx="108" cy="238" rx="62" ry="9" fill="#000" opacity="0.4"/>
  <path d="M78 92 Q40 130 46 226 L66 216 L76 232 L92 218 L104 234 L118 218 L132 230 L140 214 L156 224 Q158 140 132 96 Q104 78 78 92Z" fill="url(#cloak)"/>
  <path d="M84 100 L96 224 M118 98 L116 222" stroke="#5c1d12" stroke-width="3" opacity="0.55"/>
  <path d="M76 96 Q104 82 134 96 L128 116 Q104 106 82 116Z" fill="#37474f"/>
  <path d="M84 150 L130 142 L132 158 L86 166Z" fill="#4a2c17"/>
  <rect x="100" y="143" width="16" height="14" rx="2" fill="none" stroke="#c98d4e" stroke-width="3"/>
  <rect x="58" y="158" width="26" height="32" rx="5" fill="#6b4423" stroke="#3d2612" stroke-width="2"/>
  <path d="M58 170 L84 170" stroke="#3d2612" stroke-width="2"/>
  ${gear(112, 182, 9, 8, '#c98d4e')}
  <path d="M84 108 Q56 118 44 140" fill="none" stroke="#8f3a26" stroke-width="15" stroke-linecap="round"/>
  <circle cx="43" cy="142" r="8" fill="#f2c49b"/>
  <path d="M128 106 Q148 104 156 112" fill="none" stroke="#8f3a26" stroke-width="14" stroke-linecap="round"/>
  <circle cx="158" cy="112" r="8" fill="#f2c49b"/>
  <circle cx="158" cy="84" r="46" fill="url(#cyanGlow)"/>
  ${fan}
  <path d="M104 30 Q66 18 58 52 Q52 84 74 96 Q62 66 78 48 Q70 88 88 104 L118 100 Q132 60 104 30Z" fill="#1c1a22"/>
  <path d="M112 34 Q140 10 152 34 Q138 26 128 44 Q146 40 150 58 Q132 52 122 66 Q116 46 112 34Z" fill="#23202c"/>
  <ellipse cx="104" cy="66" rx="27" ry="30" fill="#f6cfa8"/>
  <path d="M77 62 Q80 34 104 32 Q130 34 131 60 Q118 46 104 48 Q88 46 77 62Z" fill="#1c1a22"/>
  <path d="M80 58 Q74 88 84 102 L92 96 Q84 78 86 60Z" fill="#1c1a22"/>
  <ellipse cx="93" cy="68" rx="4.4" ry="5.6" fill="#2a1c14"/>
  <ellipse cx="115" cy="68" rx="4.4" ry="5.6" fill="#2a1c14"/>
  <circle cx="94.6" cy="66" r="1.5" fill="#fff"/><circle cx="116.6" cy="66" r="1.5" fill="#fff"/>
  <path d="M86 58 Q93 55 99 58 M109 58 Q115 55 121 58" stroke="#3a2a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M98 84 Q104 88 110 84" stroke="#a85a44" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="84" cy="78" rx="6" ry="3.6" fill="#e89a7a" opacity="0.55"/>
  <ellipse cx="124" cy="78" rx="6" ry="3.6" fill="#e89a7a" opacity="0.55"/>
  ${lantern(38, 168, 1.05)}
  ${lantern(150, 196, 0.42)}
  <path d="M88 230 L84 242 L104 242 L102 230Z M118 228 L120 242 L140 242 L134 226Z" fill="#3a2a1c"/>
</svg>`;
}

/** The Drowned Diver: cracked copper helmet, cyan mist body. */
function diverSprite() {
  return `<svg viewBox="0 0 220 250" class="sprite" role="img" aria-label="Drowned Diver">
  ${DEFS}
  <ellipse cx="110" cy="240" rx="56" ry="9" fill="#000" opacity="0.4"/>
  <path d="M66 108 Q50 170 62 232 Q78 206 90 236 Q102 204 112 238 Q124 206 136 234 Q148 202 158 228 Q168 160 152 108 Q110 88 66 108Z" fill="url(#mist)"/>
  <path d="M78 120 Q70 180 80 220 M140 118 Q148 176 138 218" stroke="#bff6ff" stroke-width="4" fill="none" opacity="0.5"/>
  <path d="M70 158 L150 150 L152 168 L72 176Z" fill="#6e3a1e"/>
  <rect x="100" y="150" width="20" height="17" rx="3" fill="none" stroke="#c98d4e" stroke-width="3.4"/>
  <path d="M148 170 Q164 196 156 224" stroke="#3f7d4b" stroke-width="5" fill="none"/>
  <circle cx="110" cy="66" r="52" fill="url(#copper)"/>
  <circle cx="110" cy="66" r="52" fill="none" stroke="#4e2812" stroke-width="3"/>
  <circle cx="110" cy="70" r="31" fill="#0d3742" stroke="#5c3016" stroke-width="6"/>
  <circle cx="110" cy="70" r="31" fill="url(#cyanGlow)" opacity="0.75"/>
  <path d="M110 40 L102 58 L114 70 L104 88 L112 100 M102 58 L88 62 M114 70 L128 76" stroke="#dffaff" stroke-width="2.2" fill="none" opacity="0.9"/>
  <ellipse cx="98" cy="64" rx="5" ry="7" fill="#bff6ff"/><ellipse cx="122" cy="64" rx="5" ry="7" fill="#bff6ff"/>
  <circle cx="58" cy="66" r="13" fill="url(#copper)" stroke="#4e2812" stroke-width="3"/>
  <circle cx="58" cy="66" r="7" fill="#0d3742"/>
  <circle cx="162" cy="66" r="13" fill="url(#copper)" stroke="#4e2812" stroke-width="3"/>
  <circle cx="162" cy="66" r="7" fill="#0d3742"/>
  <path d="M84 22 L96 40 L88 52 M132 24 L124 42 L136 54" stroke="#4e2812" stroke-width="2.4" fill="none"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
    const rad = (a * Math.PI) / 180;
    return `<circle cx="${110 + 45 * Math.cos(rad)}" cy="${66 + 45 * Math.sin(rad)}" r="3.4" fill="#e8b07a"/>`;
  }).join('')}
  <rect x="86" y="112" width="48" height="12" rx="5" fill="#7a4a21"/>
  ${lantern(36, 196, 0.55)}
</svg>`;
}

/** The Clockwork Crab: gear shell, clock face, great claws. */
function crabSprite() {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<line x1="${118 + 30 * Math.cos(a)}" y1="${92 + 30 * Math.sin(a)}" x2="${118 + 35 * Math.cos(a)}" y2="${92 + 35 * Math.sin(a)}" stroke="#5c3a16" stroke-width="2.6"/>`;
  }).join('');
  const legs = [0, 1, 2].map((i) => `
    <path d="M${52 + i * 8} ${168 + i * 6} Q${26 - i * 4} ${190 + i * 10} ${34 + i * 10} ${222 + i * 4}" fill="none" stroke="#7a4a21" stroke-width="9" stroke-linecap="round"/>
    <path d="M${168 - i * 8} ${168 + i * 6} Q${194 + i * 4} ${190 + i * 10} ${186 - i * 10} ${222 + i * 4}" fill="none" stroke="#7a4a21" stroke-width="9" stroke-linecap="round"/>`).join('');
  return `<svg viewBox="0 0 220 250" class="sprite" role="img" aria-label="Clockwork Crab">
  ${DEFS}
  <ellipse cx="110" cy="240" rx="76" ry="9" fill="#000" opacity="0.4"/>
  ${legs}
  <path d="M40 150 Q34 84 110 66 Q186 84 180 150 Q176 190 110 192 Q44 190 40 150Z" fill="url(#copper)"/>
  <path d="M40 150 Q110 172 180 150 L176 176 Q110 198 44 176Z" fill="#6e3a1e"/>
  ${gear(66, 96, 20, 9, '#a35a30')}${gear(162, 84, 16, 8, '#8a5a2b')}${gear(168, 132, 13, 8, '#b07a35')}
  ${gear(58, 140, 14, 8, '#8a5a2b')}
  <circle cx="118" cy="92" r="40" fill="#e8dcc0" stroke="#7a4a21" stroke-width="6"/>
  ${ticks}
  <path d="M118 92 L118 66 M118 92 L138 104" stroke="#3d2612" stroke-width="5" stroke-linecap="round"/>
  <circle cx="118" cy="92" r="6" fill="#7a4a21"/>
  <circle cx="110" cy="156" r="24" fill="#e3cfa8" stroke="#7a4a21" stroke-width="5"/>
  <path d="M110 156 L110 140 M110 156 L122 162" stroke="#3d2612" stroke-width="4" stroke-linecap="round"/>
  <path d="M84 62 Q78 40 64 34 M140 58 Q148 38 162 32" stroke="#7a4a21" stroke-width="5" fill="none"/>
  <circle cx="62" cy="32" r="7" fill="#37c8dc"/><circle cx="164" cy="30" r="7" fill="#37c8dc"/>
  <g><path d="M44 176 Q10 176 8 206 Q26 196 34 208 Q22 224 40 232 Q66 226 62 198 Q58 180 44 176Z" fill="url(#copper)" stroke="#4e2812" stroke-width="3"/>
  ${gear(40, 202, 10, 8, '#7a4a21')}</g>
  <g><path d="M176 176 Q210 176 212 206 Q194 196 186 208 Q198 224 180 232 Q154 226 158 198 Q162 180 176 176Z" fill="url(#copper)" stroke="#4e2812" stroke-width="3"/>
  ${gear(180, 202, 10, 8, '#7a4a21')}</g>
  <path d="M70 120 Q84 108 96 118 M140 66 Q152 58 162 66" stroke="#2e6b5e" stroke-width="6" fill="none" opacity="0.8"/>
</svg>`;
}

/** The Sunken Librarian (and her Grand Archivist) — moss-robed owl. */
function owlSprite(grand = false) {
  const robe = grand ? '#3d2c4e' : '#33503f';
  const trim = grand ? '#c9a24e' : '#7fae6b';
  return `<svg viewBox="0 0 220 250" class="sprite" role="img" aria-label="Sunken Librarian">
  ${DEFS}
  <ellipse cx="110" cy="240" rx="56" ry="9" fill="#000" opacity="0.4"/>
  <path d="M64 96 Q46 170 56 236 L74 224 L88 240 L102 226 L116 242 L130 226 L144 238 L158 222 L166 234 Q172 160 154 96 Q110 74 64 96Z" fill="${robe}"/>
  <path d="M84 110 L90 228 M134 110 L128 228" stroke="#000" stroke-width="3" opacity="0.3"/>
  <path d="M62 150 Q46 176 58 204 M158 148 Q174 172 164 200" stroke="${trim}" stroke-width="7" fill="none" opacity="0.75"/>
  <path d="M74 44 L62 16 L92 34 M146 44 L158 16 L128 34" fill="#2e4a4a"/>
  <ellipse cx="110" cy="62" rx="46" ry="42" fill="#38605c"/>
  <ellipse cx="88" cy="60" rx="21" ry="23" fill="#7fae9b"/>
  <ellipse cx="132" cy="60" rx="21" ry="23" fill="#7fae9b"/>
  <circle cx="88" cy="60" r="10" fill="#e8a33c"/><circle cx="132" cy="60" r="10" fill="#e8a33c"/>
  <circle cx="88" cy="60" r="4.6" fill="#1c1208"/><circle cx="132" cy="60" r="4.6" fill="#1c1208"/>
  <circle cx="88" cy="60" r="15" fill="none" stroke="#c9a24e" stroke-width="2.6"/>
  <circle cx="132" cy="60" r="15" fill="none" stroke="#c9a24e" stroke-width="2.6"/>
  <path d="M103 58 L117 58" stroke="#c9a24e" stroke-width="2.6"/>
  <path d="M110 72 L100 84 L110 92 L120 84Z" fill="#2a2a33"/>
  <path d="M72 34 Q110 20 148 34" stroke="#22403c" stroke-width="7" fill="none"/>
  <g transform="rotate(-7 84 150)">
    <rect x="52" y="118" width="62" height="74" rx="5" fill="#5c3a22" stroke="#2e1c0e" stroke-width="3"/>
    <rect x="60" y="126" width="46" height="58" fill="#e8dcc0"/>
    <path d="M66 138 L100 138 M66 150 L100 150 M66 162 L94 162" stroke="#8a7a5c" stroke-width="3"/>
    <rect x="52" y="118" width="12" height="74" fill="#3d2612"/>
  </g>
  <circle cx="118" cy="152" r="9" fill="#4a6b5e"/>
  <path d="M132 112 Q128 140 138 158" stroke="#c9a24e" stroke-width="2.6" fill="none"/>
  ${gear(140, 166, 10, 8, '#c9a24e')}
  <rect x="140" y="182" width="34" height="30" rx="6" fill="#6b4423" stroke="#3d2612" stroke-width="2.4"/>
  <path d="M140 194 L174 194" stroke="#3d2612" stroke-width="2.4"/>
  ${grand ? `<path d="M76 26 L88 6 L104 22 L118 4 L132 22 L146 8 L148 30 Q110 18 76 26Z" fill="#c9a24e"/>` : ''}
  <rect x="30" y="96" width="20" height="26" rx="2" fill="#e8dcc0" transform="rotate(-18 40 109)" opacity="0.85"/>
  <rect x="176" y="120" width="18" height="24" rx="2" fill="#e8dcc0" transform="rotate(14 185 132)" opacity="0.8"/>
</svg>`;
}

/** Mother of the Drowned Bell — the boss. */
function motherSprite() {
  const hair = [-70, -48, -26, 26, 48, 70].map((dx, i) => `
    <path d="M${110 + dx * 0.35} 44 Q${110 + dx} ${110 + i * 8} ${110 + dx * 0.8} 208 Q${110 + dx * 1.05} 150 ${110 + dx * 0.55} 96" fill="none" stroke="url(#waterHair)" stroke-width="${13 - Math.abs(dx) / 9}" stroke-linecap="round" opacity="0.85"/>`).join('');
  return `<svg viewBox="0 0 220 250" class="sprite sprite-boss" role="img" aria-label="Mother of the Drowned Bell">
  ${DEFS}
  <ellipse cx="110" cy="242" rx="70" ry="9" fill="#000" opacity="0.45"/>
  <path d="M28 238 Q60 216 96 234 Q130 214 164 232 Q188 220 198 238 Q150 250 110 246 Q60 250 28 238Z" fill="#1d7d94" opacity="0.75"/>
  ${hair}
  <path d="M78 118 Q66 176 52 222 L168 222 Q154 176 142 118 Q110 104 78 118Z" fill="url(#bronze)"/>
  <path d="M52 222 L168 222 L164 234 L56 234Z" fill="#5c3a16"/>
  <circle cx="110" cy="232" r="11" fill="#8a5a2b"/>
  <path d="M84 150 Q110 162 136 150 M78 186 Q110 198 142 186" stroke="#5c3a16" stroke-width="3.4" fill="none"/>
  <path d="M108 168 L116 188 L106 206" stroke="#3d2612" stroke-width="2.6" fill="none"/>
  <path d="M82 84 Q110 70 138 84 L142 120 Q110 108 78 120Z" fill="url(#bronze)"/>
  <path d="M92 84 L110 104 L128 84" fill="none" stroke="#5c3a16" stroke-width="3"/>
  ${gear(110, 96, 8, 8, '#8a5a2b')}
  <g transform="translate(64 92)"><path d="M-16 18 Q-14 -8 0 -12 Q14 -8 16 18 L20 26 L-20 26Z" fill="url(#bronze)" stroke="#5c3a16" stroke-width="2.4"/><circle cx="0" cy="28" r="5" fill="#5c3a16"/></g>
  <g transform="translate(156 92)"><path d="M-16 18 Q-14 -8 0 -12 Q14 -8 16 18 L20 26 L-20 26Z" fill="url(#bronze)" stroke="#5c3a16" stroke-width="2.4"/><circle cx="0" cy="28" r="5" fill="#5c3a16"/></g>
  <ellipse cx="110" cy="56" rx="24" ry="29" fill="#b9d6d2"/>
  <path d="M86 50 Q88 24 110 22 Q132 24 134 50 Q122 36 110 38 Q98 36 86 50Z" fill="#2e5b4e"/>
  <ellipse cx="100" cy="56" rx="3.8" ry="5" fill="#12303a"/>
  <ellipse cx="120" cy="56" rx="3.8" ry="5" fill="#12303a"/>
  <path d="M92 46 Q100 43 106 46 M114 46 Q120 43 128 46" stroke="#2e5b4e" stroke-width="2.6" fill="none"/>
  <path d="M103 74 Q110 71 117 74" stroke="#5e7d7a" stroke-width="2.6" fill="none"/>
  <path d="M84 34 L92 12 L104 28 L110 6 L117 28 L129 12 L137 34 Q110 24 84 34Z" fill="#c98d4e"/>
  <g transform="translate(78 26) scale(0.5)"><path d="M-13 14 Q-11 -6 0 -9 Q11 -6 13 14 L16 20 L-16 20Z" fill="url(#bronze)"/><circle cx="0" cy="22" r="4" fill="#5c3a16"/></g>
  <g transform="translate(143 26) scale(0.5)"><path d="M-13 14 Q-11 -6 0 -9 Q11 -6 13 14 L16 20 L-16 20Z" fill="url(#bronze)"/><circle cx="0" cy="22" r="4" fill="#5c3a16"/></g>
  <path d="M70 222 Q74 244 68 248 M150 222 Q146 244 152 248 M110 236 Q112 246 108 250" stroke="#7fe8f5" stroke-width="3.4" fill="none" opacity="0.8"/>
</svg>`;
}

/** Smaller tower critters, drawn in the same hand. */
function critterSprite(kind) {
  const shadow = '<ellipse cx="110" cy="238" rx="54" ry="9" fill="#000" opacity="0.4"/>';
  if (kind === 'moth') return `<svg viewBox="0 0 220 250" class="sprite">${DEFS}${shadow}
    <path d="M104 110 Q30 60 22 118 Q18 168 96 156Z" fill="#8a5a2b" opacity="0.92"/>
    <path d="M116 110 Q190 60 198 118 Q202 168 124 156Z" fill="#a35a30" opacity="0.92"/>
    ${gear(58, 116, 17, 8, '#6e3a1e')}${gear(162, 116, 17, 8, '#6e3a1e')}
    <ellipse cx="110" cy="140" rx="24" ry="52" fill="#4a3220"/>
    <path d="M90 116 L130 116 M88 140 L132 140 M90 164 L130 164" stroke="#2e1c0e" stroke-width="4"/>
    <circle cx="110" cy="86" r="24" fill="#5c3f26"/>
    <circle cx="100" cy="84" r="7" fill="#ffb347"/><circle cx="120" cy="84" r="7" fill="#ffb347"/>
    <path d="M96 66 Q78 40 60 42 M124 66 Q142 40 160 42" stroke="#8a5a2b" stroke-width="4.4" fill="none"/>
    ${gear(60, 42, 8, 8, '#c98d4e')}${gear(160, 42, 8, 8, '#c98d4e')}</svg>`;
  if (kind === 'hound') return `<svg viewBox="0 0 220 250" class="sprite">${DEFS}${shadow}
    <path d="M52 150 Q46 108 96 100 L150 104 Q186 110 184 146 L176 196 L156 196 L150 160 L84 162 L76 198 L54 198Z" fill="#7a4a30"/>
    <path d="M52 150 Q110 168 184 146 L180 172 Q110 192 56 174Z" fill="#5c3520"/>
    <circle cx="168" cy="96" r="34" fill="#8a5636"/>
    <path d="M188 104 L216 118 L190 132 Q178 118 188 104Z" fill="#6e4026"/>
    <path d="M196 122 L202 132 L208 120" fill="#e8dcc0"/>
    <path d="M146 74 L138 40 L166 62Z" fill="#5c3520"/>
    <circle cx="172" cy="92" r="6" fill="#ffb347"/>
    <path d="M52 128 Q20 112 16 82" stroke="#6e4026" stroke-width="11" fill="none" stroke-linecap="round"/>
    ${gear(104, 132, 16, 9, '#a35a30')}
    <path d="M70 120 Q84 108 98 118" stroke="#2e6b5e" stroke-width="6" fill="none"/></svg>`;
  if (kind === 'eel') return `<svg viewBox="0 0 220 250" class="sprite">${DEFS}${shadow}
    <path d="M60 226 Q40 160 84 128 Q140 88 118 44 Q150 66 142 112 Q132 168 176 196 Q140 232 92 226Z" fill="#2e6b6e"/>
    <path d="M76 214 Q62 162 96 132 Q138 96 126 58" stroke="#7fe8f5" stroke-width="5" fill="none" opacity="0.65"/>
    <circle cx="124" cy="52" r="21" fill="#357d80"/>
    <circle cx="118" cy="48" r="5" fill="#ffe28a"/>
    <path d="M132 62 Q146 66 150 58" stroke="#12303a" stroke-width="3.4" fill="none"/>
    ${gear(96, 150, 13, 8, '#c98d4e')}
    <path d="M150 120 Q178 108 186 84 Q164 88 150 104Z" fill="#37c8dc" opacity="0.7"/>
    <circle cx="66" cy="96" r="5" fill="#bff6ff" opacity="0.7"/><circle cx="52" cy="130" r="4" fill="#bff6ff" opacity="0.6"/>
    <circle cx="176" cy="150" r="4.4" fill="#bff6ff" opacity="0.6"/></svg>`;
  if (kind === 'bellringer') return `<svg viewBox="0 0 220 250" class="sprite">${DEFS}${shadow}
    <path d="M70 104 Q56 176 48 230 L172 230 Q164 176 150 104 Q110 88 70 104Z" fill="#d8cfc0"/>
    <path d="M70 104 Q110 122 150 104 L154 132 Q110 148 66 132Z" fill="#b8ab94"/>
    <path d="M92 150 L100 196 L90 220 M128 146 L122 190 L134 216" stroke="#8a7a64" stroke-width="2.6" fill="none"/>
    <ellipse cx="110" cy="70" rx="31" ry="36" fill="#e9e1d2"/>
    <ellipse cx="98" cy="68" rx="4.6" ry="7" fill="#2a2a33"/><ellipse cx="122" cy="68" rx="4.6" ry="7" fill="#2a2a33"/>
    <ellipse cx="110" cy="90" rx="6" ry="8" fill="#2a2a33"/>
    <path d="M84 44 L98 62 M136 40 L124 58" stroke="#8a7a64" stroke-width="2.4"/>
    <g transform="translate(158 138)"><path d="M-24 26 Q-20 -14 0 -20 Q20 -14 24 26 L30 38 L-30 38Z" fill="url(#bronze)" stroke="#5c3a16" stroke-width="3"/><circle cx="0" cy="42" r="7" fill="#5c3a16"/></g>
    <path d="M146 116 Q158 122 158 132" stroke="#d8cfc0" stroke-width="12" fill="none" stroke-linecap="round"/></svg>`;
  if (kind === 'revenant') return `<svg viewBox="0 0 220 250" class="sprite">${DEFS}${shadow}
    <path d="M66 100 Q48 172 58 238 L78 222 L94 242 L108 224 L124 242 L138 222 L156 236 Q168 164 152 100 Q110 80 66 100Z" fill="url(#mist)"/>
    <path d="M72 108 Q110 92 148 108 L144 140 Q110 128 76 140Z" fill="#1d5b6e" opacity="0.85"/>
    <ellipse cx="110" cy="66" rx="27" ry="32" fill="#a8d8dc"/>
    <ellipse cx="99" cy="64" rx="4.6" ry="6.4" fill="#0d3742"/><ellipse cx="121" cy="64" rx="4.6" ry="6.4" fill="#0d3742"/>
    <path d="M100 86 Q110 82 120 86" stroke="#3d6b74" stroke-width="3" fill="none"/>
    <path d="M82 52 Q86 26 110 24 Q134 26 138 52 Q124 38 110 40 Q96 38 82 52Z" fill="#2e5b4e"/>
    <path d="M148 120 Q182 140 178 178" stroke="#7fe8f5" stroke-width="13" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M178 150 L196 210" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>
    <path d="M196 210 L186 188 L206 192Z" fill="#c9d6da"/>
    ${gear(88, 168, 11, 8, '#2e6b5e')}</svg>`;
  // golem
  return `<svg viewBox="0 0 220 250" class="sprite">${DEFS}${shadow}
    <rect x="56" y="92" width="108" height="96" rx="18" fill="url(#copper)"/>
    ${gear(110, 140, 34, 10, '#7a4a21')}
    <rect x="76" y="38" width="68" height="58" rx="14" fill="url(#copper)"/>
    <circle cx="96" cy="66" r="7" fill="#ffb347"/><circle cx="124" cy="66" r="7" fill="#ffb347"/>
    <rect x="92" y="82" width="36" height="6" rx="3" fill="#4e2812"/>
    ${gear(76, 40, 13, 8, '#a35a30')}${gear(146, 44, 11, 8, '#8a5a2b')}
    <path d="M56 104 Q22 130 28 182 L54 186 Q50 146 64 124Z" fill="#8a5636"/>
    <path d="M164 104 Q198 130 192 182 L166 186 Q170 146 156 124Z" fill="#8a5636"/>
    <circle cx="40" cy="192" r="17" fill="#6e4026"/><circle cx="180" cy="192" r="17" fill="#6e4026"/>
    <rect x="72" y="188" width="28" height="44" rx="8" fill="#7a4a30"/>
    <rect x="120" y="188" width="28" height="44" rx="8" fill="#7a4a30"/>
    <path d="M64 120 Q80 108 94 118" stroke="#2e6b5e" stroke-width="7" fill="none"/></svg>`;
}

/** Sprite SVG string by id ('hero' for Wick). */
export function spriteSvg(id) {
  switch (id) {
    case 'hero': return heroSprite();
    case 'diver': return diverSprite();
    case 'crab': return crabSprite();
    case 'owl': return owlSprite(false);
    case 'archivist': return owlSprite(true);
    case 'mother': return motherSprite();
    default: return critterSprite(id);
  }
}

/** Card-face glyph per card type, big and legible at a glance. */
export function cardGlyph(type) {
  return { attack: '🗡️', skill: '🛡️', power: '⭐', curse: '📄' }[type] || '🃏';
}

/**
 * Paint the drowned clocktower backdrop onto a canvas: flooded arches,
 * a huge drowned clock, slow gears, god-rays through green water,
 * rising bubbles and drifting embers from Wick's lantern.
 */
export function paintBackdrop(canvas, t) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0a2e38');
  grad.addColorStop(0.55, '#0d2229');
  grad.addColorStop(1, '#06161c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // god-rays
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = w * (0.16 + i * 0.18) + Math.sin(t * 0.0002 + i) * 18;
    const ray = ctx.createLinearGradient(x, 0, x + 90, h);
    ray.addColorStop(0, 'rgba(127,232,245,0.10)');
    ray.addColorStop(1, 'rgba(127,232,245,0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 56, 0); ctx.lineTo(x + 190, h); ctx.lineTo(x + 40, h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // the great drowned clock, centre-back
  const cx = w / 2;
  const cy = h * 0.4;
  const R = Math.min(w, h) * 0.34;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = '#10333d'; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = '#7a4a21'; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = '#c98d4e';
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.88, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76);
    ctx.lineTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86);
    ctx.lineWidth = 6; ctx.strokeStyle = '#c9b896'; ctx.stroke();
  }
  const minute = t * 0.00002;
  const hour = t * 0.000004 + 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minute) * R * 0.72, cy + Math.sin(minute) * R * 0.72);
  ctx.lineWidth = 7; ctx.strokeStyle = '#e8dcc0'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hour) * R * 0.48, cy + Math.sin(hour) * R * 0.48);
  ctx.lineWidth = 10; ctx.stroke();
  ctx.restore();

  // side arches (silhouettes)
  ctx.fillStyle = 'rgba(4,18,24,0.85)';
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : w;
    const dir = side === 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x0, h);
    ctx.lineTo(x0, 0);
    ctx.lineTo(x0 + dir * w * 0.1, 0);
    ctx.quadraticCurveTo(x0 + dir * w * 0.16, h * 0.42, x0 + dir * w * 0.1, h);
    ctx.closePath(); ctx.fill();
  }

  // flooded floor with a wavering reflection line
  const floorY = h * 0.86;
  const water = ctx.createLinearGradient(0, floorY, 0, h);
  water.addColorStop(0, 'rgba(29,125,148,0.5)');
  water.addColorStop(1, 'rgba(6,30,40,0.9)');
  ctx.fillStyle = water;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = 'rgba(127,232,245,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 16) {
    const y = floorY + Math.sin(x * 0.02 + t * 0.002) * 3;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // bubbles + embers (deterministic pseudo-random from index)
  for (let i = 0; i < 46; i++) {
    const seed = i * 137.5;
    const bx = (seed * 7.3) % w;
    const by = h - ((t * 0.02 * (1 + (i % 5) * 0.24) + seed * 3.1) % h);
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t * 0.001 + i) * 6, by, 1.6 + (i % 4), 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(191,246,255,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const seed = i * 89.7;
    const ex = (seed * 5.1 + t * 0.008 * (1 + (i % 3))) % w;
    const ey = h * 0.25 + ((seed * 2.7) % (h * 0.6)) + Math.sin(t * 0.0016 + i * 2) * 9;
    ctx.beginPath();
    ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,179,71,0.75)';
    ctx.fill();
  }
}
