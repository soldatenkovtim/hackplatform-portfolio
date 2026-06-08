// SVG иллюстрации для статей блога в стиле главной страницы

export const blogImages = {
  // Статья 1: О компании - HackPlatform
  image1: `data:image/svg+xml;base64,${Buffer.from(`<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#A78BFA"/>
    </linearGradient>
  </defs>
  <rect width="800" height="400" fill="url(#grad1)"/>
  <g transform="translate(400,200)">
    <circle cx="-150" cy="-100" r="3" fill="white" opacity="0.6"/>
    <circle cx="150" cy="-120" r="4" fill="white" opacity="0.6"/>
    <circle cx="120" cy="100" r="3" fill="white" opacity="0.6"/>
    <circle cx="0" cy="0" r="60" fill="white" opacity="0.15"/>
    <circle cx="-100" cy="-50" r="40" fill="white" opacity="0.1"/>
    <circle cx="100" cy="-50" r="50" fill="white" opacity="0.1"/>
    <circle cx="0" cy="80" r="45" fill="white" opacity="0.1"/>
    <g opacity="0.7">
      <circle cx="-120" cy="-60" r="8" fill="none" stroke="white" stroke-width="2"/>
      <circle cx="-110" cy="-50" r="4" fill="white"/>
      <circle cx="-130" cy="-50" r="4" fill="white"/>
      <line x1="-110" y1="-50" x2="-120" y2="-60" stroke="white" stroke-width="2"/>
      <line x1="-130" y1="-50" x2="-120" y2="-60" stroke="white" stroke-width="2"/>
      <circle cx="120" cy="-60" r="12" fill="none" stroke="white" stroke-width="2"/>
      <circle cx="120" cy="-60" r="3" fill="white"/>
      <ellipse cx="120" cy="-60" rx="12" ry="4" fill="none" stroke="white" stroke-width="2" transform="rotate(60 120 -60)"/>
      <ellipse cx="120" cy="-60" rx="12" ry="4" fill="none" stroke="white" stroke-width="2" transform="rotate(-60 120 -60)"/>
    </g>
    <g>
      <circle cx="-80" cy="40" r="20" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="-80" cy="40" rx="6" ry="8" fill="#8B5CF6"/>
      <path d="M -95 60 Q -95 80, -85 90" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -65 60 Q -65 80, -75 90" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -80 60 L -80 90" stroke="white" stroke-width="2" opacity="0.8"/>
      <circle cx="80" cy="40" r="20" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="80" cy="40" rx="6" ry="8" fill="#8B5CF6"/>
      <path d="M 65 60 Q 65 80, 75 90" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 95 60 Q 95 80, 85 90" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 80 60 L 80 90" stroke="white" stroke-width="2" opacity="0.8"/>
    </g>
  </g>
</svg>`).toString('base64')}`,

  // Статья 2: Образование - Молодежь
  image2: `data:image/svg+xml;base64,${Buffer.from(`<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
  <defs>
    <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A78BFA"/>
      <stop offset="100%" stop-color="#8B5CF6"/>
    </linearGradient>
  </defs>
  <rect width="800" height="400" fill="url(#grad2)"/>
  <g transform="translate(400,200)">
    <circle cx="-150" cy="-100" r="3" fill="white" opacity="0.6"/>
    <circle cx="150" cy="-120" r="4" fill="white" opacity="0.6"/>
    <circle cx="120" cy="100" r="3" fill="white" opacity="0.6"/>
    <rect x="-30" y="-80" width="60" height="40" fill="none" stroke="white" stroke-width="2" opacity="0.7" rx="2"/>
    <line x1="0" y1="-80" x2="0" y2="-40" stroke="white" stroke-width="2" opacity="0.7"/>
    <circle cx="-100" cy="20" r="18" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="-100" cy="20" rx="5" ry="7" fill="#A78BFA"/>
      <path d="M -115 35 Q -115 50, -105 60" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -85 35 Q -85 50, -95 60" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -100 38 L -100 60" stroke="white" stroke-width="2" opacity="0.8"/>
    <circle cx="100" cy="20" r="18" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="100" cy="20" rx="5" ry="7" fill="#A78BFA"/>
      <path d="M 85 35 Q 85 50, 95 60" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 115 35 Q 115 50, 105 60" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 100 38 L 100 60" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M -50 80 Q -50 100, -30 100 T -10 80" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
    <path d="M 10 80 Q 10 100, 30 100 T 50 80" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
  </g>
</svg>`).toString('base64')}`,

  // Статья 3: Технологии - ML
  image3: `data:image/svg+xml;base64,${Buffer.from(`<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
  <defs>
    <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#A78BFA"/>
    </linearGradient>
  </defs>
  <rect width="800" height="400" fill="url(#grad3)"/>
  <g transform="translate(400,200)">
    <circle cx="-150" cy="-100" r="3" fill="white" opacity="0.6"/>
    <circle cx="150" cy="-120" r="4" fill="white" opacity="0.6"/>
    <circle cx="120" cy="100" r="3" fill="white" opacity="0.6"/>
    <g opacity="0.8">
      <rect x="-40" y="-40" width="80" height="80" fill="none" stroke="white" stroke-width="2" rx="4"/>
      <circle cx="-20" cy="-20" r="8" fill="white"/>
      <circle cx="20" cy="-20" r="8" fill="white"/>
      <circle cx="0" cy="20" r="8" fill="white"/>
      <line x1="-20" y1="-20" x2="0" y2="20" stroke="white" stroke-width="2"/>
      <line x1="20" y1="-20" x2="0" y2="20" stroke="white" stroke-width="2"/>
      <line x1="-20" y1="-20" x2="20" y2="-20" stroke="white" stroke-width="2"/>
    </g>
    <circle cx="-100" cy="60" r="15" fill="white" stroke="white" stroke-width="2" opacity="0.7"/>
    <circle cx="100" cy="60" r="15" fill="white" stroke="white" stroke-width="2" opacity="0.7"/>
    <path d="M -60 80 Q -60 100, -40 100 T -20 80" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
    <path d="M 20 80 Q 20 100, 40 100 T 60 80" fill="none" stroke="white" stroke-width="2" opacity="0.6"/>
  </g>
</svg>`).toString('base64')}`,

  // Статья 4: Competitions - Хакатоны
  image4: `data:image/svg+xml;base64,${Buffer.from(`<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
  <defs>
    <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A78BFA"/>
      <stop offset="100%" stop-color="#8B5CF6"/>
    </linearGradient>
  </defs>
  <rect width="800" height="400" fill="url(#grad4)"/>
  <g transform="translate(400,200)">
    <circle cx="-150" cy="-100" r="3" fill="white" opacity="0.6"/>
    <circle cx="150" cy="-120" r="4" fill="white" opacity="0.6"/>
    <circle cx="120" cy="100" r="3" fill="white" opacity="0.6"/>
    <g>
      <circle cx="-80" cy="-30" r="22" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="-80" cy="-30" rx="6" ry="8" fill="#A78BFA"/>
      <path d="M -95 -10 Q -95 10, -85 20" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -65 -10 Q -65 10, -75 20" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -80 -10 L -80 20" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -80 -10 L -100 5" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -80 -10 L -60 5" stroke="white" stroke-width="2" opacity="0.8"/>
      <circle cx="-100" cy="5" r="3" fill="white" opacity="0.8"/>
    </g>
    <g>
      <circle cx="80" cy="-30" r="22" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="80" cy="-30" rx="6" ry="8" fill="#A78BFA"/>
      <path d="M 65 -10 Q 65 10, 75 20" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 95 -10 Q 95 10, 85 20" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 80 -10 L 80 20" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 80 -10 L 100 5" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 80 -10 L 60 5" stroke="white" stroke-width="2" opacity="0.8"/>
      <circle cx="100" cy="5" r="3" fill="white" opacity="0.8"/>
    </g>
    <circle cx="0" cy="50" r="25" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
    <ellipse cx="0" cy="50" rx="7" ry="9" fill="#A78BFA"/>
    <path d="M -15 70 Q -15 90, -5 100" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 15 70 Q 15 90, 5 100" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 0 70 L 0 100" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 0 70 L 25 85" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 0 70 L -25 85" stroke="white" stroke-width="2" opacity="0.8"/>
    <line x1="-80" y1="-30" x2="0" y2="50" stroke="white" stroke-width="2" opacity="0.3"/>
    <line x1="80" y1="-30" x2="0" y2="50" stroke="white" stroke-width="2" opacity="0.3"/>
  </g>
</svg>`).toString('base64')}`,

  // Статья 5: Карьера - Женщины в Data Science
  image5: `data:image/svg+xml;base64,${Buffer.from(`<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400">
  <defs>
    <linearGradient id="grad5" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#A78BFA"/>
    </linearGradient>
  </defs>
  <rect width="800" height="400" fill="url(#grad5)"/>
  <g transform="translate(400,200)">
    <circle cx="-150" cy="-100" r="3" fill="white" opacity="0.6"/>
    <circle cx="150" cy="-120" r="4" fill="white" opacity="0.6"/>
    <circle cx="120" cy="100" r="3" fill="white" opacity="0.6"/>
    <g>
      <circle cx="-100" cy="-20" r="24" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -124 -40 Q -124 -50, -100 -50 Q -76 -50, -76 -40 Q -76 -30, -100 -24" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="-100" cy="-20" rx="7" ry="9" fill="#8B5CF6"/>
      <path d="M -115 0 Q -115 20, -105 30" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -85 0 Q -85 20, -95 30" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -100 4 L -100 30" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -100 4 L -120 20" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M -100 4 L -80 20" stroke="white" stroke-width="2" opacity="0.8"/>
    </g>
    <g>
      <circle cx="100" cy="-20" r="24" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 76 -40 Q 76 -50, 100 -50 Q 124 -50, 124 -40 Q 124 -30, 100 -24" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
      <ellipse cx="100" cy="-20" rx="7" ry="9" fill="#8B5CF6"/>
      <path d="M 85 0 Q 85 20, 95 30" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 115 0 Q 115 20, 105 30" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 100 4 L 100 30" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 100 4 L 120 20" stroke="white" stroke-width="2" opacity="0.8"/>
      <path d="M 100 4 L 80 20" stroke="white" stroke-width="2" opacity="0.8"/>
    </g>
    <circle cx="0" cy="60" r="25" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M -25 40 Q -25 30, 0 30 Q 25 30, 25 40 Q 25 50, 0 56" fill="white" stroke="white" stroke-width="2" opacity="0.8"/>
    <ellipse cx="0" cy="60" rx="8" ry="10" fill="#8B5CF6"/>
    <path d="M -15 80 Q -15 100, -5 110" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 15 80 Q 15 100, 5 110" fill="none" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 0 80 L 0 110" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 0 80 L 25 100" stroke="white" stroke-width="2" opacity="0.8"/>
    <path d="M 0 80 L -25 100" stroke="white" stroke-width="2" opacity="0.8"/>
    <line x1="-100" y1="-20" x2="0" y2="60" stroke="white" stroke-width="2" opacity="0.3"/>
    <line x1="100" y1="-20" x2="0" y2="60" stroke="white" stroke-width="2" opacity="0.3"/>
  </g>
</svg>`).toString('base64')}`,
}
