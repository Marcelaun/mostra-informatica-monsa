/**
 * ===================================================================
 * MARVEL: BATALHA INFINITA - AVATARES VETORIAIS E RENDERIZAÇÃO
 * Cria ilustrações vetoriais SVG de alta fidelidade e sprites para Canvas.
 * ===================================================================
 */

const MarvelAvatars = {
  // 1. HOMEM DE FERRO (IRON MAN)
  getIronManSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="imGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#00f0ff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="imGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffd54f"/>
          <stop offset="50%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
        <linearGradient id="imRed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="60%" stop-color="#b91c1c"/>
          <stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
      </defs>
      <!-- Aura Glow -->
      <circle cx="60" cy="60" r="54" fill="url(#imGlow)" opacity="0.3"/>
      <!-- Capacete Vermelho -->
      <path d="M30 42 C30 22 42 14 60 14 C78 14 90 22 90 42 L88 78 C88 94 76 104 60 104 C44 104 32 94 32 78 Z" fill="url(#imRed)" stroke="#ff7376" stroke-width="2"/>
      <!-- Placa Frontal Dourada -->
      <path d="M42 34 L78 34 L82 62 L74 84 L60 92 L46 84 L38 62 Z" fill="url(#imGold)" stroke="#d97706" stroke-width="1.5"/>
      <!-- Entalhes da Bochecha -->
      <polygon points="38,64 46,78 40,82" fill="#78350f"/>
      <polygon points="82,64 74,78 80,82" fill="#78350f"/>
      <!-- Olhos Azuis Arc Reactor -->
      <polygon points="45,52 56,54 55,58 46,56" fill="#00f0ff" filter="drop-shadow(0 0 5px #00f0ff)"/>
      <polygon points="75,52 64,54 65,58 74,56" fill="#00f0ff" filter="drop-shadow(0 0 5px #00f0ff)"/>
      <!-- Boca / Queixo -->
      <rect x="52" y="80" width="16" height="3" rx="1.5" fill="#451a03"/>
    </svg>
  `,

  // 2. HOMEM-ARANHA (SPIDER-MAN)
  getSpiderManSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="spGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#ef4444" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="spRed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f87171"/>
          <stop offset="60%" stop-color="#dc2626"/>
          <stop offset="100%" stop-color="#991b1b"/>
        </linearGradient>
      </defs>
      <!-- Máscara Vermelha -->
      <path d="M32 46 C32 20 44 14 60 14 C76 14 88 20 88 46 C88 74 76 102 60 104 C44 102 32 74 32 46 Z" fill="url(#spRed)" stroke="#fca5a5" stroke-width="2"/>
      <!-- Linhas de Teia -->
      <path d="M60 14 L60 104 M32 46 C45 52 75 52 88 46 M34 68 C45 74 75 74 86 68 M40 86 C50 90 70 90 80 86" stroke="#262626" stroke-width="1.4" opacity="0.75"/>
      <path d="M42 24 L78 86 M78 24 L42 86" stroke="#262626" stroke-width="1.2" opacity="0.6"/>
      <!-- Olhos Grandes com Borda Negra Expressiva -->
      <!-- Olho Esquerdo -->
      <path d="M38 46 C46 44 56 50 56 60 C48 64 36 58 38 46 Z" fill="#ffffff" stroke="#111827" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Olho Direito -->
      <path d="M82 46 C74 44 64 50 64 60 C72 64 84 58 82 46 Z" fill="#ffffff" stroke="#111827" stroke-width="4.5" stroke-linejoin="round"/>
    </svg>
  `,

  // 3. THOR (DEUS DO TROVÃO)
  getThorSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="thGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="thSilver" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="50%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#thGlow)" opacity="0.3"/>
      <!-- Cabelo e Barba Dourada -->
      <path d="M30 45 C30 28 40 20 60 20 C80 20 90 28 90 45 L92 82 C92 98 80 104 60 104 C40 104 28 98 28 82 Z" fill="#f59e0b"/>
      <!-- Rosto -->
      <path d="M38 46 C38 35 48 30 60 30 C72 30 82 35 82 46 L80 72 C80 84 72 90 60 90 C48 90 40 84 40 72 Z" fill="#ffedd5"/>
      <!-- Barba -->
      <path d="M42 66 C48 86 72 86 78 66 C80 84 72 94 60 96 C48 94 40 84 42 66 Z" fill="#d97706"/>
      <!-- Asas do Elmo Asgardiano -->
      <path d="M26 40 C14 30 18 10 36 28 Z" fill="url(#thSilver)" stroke="#e2e8f0" stroke-width="1.5"/>
      <path d="M94 40 C106 30 102 10 84 28 Z" fill="url(#thSilver)" stroke="#e2e8f0" stroke-width="1.5"/>
      <!-- Capacete Asgardiano -->
      <path d="M34 38 C34 22 46 16 60 16 C74 16 86 22 86 38 L84 50 L60 44 L36 50 Z" fill="url(#thSilver)" stroke="#cbd5e1" stroke-width="2"/>
      <!-- Olhos Elétricos Relâmpago -->
      <ellipse cx="50" cy="54" rx="4" ry="2.5" fill="#38bdf8" filter="drop-shadow(0 0 6px #38bdf8)"/>
      <ellipse cx="70" cy="54" rx="4" ry="2.5" fill="#38bdf8" filter="drop-shadow(0 0 6px #38bdf8)"/>
    </svg>
  `,

  // 4. FEITICEIRA ESCARLATE (SCARLET WITCH)
  getScarletSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="swGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff0055" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#ff0055" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="swRed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ff2a6d"/>
          <stop offset="50%" stop-color="#b0003a"/>
          <stop offset="100%" stop-color="#59001b"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#swGlow)" opacity="0.35"/>
      <!-- Cabelo Castanho / Ruivo Ondulado -->
      <path d="M26 50 C24 24 38 16 60 16 C82 16 96 24 94 50 L96 90 C90 102 82 104 60 104 C38 104 30 102 24 90 Z" fill="#581c1c"/>
      <!-- Rosto -->
      <path d="M40 45 C40 34 49 30 60 30 C71 30 80 34 80 45 L78 72 C78 84 70 88 60 88 C50 88 42 84 42 72 Z" fill="#fed7aa"/>
      <!-- Tiara da Feiticeira (Wanda's Iconic Headdress) -->
      <path d="M30 44 L44 48 L60 26 L76 48 L90 44 L82 56 L60 48 L38 56 Z" fill="url(#swRed)" stroke="#ff7597" stroke-width="2"/>
      <!-- Olhos com Magia do Caos Rosa/Vermelho Neon -->
      <ellipse cx="51" cy="54" rx="4.5" ry="2.5" fill="#ff0055" filter="drop-shadow(0 0 7px #ff0055)"/>
      <ellipse cx="69" cy="54" rx="4.5" ry="2.5" fill="#ff0055" filter="drop-shadow(0 0 7px #ff0055)"/>
      <!-- Lábios Carmesim -->
      <path d="M54 74 Q60 77 66 74" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `,

  // 5. CAPITÃO AMÉRICA (CAPTAIN AMERICA)
  getCapSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="capGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#0284c7" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="capBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2563eb"/>
          <stop offset="60%" stop-color="#1d4ed8"/>
          <stop offset="100%" stop-color="#1e3a8a"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#capGlow)" opacity="0.3"/>
      <!-- Capacete Tático Azul -->
      <path d="M32 44 C32 24 44 18 60 18 C76 18 88 24 88 44 L86 70 L78 72 L78 86 L60 90 L42 86 L42 72 L34 70 Z" fill="url(#capBlue)" stroke="#60a5fa" stroke-width="2"/>
      <!-- Letra 'A' Prateada no Capacete -->
      <text x="60" y="44" font-family="'Outfit', sans-serif" font-weight="900" font-size="24" fill="#ffffff" text-anchor="middle" filter="drop-shadow(0 0 4px rgba(255,255,255,0.8))">A</text>
      <!-- Abertura do Rosto & Olhos -->
      <rect x="42" y="52" width="36" height="18" rx="4" fill="#fed7aa"/>
      <ellipse cx="50" cy="60" rx="3" ry="2" fill="#0284c7"/>
      <ellipse cx="70" cy="60" rx="3" ry="2" fill="#0284c7"/>
      <!-- Queixo com Alça do Capacete -->
      <path d="M42 76 L78 76 L74 88 L46 88 Z" fill="#92400e" opacity="0.8"/>
    </svg>
  `,

  // 6. THANOS & MANOPLA DO INFINITO (CHEFE FINAL)
  getThanosSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="thnPurple" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#9d00ff" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#3b0764" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="thnGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fde047"/>
          <stop offset="60%" stop-color="#ca8a04"/>
          <stop offset="100%" stop-color="#854d0e"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#thnPurple)" opacity="0.4"/>
      <!-- Cabeça Titã Púrpura -->
      <path d="M34 40 C34 20 46 16 60 16 C74 16 86 20 86 40 L86 78 C86 98 76 106 60 106 C44 106 34 98 34 78 Z" fill="#7e22ce" stroke="#a855f7" stroke-width="2"/>
      <!-- Capacete Cósmico Dourado -->
      <path d="M30 38 L60 20 L90 38 L84 56 L76 44 L60 48 L44 44 L36 56 Z" fill="url(#thnGold)" stroke="#facc15" stroke-width="2"/>
      <!-- Olhos Ferozes Brilhantes -->
      <polygon points="46,50 54,52 53,56 47,54" fill="#ff0055" filter="drop-shadow(0 0 6px #ff0055)"/>
      <polygon points="74,50 66,52 67,56 73,54" fill="#ff0055" filter="drop-shadow(0 0 6px #ff0055)"/>
      <!-- Queixo com Ranhuras Icônicas de Thanos -->
      <line x1="52" y1="82" x2="52" y2="100" stroke="#581c87" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="60" y1="80" x2="60" y2="102" stroke="#581c87" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="68" y1="82" x2="68" y2="100" stroke="#581c87" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `,

  // 7. HULK (GIGANTE ESMERALDA)
  getHulkSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hulkGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#22c55e" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#14532d" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="hulkGreen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#4ade80"/>
          <stop offset="50%" stop-color="#16a34a"/>
          <stop offset="100%" stop-color="#14532d"/>
        </linearGradient>
      </defs>
      <!-- Aura de Radiação Gama -->
      <circle cx="60" cy="60" r="54" fill="url(#hulkGlow)" opacity="0.4"/>
      <!-- Cabelo Preto Feroz -->
      <path d="M30 40 C30 20 42 12 60 12 C78 12 90 20 90 40 L88 48 L76 38 L68 46 L60 36 L52 46 L44 38 L32 48 Z" fill="#0f172a"/>
      <!-- Cabeça / Mandíbula Maciça Verde -->
      <path d="M26 44 C26 26 40 22 60 22 C80 22 94 26 94 44 L92 80 C92 98 78 106 60 106 C42 106 28 98 28 80 Z" fill="url(#hulkGreen)" stroke="#86efac" stroke-width="2"/>
      <!-- Sobrancelhas Furiosas -->
      <path d="M36 50 L54 58 L54 54 L38 46 Z" fill="#052e16"/>
      <path d="M84 50 L66 58 L66 54 L82 46 Z" fill="#052e16"/>
      <!-- Olhos Gama Brilhantes -->
      <polygon points="42,56 50,58 48,63 41,60" fill="#86efac" filter="drop-shadow(0 0 5px #4ade80)"/>
      <polygon points="78,56 70,58 72,63 79,60" fill="#86efac" filter="drop-shadow(0 0 5px #4ade80)"/>
      <!-- Nariz Feroz -->
      <path d="M56 66 L64 66 L60 62 Z" fill="#14532d"/>
      <!-- Dentes / Boca Rosnando -->
      <path d="M42 78 C50 74 70 74 78 78 C76 88 64 92 60 92 C56 92 44 88 42 78 Z" fill="#052e16"/>
      <rect x="48" y="78" width="24" height="4" rx="1" fill="#f8fafc"/>
    </svg>
  `,

  // 8. DOUTOR ESTRANHO (DOCTOR STRANGE)
  getDoctorStrangeSVG: (size = 120) => `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="dsGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="dsCloak" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#dc2626"/>
          <stop offset="70%" stop-color="#991b1b"/>
          <stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
      </defs>
      <!-- Mandalas Místicas Douradas de Fundo -->
      <circle cx="60" cy="60" r="54" fill="url(#dsGlow)" opacity="0.3"/>
      <circle cx="60" cy="60" r="48" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.6"/>
      <!-- Gola Alta Vermelha do Manto da Levitação -->
      <path d="M22 66 L30 22 L46 42 L60 48 L74 42 L90 22 L98 66 L86 86 L60 82 L34 86 Z" fill="url(#dsCloak)" stroke="#f87171" stroke-width="1.5"/>
      <!-- Cabelo com Costeletas Grisalhas -->
      <path d="M36 40 C36 24 46 16 60 16 C74 16 84 24 84 40 L84 56 C80 44 76 40 60 40 C44 40 40 44 36 56 Z" fill="#0f172a"/>
      <!-- Mechas Grisalhas nas Têmporas -->
      <path d="M36 42 C38 34 40 32 44 30 L42 46 Z" fill="#cbd5e1"/>
      <path d="M84 42 C82 34 80 32 76 30 L78 46 Z" fill="#cbd5e1"/>
      <!-- Rosto -->
      <path d="M42 44 C42 36 50 34 60 34 C70 34 78 36 78 44 L76 70 C76 80 68 86 60 86 C52 86 44 80 44 70 Z" fill="#fed7aa"/>
      <!-- Olhos Concentrados -->
      <ellipse cx="51" cy="52" rx="3" ry="2" fill="#0f172a"/>
      <ellipse cx="69" cy="52" rx="3" ry="2" fill="#0f172a"/>
      <!-- Cavaqueiro Fino / Barba -->
      <path d="M54 66 L66 66 L60 78 Z" fill="#1e293b"/>
      <!-- Olho de Agamotto no Peito (Amuleto com a Jóia do Tempo) -->
      <ellipse cx="60" cy="94" rx="12" ry="8" fill="#d97706" stroke="#fbbf24" stroke-width="2"/>
      <circle cx="60" cy="94" r="4" fill="#10b981" filter="drop-shadow(0 0 6px #10b981)"/>
    </svg>
  `,

  // =================================================================
  // RENDERIZADORES EM CANVAS 2D PARA O JOGO
  // =================================================================

  drawHeroOnCanvas: (ctx, x, y, heroId, angle, radius = 24, isDashing = false) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Efeito de rastro se estiver em dash
    if (isDashing) {
      ctx.shadowColor = '#00F0FF';
      ctx.shadowBlur = 20;
    }

    if (heroId === 'iron_man') {
      // Corpo / Armadura Vermelha
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();

      // Placa peitoral Dourada
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(4, 0, radius * 0.5, -Math.PI / 2, Math.PI / 2);
      ctx.fill();

      // Arc Reactor Brilhante
      ctx.fillStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(4, 0, 6, 0, Math.PI * 2);
      ctx.fill();

      // Canhão de Mão / Ombro
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(radius * 0.6, -radius * 0.7, 10, 5);
      ctx.fillRect(radius * 0.6, radius * 0.4, 10, 5);

    } else if (heroId === 'spiderman') {
      // Corpo Vermelho
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1d4ed8'; // Faixa azul Aranha
      ctx.stroke();

      // Símbolo da Aranha no centro
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Olhos grandes brancos
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.ellipse(radius * 0.4, -6, 6, 3.5, 0.4, 0, Math.PI * 2);
      ctx.ellipse(radius * 0.4, 6, 6, 3.5, -0.4, 0, Math.PI * 2);
      ctx.fill();

    } else if (heroId === 'thor') {
      // Capa Vermelha voando atrás
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(-radius * 0.8, -radius * 0.6);
      ctx.lineTo(-radius * 1.5, -radius * 0.8);
      ctx.lineTo(-radius * 1.5, radius * 0.8);
      ctx.lineTo(-radius * 0.8, radius * 0.6);
      ctx.closePath();
      ctx.fill();

      // Corpo com Armadura Prateada
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0284c7';
      ctx.stroke();

      // 6 Círculos da Armadura Asgardiana
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(-4, -6, 4, 0, Math.PI * 2);
      ctx.arc(-4, 6, 4, 0, Math.PI * 2);
      ctx.arc(4, -6, 4, 0, Math.PI * 2);
      ctx.arc(4, 6, 4, 0, Math.PI * 2);
      ctx.fill();

      // Mjolnir na mão direita
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(radius * 0.5, radius * 0.4, 14, 8);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(radius * 0.3, radius * 0.6, 6, 3);

      // Trovão / Olhos azuis divinos
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(8, 0, 4, 0, Math.PI * 2);
      ctx.fill();

    } else if (heroId === 'scarlet_witch') {
      // Aura de Caos Rosa/Vermelho
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#831843';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff0055';
      ctx.stroke();

      // Tiara Vermelha
      ctx.fillStyle = '#ff0055';
      ctx.beginPath();
      ctx.moveTo(radius * 0.7, -radius * 0.5);
      ctx.lineTo(radius * 0.9, 0);
      ctx.lineTo(radius * 0.7, radius * 0.5);
      ctx.closePath();
      ctx.fill();

      // Mãos com chamas de Caos
      ctx.fillStyle = '#ff2a6d';
      ctx.beginPath();
      ctx.arc(radius * 0.7, -radius * 0.7, 5, 0, Math.PI * 2);
      ctx.arc(radius * 0.7, radius * 0.7, 5, 0, Math.PI * 2);
      ctx.fill();

    } else if (heroId === 'cap') {
      // Corpo com Uniforme Azul Marinho
      ctx.fillStyle = '#1e40af';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ef4444';
      ctx.stroke();

      // Estrela no Peito
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(2, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      // Escudo Redondo de Vibranium no braço esquerdo
      ctx.save();
      ctx.translate(radius * 0.4, -radius * 0.6);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

    } else if (heroId === 'hulk') {
      // Corpo Maciço do Hulk Verde Titânico
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#4ade80';
      ctx.stroke();

      // Punhos Colossais Verdes nas Laterais
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(radius * 0.7, -radius * 0.8, 9, 0, Math.PI * 2);
      ctx.arc(radius * 0.7, radius * 0.8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cabelo Escuro e Olhos Ferozes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-radius * 0.2, 0, radius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Olhos Gama
      ctx.fillStyle = '#86efac';
      ctx.shadowColor = '#86efac';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(radius * 0.4, -4, 3, 0, Math.PI * 2);
      ctx.arc(radius * 0.4, 4, 3, 0, Math.PI * 2);
      ctx.fill();

    } else if (heroId === 'doctor_strange') {
      // Manto da Levitação Vermelho com Gola Alta
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#0f766e'; // Túnica Mística Verde-Azulada
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();

      // Capa Vermelha Atrás
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-radius * 0.5, 0, radius * 0.8, Math.PI / 2, -Math.PI / 2);
      ctx.fill();

      // Olho de Agamotto no Peito
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(2, 0, 4, 0, Math.PI * 2);
      ctx.fill();

      // Mandalas de Energia Eldritch nas Mãos (Círculos Rúnicos Místicos Giratórios)
      ctx.save();
      const timeNow = Date.now() * 0.005;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 8;

      // Mandala Mão Esquerda
      ctx.beginPath();
      ctx.arc(radius * 0.7, -radius * 0.6, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Mandala Mão Direita
      ctx.beginPath();
      ctx.arc(radius * 0.7, radius * 0.6, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  },

  // RENDERIZADOR DE INIMIGOS E CHEFES NO CANVAS
  drawEnemyOnCanvas: (ctx, enemy) => {
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(enemy.angle || 0);

    if (enemy.type === 'drone') {
      // Drones Ultron Prateados com Visor Vermelho
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();

      // Olho Ultron Brilhante
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(enemy.radius * 0.4, 0, 4, 0, Math.PI * 2);
      ctx.fill();

    } else if (enemy.type === 'chitauri') {
      // Soldado Chitauri Dourado / Cibernético
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#06b6d4';
      ctx.stroke();

      // Visor de Plasma Ciano
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 8;
      ctx.fillRect(enemy.radius * 0.3, -4, 8, 8);

    } else if (enemy.type === 'symbiote') {
      // Gosma Simbionte Preta / Roxa com espinhos
      ctx.fillStyle = '#0f172a';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#9333ea';
      ctx.stroke();

      // Olhos brancos esbugalhados estilo Venom
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(enemy.radius * 0.4, -5, 5, 2.5, 0.4, 0, Math.PI * 2);
      ctx.ellipse(enemy.radius * 0.4, 5, 5, 2.5, -0.4, 0, Math.PI * 2);
      ctx.fill();

    } else if (enemy.type === 'boss_thanos') {
      // Thanos Imponente (Titã Louco)
      ctx.shadowColor = '#9333ea';
      ctx.shadowBlur = 24;

      // Corpo Púrpura
      ctx.fillStyle = '#6b21a8';
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#eab308';
      ctx.stroke();

      // Armadura Dourada nos Ombros
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-enemy.radius * 0.7, -enemy.radius * 0.9, 18, enemy.radius * 1.8);

      // Manopla do Infinito Dourada com Jóias
      ctx.save();
      ctx.translate(enemy.radius * 0.6, enemy.radius * 0.3);
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      // 6 Jóias do Infinito Brilhantes na Manopla
      const gems = ['#a855f7', '#3b82f6', '#ef4444', '#f97316', '#22c55e', '#eab308'];
      gems.forEach((color, idx) => {
        const ga = (idx / 6) * Math.PI * 2;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(Math.cos(ga) * 9, Math.sin(ga) * 9, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Olhos Ferozes de Thanos
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(enemy.radius * 0.5, -6, 4, 0, Math.PI * 2);
      ctx.arc(enemy.radius * 0.5, 6, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
};
