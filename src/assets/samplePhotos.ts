function makeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_GALLERY_ART = {
  portraitExecutive: makeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="55%" stop-color="#312E81"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
        <radialGradient id="glow1" cx="65%" cy="35%" r="55%">
          <stop offset="0%" stop-color="#818CF8" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#1E1B4B" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="560" fill="url(#bg1)"/>
      <rect width="800" height="560" fill="url(#glow1)"/>
      <circle cx="400" cy="215" r="76" fill="#E0E7FF" fill-opacity="0.9"/>
      <path d="M250 480 C250 355 550 355 550 480 Z" fill="#C7D2FE" fill-opacity="0.88"/>
      <rect x="44" y="44" width="712" height="472" rx="18" fill="none" stroke="#818CF8" stroke-opacity="0.3" stroke-width="2"/>
      <circle cx="660" cy="110" r="24" fill="none" stroke="#10B981" stroke-width="3" stroke-opacity="0.8"/>
      <text x="64" y="500" fill="#E0E7FF" font-family="Inter, sans-serif" font-size="18" font-weight="600" opacity="0.85">STUDIO PORTRAIT // 85MM F/1.4</text>
    </svg>
  `),
  commercialProduct: makeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <defs>
        <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="100%" stop-color="#1E293B"/>
        </linearGradient>
        <linearGradient id="prism" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4F46E5"/>
          <stop offset="100%" stop-color="#10B981"/>
        </linearGradient>
      </defs>
      <rect width="800" height="560" fill="url(#bg2)"/>
      <ellipse cx="400" cy="410" rx="220" ry="38" fill="#020617" opacity="0.6"/>
      <rect x="295" y="135" width="210" height="250" rx="28" fill="url(#prism)" opacity="0.92"/>
      <circle cx="400" cy="260" r="68" fill="#0F172A" stroke="#E2E8F0" stroke-width="8"/>
      <circle cx="400" cy="260" r="34" fill="#312E81" stroke="#34D399" stroke-width="4"/>
      <circle cx="385" cy="245" r="10" fill="#FFFFFF" opacity="0.7"/>
      <text x="64" y="500" fill="#94A3B8" font-family="Inter, sans-serif" font-size="18" font-weight="600">COMMERCIAL CAMPAIGN // KEY LIGHT SETUP</text>
    </svg>
  `),
  eventKeynote: makeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <defs>
        <linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#090D1F"/>
          <stop offset="60%" stop-color="#1E1B4B"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="800" height="560" fill="url(#bg3)"/>
      <polygon points="180,0 380,420 60,420" fill="#6366F1" opacity="0.16"/>
      <polygon points="620,0 740,420 420,420" fill="#10B981" opacity="0.15"/>
      <rect x="130" y="130" width="540" height="240" rx="14" fill="#0F172A" stroke="#4F46E5" stroke-width="3"/>
      <circle cx="240" cy="230" r="36" fill="#4F46E5" opacity="0.8"/>
      <rect x="305" y="205" width="290" height="18" rx="9" fill="#E2E8F0" opacity="0.85"/>
      <rect x="305" y="240" width="210" height="14" rx="7" fill="#94A3B8" opacity="0.65"/>
      <rect x="90" y="405" width="620" height="32" rx="6" fill="#334155"/>
      <text x="64" y="500" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="18" font-weight="600">ANNUAL TECH SUMMIT // STAGE COVERAGE</text>
    </svg>
  `),
  fashionEditorial: makeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <defs>
        <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#111827"/>
          <stop offset="50%" stop-color="#3730A3"/>
          <stop offset="100%" stop-color="#065F46"/>
        </linearGradient>
      </defs>
      <rect width="800" height="560" fill="url(#bg4)"/>
      <circle cx="400" cy="250" r="155" fill="none" stroke="#F8FAFC" stroke-opacity="0.25" stroke-width="2"/>
      <circle cx="400" cy="250" r="110" fill="none" stroke="#34D399" stroke-opacity="0.55" stroke-width="3"/>
      <polygon points="400,120 510,360 290,360" fill="#F8FAFC" fill-opacity="0.16" stroke="#F8FAFC" stroke-opacity="0.6" stroke-width="2"/>
      <text x="64" y="500" fill="#E2E8F0" font-family="Inter, sans-serif" font-size="18" font-weight="600">EDITORIAL LOOKBOOK // COLOR GRADED</text>
    </svg>
  `),
};
