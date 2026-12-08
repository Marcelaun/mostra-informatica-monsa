/**
 * Greyce Kelly - Haute Couture & Royal Glamour
 * High-Precision SVG Avatar Engine
 * Renders layered vector art with dynamic colors, shading and accessories.
 */

class AvatarEngine {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.svgWidth = 500;
    this.svgHeight = 820;
  }

  // Helper to adjust color brightness
  adjustBrightness(hex, percent) {
    let num = parseInt(hex.replace('#', ''), 16);
    let r = (num >> 16) + Math.round(255 * (percent / 100));
    let g = ((num >> 8) & 0x00ff) + Math.round(255 * (percent / 100));
    let b = (num & 0x0000ff) + Math.round(255 * (percent / 100));
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  render(state) {
    if (!this.container) return;

    const skin = GAME_DATA.skinTones.find(s => s.id === state.skinTone) || GAME_DATA.skinTones[0];
    const hair = GAME_DATA.hairColors.find(h => h.id === state.hairColor) || GAME_DATA.hairColors[0];
    const eyes = GAME_DATA.eyeColors.find(e => e.id === state.eyeColor) || GAME_DATA.eyeColors[0];
    const lips = GAME_DATA.lipsticks.find(l => l.id === state.lipstick) || GAME_DATA.lipsticks[0];
    const shadow = GAME_DATA.eyeshadows.find(s => s.id === state.eyeshadow) || GAME_DATA.eyeshadows[0];

    const dressColor = state.dressColor || '#D4AF37';
    const dressHighlight = this.adjustBrightness(dressColor, 28);
    const dressShadow = this.adjustBrightness(dressColor, -35);

    const svg = `
      <svg id="gk-avatar-svg" viewBox="0 0 ${this.svgWidth} ${this.svgHeight}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Gradients for Skin -->
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${skin.shadow}" />
            <stop offset="30%" stop-color="${skin.hex}" />
            <stop offset="70%" stop-color="${skin.hex}" />
            <stop offset="100%" stop-color="${skin.shadow}" />
          </linearGradient>

          <radialGradient id="faceGrad" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stop-color="${skin.hex}" />
            <stop offset="85%" stop-color="${skin.hex}" />
            <stop offset="100%" stop-color="${skin.shadow}" />
          </radialGradient>

          <!-- Gradients for Hair -->
          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${hair.highlight}" />
            <stop offset="45%" stop-color="${hair.base}" />
            <stop offset="100%" stop-color="${hair.shade}" />
          </linearGradient>

          <!-- Dress Custom Material Gradients -->
          <linearGradient id="dressSilkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${dressHighlight}" />
            <stop offset="40%" stop-color="${dressColor}" />
            <stop offset="80%" stop-color="${dressColor}" />
            <stop offset="100%" stop-color="${dressShadow}" />
          </linearGradient>

          <linearGradient id="dressPleatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${dressShadow}" />
            <stop offset="25%" stop-color="${dressHighlight}" />
            <stop offset="50%" stop-color="${dressColor}" />
            <stop offset="75%" stop-color="${dressHighlight}" />
            <stop offset="100%" stop-color="${dressShadow}" />
          </linearGradient>

          <!-- Gold Jewelry Shimmer -->
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFF2B2" />
            <stop offset="50%" stop-color="#D4AF37" />
            <stop offset="100%" stop-color="#9A7718" />
          </linearGradient>

          <!-- Pearl Gradient -->
          <radialGradient id="pearlGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="65%" stop-color="#F2EDE4" />
            <stop offset="100%" stop-color="#C7BDB1" />
          </radialGradient>

          <!-- Diamond Glimmer -->
          <radialGradient id="diamondGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="50%" stop-color="#E2F2FF" />
            <stop offset="100%" stop-color="#8BBEE8" />
          </radialGradient>

          <!-- Filters -->
          <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="rgba(0,0,0,0.3)" />
          </filter>
          <filter id="jewelryGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="glow" />
            <feComposite in="SourceGraphic" in2="glow" operator="over" />
          </filter>
        </defs>

        <!-- 1. Ambient Floor Pedestal Shadow -->
        <ellipse cx="250" cy="790" rx="140" ry="14" fill="rgba(10, 10, 15, 0.45)" filter="url(#softShadow)" />

        <!-- 2. HAIR: BACK LAYER (Falls behind shoulders) -->
        <g id="layer-hair-back">
          ${this.getHairBackSVG(state.hairstyle, hair)}
        </g>

        <!-- 3. STOLE / CAPE: BACK LAYER -->
        <g id="layer-stole-back">
          ${this.getStoleBackSVG(state.stole)}
        </g>

        <!-- 4. LEGS & BODY BASE -->
        <g id="layer-body">
          ${this.getBodyBaseSVG(skin, state)}
        </g>

        <!-- 5. SHOES & FOOTWEAR -->
        <g id="layer-shoes">
          ${this.getShoesSVG(state.shoe, state.outfit)}
        </g>

        <!-- 6. OUTFIT / MAIN DRESS -->
        <g id="layer-outfit" filter="url(#softShadow)">
          ${this.getOutfitSVG(state.outfit, dressColor, dressHighlight, dressShadow, state)}
        </g>

        <!-- 7. GLOVES & ARMS OVERLAY -->
        <g id="layer-gloves">
          ${this.getGlovesSVG(state.gloves, skin)}
        </g>

        <!-- 8. NECK JEWELRY -->
        <g id="layer-neck-jewelry" filter="url(#jewelryGlow)">
          ${this.getNeckJewelrySVG(state.jewelryNeck)}
        </g>

        <!-- 9. STOLE / CAPE: FRONT LAYER -->
        <g id="layer-stole-front" filter="url(#softShadow)">
          ${this.getStoleFrontSVG(state.stole)}
        </g>

        <!-- 10. FACE DETAILS (Eyes, Brows, Blush, Lips) -->
        <g id="layer-face">
          ${this.getFaceFeaturesSVG(skin, eyes, lips, shadow, state)}
        </g>

        <!-- 11. HAIR: FRONT LAYER -->
        <g id="layer-hair-front">
          ${this.getHairFrontSVG(state.hairstyle, hair)}
        </g>

        <!-- 12. HEAD JEWELRY & TIARAS -->
        <g id="layer-head-jewelry" filter="url(#jewelryGlow)">
          ${this.getHeadJewelrySVG(state.jewelryHead)}
        </g>

        <!-- 13. EYEWEAR (Sunglasses) -->
        <g id="layer-eyewear">
          ${this.getEyewearSVG(state.eyewear)}
        </g>

        <!-- 14. BAGS & ACCESSORIES (In Hand) -->
        <g id="layer-bags" filter="url(#softShadow)">
          ${this.getBagSVG(state.bag)}
        </g>

        <!-- 15. SPARKLE ACCENTS -->
        <g id="layer-sparkles">
          ${this.getSparklesSVG()}
        </g>
      </svg>
    `;

    this.container.innerHTML = svg;
  }

  // --- Hair Back ---
  getHairBackSVG(hairstyleId, hair) {
    switch (hairstyleId) {
      case 'hollywood_waves':
        return `
          <!-- Cascading Hollywood Waves Behind Shoulder -->
          <path d="M 205 130 C 180 180 170 260 175 340 C 180 390 205 410 215 410 C 220 410 215 350 220 300 C 225 240 230 180 235 150 Z" fill="url(#hairGrad)" />
          <path d="M 295 130 C 320 180 330 250 325 330 C 320 380 305 400 295 400 C 290 400 295 350 290 290 C 285 240 275 180 265 150 Z" fill="url(#hairGrad)" />
        `;
      case 'glam_ponytail':
        return `
          <!-- Long High Ponytail Cascading Down -->
          <path d="M 270 100 C 315 110 355 170 350 290 C 345 380 310 440 300 450 C 295 440 330 380 330 280 C 330 180 290 125 260 115 Z" fill="url(#hairGrad)" />
        `;
      case 'half_up_romantic':
        return `
          <!-- Flowing Romantic Length -->
          <path d="M 195 140 C 160 210 155 310 165 390 C 170 430 190 450 200 445 C 190 400 180 320 195 240 C 205 180 215 150 220 140 Z" fill="url(#hairGrad)" />
          <path d="M 305 140 C 340 210 345 310 335 390 C 330 430 310 450 300 445 C 310 400 320 320 305 240 C 295 180 285 150 280 140 Z" fill="url(#hairGrad)" />
          <path d="M 210 200 C 210 300 215 420 250 460 C 285 420 290 300 290 200 Z" fill="${hair.shade}" opacity="0.8" />
        `;
      default:
        return '';
    }
  }

  // --- Stole Back ---
  getStoleBackSVG(stoleId) {
    if (stoleId === 'royal_velvet_cape') {
      return `
        <path d="M 180 210 C 150 280 130 500 120 720 C 180 740 320 740 380 720 C 370 500 350 280 320 210 Z" fill="#6A1020" />
        <path d="M 120 720 C 180 745 320 745 380 720 C 375 735 125 735 120 720 Z" fill="#FAF5E8" stroke="#D4AF37" stroke-width="2" />
      `;
    }
    return '';
  }

  // --- Body Base ---
  getBodyBaseSVG(skin, state) {
    return `
      <!-- Neck & Clavicle Base -->
      <path d="M 233 165 C 232 185 230 205 220 218 C 235 225 265 225 280 218 C 270 205 268 185 267 165 Z" fill="url(#skinGrad)" />
      
      <!-- Clavicle / Collarbone Subtle Shading -->
      <path d="M 223 218 Q 238 223 250 221 Q 262 223 277 218" stroke="${skin.shadow}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6" />

      <!-- Shoulders & Upper Chest -->
      <path d="M 220 218 C 190 224 165 236 155 260 C 150 275 155 310 162 360 C 168 395 174 415 175 440 C 176 448 185 450 188 440 C 188 410 182 360 178 300 C 185 280 200 270 215 265 C 230 260 270 260 285 265 C 300 270 315 280 322 300 C 318 360 312 410 312 440 C 315 450 324 448 325 440 C 326 415 332 395 338 360 C 345 310 350 275 345 260 C 335 236 310 224 280 218 Z" fill="url(#skinGrad)" />

      <!-- Torso & Waist (Hourglass) -->
      <path d="M 205 265 C 195 285 192 315 208 340 C 220 358 228 365 228 375 L 272 375 C 272 365 280 358 292 340 C 308 315 305 285 295 265 Z" fill="url(#skinGrad)" />

      <!-- Legs (Graceful High Fashion Silhouette) -->
      <!-- Left Leg (Front / Primary Stance) -->
      <path d="M 222 375 C 215 430 212 500 218 570 C 221 610 222 660 220 720 C 220 735 226 745 234 745 C 240 745 244 735 242 720 C 244 660 248 610 245 570 C 242 500 245 430 250 375 Z" fill="url(#skinGrad)" />
      
      <!-- Right Leg (Slightly Angled Posed Stance) -->
      <path d="M 252 375 C 255 430 258 500 265 570 C 268 610 272 660 274 720 C 275 735 282 745 288 745 C 294 745 296 735 294 720 C 290 660 286 610 282 570 C 278 500 275 430 278 375 Z" fill="url(#skinGrad)" />

      <!-- Left Hand (Gracefully posed near hip/clutch) -->
      <g id="left-hand">
        <path d="M 174 435 C 172 448 168 465 170 478 C 171 484 175 487 180 484 C 183 480 185 468 186 450 C 187 442 186 438 184 435 Z" fill="${skin.hex}" stroke="${skin.shadow}" stroke-width="0.7" />
        <ellipse cx="172" cy="477" rx="2" ry="6" fill="${skin.shadow}" opacity="0.3" transform="rotate(-15 172 477)" />
      </g>

      <!-- Right Hand (Delicately resting along gown silhouette) -->
      <g id="right-hand">
        <path d="M 326 435 C 328 448 332 465 330 478 C 329 484 325 487 320 484 C 317 480 315 468 314 450 C 313 442 314 438 316 435 Z" fill="${skin.hex}" stroke="${skin.shadow}" stroke-width="0.7" />
        <ellipse cx="328" cy="477" rx="2" ry="6" fill="${skin.shadow}" opacity="0.3" transform="rotate(15 328 477)" />
      </g>

      <!-- Head & Jawline -->
      <path d="M 215 110 C 215 70 285 70 285 110 C 285 145 268 178 250 178 C 232 178 215 145 215 110 Z" fill="url(#faceGrad)" />
      
      <!-- Ears with delicate pearl stud base -->
      <path d="M 216 112 C 210 115 210 128 216 132 Z" fill="${skin.hex}" stroke="${skin.shadow}" stroke-width="0.8" />
      <path d="M 284 112 C 290 115 290 128 284 132 Z" fill="${skin.hex}" stroke="${skin.shadow}" stroke-width="0.8" />
    `;
  }

  // --- Shoes ---
  getShoesSVG(shoeId, outfitId) {
    // If it's a floor-length ballgown, shoes peek out subtly at the bottom
    const shoe = GAME_DATA.shoes.find(s => s.id === shoeId) || GAME_DATA.shoes[0];
    const isFloorGown = outfitId === 'gala_imperial' || outfitId === 'royal_lace_wedding';

    if (shoe.id === 'crystal_stiletto') {
      return `
        <!-- Left Stiletto -->
        <g transform="translate(216, 730)">
          <!-- Heel -->
          <line x1="8" y1="12" x2="6" y2="46" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round" />
          <!-- Sole & Pointed Toe -->
          <path d="M 6 12 C 10 15 15 26 18 34 C 20 40 22 45 26 46 C 24 48 14 48 8 36 C 5 28 6 16 6 12 Z" fill="url(#goldGrad)" />
          <!-- Crystal Pavé Sparkle -->
          <circle cx="16" cy="36" r="1.5" fill="#FFF" />
          <circle cx="21" cy="42" r="1.5" fill="#FFF" />
        </g>
        <!-- Right Stiletto -->
        <g transform="translate(270, 730)">
          <line x1="8" y1="12" x2="6" y2="46" stroke="#D4AF37" stroke-width="2.5" stroke-linecap="round" />
          <path d="M 6 12 C 10 15 15 26 18 34 C 20 40 22 45 26 46 C 24 48 14 48 8 36 C 5 28 6 16 6 12 Z" fill="url(#goldGrad)" />
          <circle cx="16" cy="36" r="1.5" fill="#FFF" />
          <circle cx="21" cy="42" r="1.5" fill="#FFF" />
        </g>
      `;
    } else if (shoe.id === 'strappy_heel') {
      return `
        <g transform="translate(216, 730)">
          <line x1="8" y1="12" x2="6" y2="46" stroke="${shoe.color}" stroke-width="2" />
          <!-- Straps crossing ankle -->
          <line x1="4" y1="14" x2="20" y2="18" stroke="${shoe.color}" stroke-width="1.8" />
          <line x1="20" y1="14" x2="4" y2="22" stroke="${shoe.color}" stroke-width="1.8" />
          <path d="M 6 24 C 12 28 18 36 24 46 C 20 47 12 46 8 38 Z" fill="${shoe.color}" />
          <circle cx="12" cy="18" r="1.8" fill="#D4AF37" />
        </g>
        <g transform="translate(270, 730)">
          <line x1="8" y1="12" x2="6" y2="46" stroke="${shoe.color}" stroke-width="2" />
          <line x1="4" y1="14" x2="20" y2="18" stroke="${shoe.color}" stroke-width="1.8" />
          <line x1="20" y1="14" x2="4" y2="22" stroke="${shoe.color}" stroke-width="1.8" />
          <path d="M 6 24 C 12 28 18 36 24 46 C 20 47 12 46 8 38 Z" fill="${shoe.color}" />
          <circle cx="12" cy="18" r="1.8" fill="#D4AF37" />
        </g>
      `;
    } else {
      // Classic satin pump
      return `
        <g transform="translate(216, 732)">
          <line x1="6" y1="10" x2="5" y2="44" stroke="${shoe.color}" stroke-width="3" stroke-linecap="round" />
          <path d="M 5 10 C 9 14 14 26 17 34 C 19 39 22 43 25 44 C 23 46 14 46 7 35 C 5 28 5 14 5 10 Z" fill="${shoe.color}" />
          <path d="M 12 26 C 14 30 17 38 22 43" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" fill="none" />
        </g>
        <g transform="translate(270, 732)">
          <line x1="6" y1="10" x2="5" y2="44" stroke="${shoe.color}" stroke-width="3" stroke-linecap="round" />
          <path d="M 5 10 C 9 14 14 26 17 34 C 19 39 22 43 25 44 C 23 46 14 46 7 35 C 5 28 5 14 5 10 Z" fill="${shoe.color}" />
          <path d="M 12 26 C 14 30 17 38 22 43" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" fill="none" />
        </g>
      `;
    }
  }

  // --- Outfits ---
  getOutfitSVG(outfitId, color, highlight, shadow, state) {
    switch (outfitId) {
      case 'gala_imperial':
        return `
          <!-- Gala Imperial: Corseted Sweetheart Bodice & Flowing Satin Ballroom Skirt -->
          <g id="outfit-gala-imperial">
            <!-- Grand Pleated Ballroom Skirt -->
            <path d="M 215 330 C 195 380 150 510 110 740 C 160 765 340 765 390 740 C 350 510 305 380 285 330 Z" fill="url(#dressSilkGrad)" />
            
            <!-- Voluminous Folds & Drape Highlights -->
            <path d="M 215 330 C 190 420 160 560 145 745 C 170 758 200 760 215 758 C 210 560 220 420 225 332 Z" fill="url(#dressPleatGrad)" opacity="0.6" />
            <path d="M 285 330 C 310 420 340 560 355 745 C 330 758 300 760 285 758 C 290 560 280 420 275 332 Z" fill="url(#dressPleatGrad)" opacity="0.6" />
            <path d="M 245 332 C 240 430 238 580 240 762 C 255 763 260 763 260 762 C 262 580 260 430 255 332 Z" fill="${highlight}" opacity="0.4" />

            <!-- Golden Scalloped Hem Trim -->
            <path d="M 110 740 C 160 765 340 765 390 740" stroke="url(#goldGrad)" stroke-width="5" stroke-dasharray="10 4" fill="none" />
            <path d="M 115 735 C 165 760 335 760 385 735" stroke="url(#goldGrad)" stroke-width="1.8" fill="none" opacity="0.8" />

            <!-- Corseted Sweetheart Bodice -->
            <path d="M 205 260 C 218 250 234 262 250 255 C 266 262 282 250 295 260 C 298 285 292 315 285 335 C 265 340 235 340 215 335 C 208 315 202 285 205 260 Z" fill="url(#dressSilkGrad)" stroke="${shadow}" stroke-width="1.2" />
            
            <!-- Corset Boning Lines & Filigree Embroidery -->
            <path d="M 250 255 L 250 338" stroke="url(#goldGrad)" stroke-width="1.8" />
            <path d="M 230 260 L 232 336" stroke="url(#goldGrad)" stroke-width="1.2" opacity="0.8" />
            <path d="M 270 260 L 268 336" stroke="url(#goldGrad)" stroke-width="1.2" opacity="0.8" />

            <!-- Golden Belt / Waistband with Jewel -->
            <path d="M 214 330 C 235 336 265 336 286 330 L 285 338 C 265 344 235 344 215 338 Z" fill="url(#goldGrad)" />
            <circle cx="250" cy="336" r="4.5" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="1.5" />
          </g>
        `;

      case 'royal_lace_wedding':
        return `
          <!-- Royal Lace Wedding / Grace Historic Gown -->
          <g id="outfit-royal-wedding">
            <!-- Majestic Cathedral Skirt -->
            <path d="M 218 330 C 190 380 145 520 100 745 C 150 770 350 770 400 745 C 355 520 310 380 282 330 Z" fill="#FDFCFA" stroke="#E2DCD4" stroke-width="1" />
            
            <!-- Lace Overlay Patterns on Skirt -->
            <path d="M 100 745 C 150 770 350 770 400 745" stroke="#D8CFC2" stroke-width="8" stroke-dasharray="14 6" fill="none" />
            <path d="M 120 720 C 160 745 340 745 380 720" stroke="#E5DEC8" stroke-width="3" stroke-dasharray="8 4" fill="none" opacity="0.7" />

            <!-- Pleat Shadows -->
            <path d="M 218 330 C 195 430 160 580 140 750" stroke="#EAE4DA" stroke-width="6" fill="none" opacity="0.8" />
            <path d="M 282 330 C 305 430 340 580 360 750" stroke="#EAE4DA" stroke-width="6" fill="none" opacity="0.8" />
            <path d="M 250 330 L 250 765" stroke="#FAF7F2" stroke-width="8" fill="none" />

            <!-- Fitted Cummerbund Waistband in Silk Faille -->
            <path d="M 218 318 C 235 324 265 324 282 318 L 283 336 C 265 342 235 342 217 336 Z" fill="#F4EFE6" stroke="#D8D0C2" stroke-width="1" />
            <line x1="220" y1="324" x2="280" y2="324" stroke="#E5DED0" stroke-width="1" />
            <line x1="219" y1="330" x2="281" y2="330" stroke="#E5DED0" stroke-width="1" />

            <!-- Sweetheart Under-Bodice -->
            <path d="M 216 265 C 228 258 240 266 250 262 C 260 266 272 258 284 265 L 282 318 C 265 324 235 324 218 318 Z" fill="#FDFCFA" />

            <!-- Sheer High-Neck Illusion Lace (Alençon Lace) -->
            <path d="M 230 205 C 235 208 265 208 270 205 L 285 220 C 310 225 325 240 335 260 L 320 300 L 285 265 L 282 318 L 218 318 L 215 265 L 180 300 L 165 260 C 175 240 190 225 215 220 Z" fill="rgba(255, 255, 255, 0.45)" stroke="#DCD6CA" stroke-width="1" stroke-dasharray="3 3" />

            <!-- High Lace Mandarin Collar -->
            <path d="M 232 198 C 240 196 260 196 268 198 L 270 210 C 260 212 240 212 230 210 Z" fill="#F9F6F0" stroke="#D4AF37" stroke-width="0.8" />

            <!-- Long Sheer Lace Sleeves to Wrists -->
            <path d="M 165 260 C 158 290 162 360 174 435 L 184 435 C 178 360 180 290 185 260 Z" fill="rgba(255, 255, 255, 0.4)" stroke="#DDD6C9" stroke-width="1" stroke-dasharray="2 3" />
            <path d="M 335 260 C 342 290 338 360 326 435 L 316 435 C 322 360 320 290 315 260 Z" fill="rgba(255, 255, 255, 0.4)" stroke="#DDD6C9" stroke-width="1" stroke-dasharray="2 3" />
            
            <!-- Tiny Covered Buttons down the Front -->
            ${[222, 234, 246, 258, 270, 282, 294, 306].map(y => `<circle cx="250" cy="${y}" r="2" fill="#FFFFFF" stroke="#D0C8B8" stroke-width="0.7" />`).join('')}
          </g>
        `;

      case 'cannes_siren':
        return `
          <!-- Cannes Siren: Plunging Red Carpet Gown with High Leg Slit -->
          <g id="outfit-cannes-siren">
            <!-- Mermaid Skirt with Left Leg High Slit -->
            <path d="M 218 335 C 205 380 210 440 205 500 C 202 540 190 620 155 750 C 210 765 260 765 290 755 C 285 710 270 650 262 550 C 260 480 265 420 255 375 L 282 335 Z" fill="url(#dressSilkGrad)" />
            
            <!-- Thigh Slit Opening exposing the leg gracefully -->
            <path d="M 215 420 C 225 470 235 540 238 650 L 210 650 C 208 550 205 480 215 420 Z" fill="none" stroke="${shadow}" stroke-width="1.5" />

            <!-- Flared Train hemline -->
            <path d="M 155 750 C 190 765 310 765 350 745 C 330 670 300 590 282 520 C 275 440 285 380 282 335" fill="none" stroke="${shadow}" stroke-width="1.2" />

            <!-- Fitted Plunging Halter Bodice -->
            <path d="M 210 265 C 220 255 235 275 242 300 L 246 335 L 218 335 C 210 310 206 285 210 265 Z" fill="url(#dressSilkGrad)" stroke="${shadow}" stroke-width="1" />
            <path d="M 290 265 C 280 255 265 275 258 300 L 254 335 L 282 335 C 290 310 294 285 290 265 Z" fill="url(#dressSilkGrad)" stroke="${shadow}" stroke-width="1" />

            <!-- Halter Straps behind Neck -->
            <path d="M 226 220 C 220 238 212 255 210 265 L 222 265 C 226 255 234 238 238 220 Z" fill="${color}" />
            <path d="M 274 220 C 280 238 288 255 290 265 L 278 265 C 274 255 266 238 262 220 Z" fill="${color}" />

            <!-- Crystal Brooch at Center Plunge -->
            <circle cx="250" cy="305" r="4.5" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="1.5" />
          </g>
        `;

      case 'bateau_evening':
        return `
          <!-- Little Black / Audrey-Grace Haute Joaillerie Sheath Dress -->
          <g id="outfit-bateau-evening">
            <!-- Classic Pencil Sheath Skirt to Calf -->
            <path d="M 218 330 C 210 380 212 450 216 520 C 218 580 215 650 212 680 L 288 680 C 285 650 282 580 284 520 C 288 450 290 380 282 330 Z" fill="url(#dressSilkGrad)" stroke="${shadow}" stroke-width="1" />
            
            <!-- Satin Side Slit for mobility -->
            <line x1="214" y1="630" x2="212" y2="680" stroke="#444" stroke-width="2" />

            <!-- Bateau / Boat Neck Fitted Bodice (Grace Kelly signature) -->
            <path d="M 198 238 C 220 248 280 248 302 238 L 306 265 C 300 290 292 315 282 332 C 265 336 235 336 218 332 C 208 315 200 290 194 265 Z" fill="url(#dressSilkGrad)" stroke="${shadow}" stroke-width="1" />

            <!-- Cinched Silk Waist Ribbon -->
            <rect x="216" y="324" width="68" height="12" rx="3" fill="#0D0D11" stroke="#333" stroke-width="1" />
            <rect x="245" y="323" width="10" height="14" rx="2" fill="url(#goldGrad)" />
          </g>
        `;

      case 'couture_power_suit':
        return `
          <!-- Haute Couture Ivory Power Suit (Tailleur) -->
          <g id="outfit-power-suit">
            <!-- Tailored Cigarette Trousers -->
            <path d="M 218 350 C 215 420 212 520 216 620 L 218 725 L 244 725 L 246 620 C 248 520 248 430 250 375 L 250 375 C 252 430 252 520 254 620 L 256 725 L 282 725 L 284 620 C 288 520 285 420 282 350 Z" fill="#FDFCFA" stroke="#DCD6CA" stroke-width="1" />
            <!-- Trouser Creases -->
            <line x1="231" y1="390" x2="231" y2="720" stroke="#E6E0D4" stroke-width="1.2" />
            <line x1="269" y1="390" x2="269" y2="720" stroke="#E6E0D4" stroke-width="1.2" />

            <!-- Double-Breasted Tailored Jacket -->
            <path d="M 188 230 C 205 234 220 240 230 250 L 235 375 L 265 375 L 270 250 C 280 240 295 234 312 230 L 320 285 L 298 385 C 275 390 225 390 202 385 L 180 285 Z" fill="#FAF8F5" stroke="#D2CBC0" stroke-width="1.2" />
            
            <!-- Silk Shawl Lapels (Colar em Cetim) -->
            <path d="M 210 232 L 236 295 L 250 335 L 232 335 L 210 270 Z" fill="#FFFFFF" stroke="#D8D2C5" stroke-width="1" />
            <path d="M 290 232 L 264 295 L 250 335 L 268 335 L 290 270 Z" fill="#FFFFFF" stroke="#D8D2C5" stroke-width="1" />

            <!-- Inner Silk Cami / Camisole Lace Trim -->
            <path d="M 240 250 L 250 270 L 260 250 Z" fill="#F4EFEA" stroke="#D4AF37" stroke-width="1" />

            <!-- Golden Embossed Double Buttons -->
            <circle cx="242" cy="315" r="3.2" fill="url(#goldGrad)" stroke="#A68322" stroke-width="0.8" />
            <circle cx="258" cy="315" r="3.2" fill="url(#goldGrad)" stroke="#A68322" stroke-width="0.8" />
            <circle cx="242" cy="342" r="3.2" fill="url(#goldGrad)" stroke="#A68322" stroke-width="0.8" />
            <circle cx="258" cy="342" r="3.2" fill="url(#goldGrad)" stroke="#A68322" stroke-width="0.8" />
          </g>
        `;

      case 'riviera_noir':
        return `
          <!-- Riviera Noir: Dramatic Black Velvet Column Gown with Golden Diamond Edge -->
          <g id="outfit-riviera-noir">
            <!-- Sleek Velvet Skirt with Sculpted Train & Slit -->
            <path d="M 216 332 C 205 380 208 440 202 510 C 198 560 188 640 160 750 C 210 765 270 765 300 755 C 295 710 275 640 268 550 C 265 480 268 420 258 375 L 284 332 Z" fill="#141318" />
            
            <!-- High Slit with Gold Piping -->
            <path d="M 215 410 C 225 460 236 530 238 650" fill="none" stroke="url(#goldGrad)" stroke-width="1.8" />
            <path d="M 160 750 C 190 765 310 765 350 745 C 330 670 300 590 284 520 C 275 440 285 380 284 332" fill="none" stroke="rgba(212, 175, 55, 0.4)" stroke-width="1.2" />

            <!-- Corseted Velvet Bodice with Diamond Straps -->
            <path d="M 212 260 C 224 250 238 262 250 255 C 262 262 276 250 288 260 L 284 332 C 265 338 235 338 216 332 Z" fill="#18171F" stroke="#25242E" stroke-width="1.2" />
            
            <!-- Diamond Shoulder Straps -->
            <path d="M 212 260 L 222 220" stroke="url(#diamondGrad)" stroke-width="2.5" stroke-dasharray="3 2" fill="none" />
            <path d="M 288 260 L 278 220" stroke="url(#diamondGrad)" stroke-width="2.5" stroke-dasharray="3 2" fill="none" />

            <!-- Golden Waist Filigree Belt with Central Black Onyx -->
            <path d="M 215 328 C 235 334 265 334 285 328 L 284 334 C 265 340 235 340 215 334 Z" fill="url(#goldGrad)" />
            <circle cx="250" cy="334" r="4" fill="#0D0C10" stroke="url(#goldGrad)" stroke-width="1.5" />
          </g>
        `;

      case 'rose_ball_gala':
        return `
          <!-- Rose Ball Gala: Tiered Rose Tulle Gown with Gold Rose Embroidery -->
          <g id="outfit-rose-ball-gala">
            <!-- Cascading Flounced Ballroom Skirt -->
            <path d="M 214 330 C 190 380 145 500 100 740 C 160 768 340 768 400 740 C 355 500 310 380 286 330 Z" fill="url(#dressSilkGrad)" />
            
            <!-- Tier 1 Scallop Over-skirt -->
            <path d="M 170 470 Q 250 510 330 470 C 320 540 340 600 360 620 C 310 650 190 650 140 620 C 160 600 180 540 170 470 Z" fill="url(#dressPleatGrad)" opacity="0.85" stroke="url(#goldGrad)" stroke-width="1" />
            
            <!-- Tier 2 Lower Scallops -->
            <path d="M 125 640 Q 250 680 375 640 C 385 680 395 720 400 740 C 340 768 160 768 100 740 C 105 720 115 680 125 640 Z" fill="url(#dressSilkGrad)" opacity="0.9" />

            <!-- Rose Filigree Details along the hem -->
            ${[130, 180, 230, 270, 320, 370].map(x => `
              <circle cx="${x}" cy="735" r="4.5" fill="#E8A598" stroke="url(#goldGrad)" stroke-width="1" />
              <circle cx="${x}" cy="735" r="2" fill="#FAF7F2" />
            `).join('')}

            <!-- Fitted Off-Shoulder Rose Bodice -->
            <path d="M 195 245 C 225 255 275 255 305 245 C 310 260 295 275 285 275 C 265 278 235 278 215 275 C 205 275 190 260 195 245 Z" fill="url(#dressPleatGrad)" stroke="url(#goldGrad)" stroke-width="1.2" />
            <path d="M 214 275 L 216 330 C 235 336 265 336 284 330 L 286 275 Z" fill="url(#dressSilkGrad)" />
            <circle cx="250" cy="256" r="5" fill="#E8A598" stroke="url(#goldGrad)" stroke-width="1.5" />
          </g>
        `;

      case 'riviera_cocktail':
      default:
        return `
          <!-- Riviera Off-Shoulder Flared Midi Cocktail Dress -->
          <g id="outfit-riviera-cocktail">
            <!-- Full Circle Midi Skirt with Movement -->
            <path d="M 218 330 C 190 380 160 480 140 640 C 190 660 310 660 360 640 C 340 480 310 380 282 330 Z" fill="url(#dressSilkGrad)" />
            
            <!-- Skirt pleat highlights -->
            <path d="M 218 330 C 200 420 180 520 170 645 C 195 654 225 655 240 652 C 235 520 230 420 228 332 Z" fill="url(#dressPleatGrad)" opacity="0.6" />
            <path d="M 282 330 C 300 420 320 520 330 645 C 305 654 275 655 260 652 C 265 520 270 420 272 332 Z" fill="url(#dressPleatGrad)" opacity="0.6" />

            <!-- Cinched Waist Belt with Golden Buckle -->
            <rect x="216" y="324" width="68" height="12" rx="2" fill="#18171B" />
            <rect x="244" y="322" width="12" height="16" rx="2" fill="none" stroke="url(#goldGrad)" stroke-width="2.5" />

            <!-- Off-Shoulder Ruffle & Fitted Bodice -->
            <path d="M 185 240 C 220 252 280 252 315 240 C 318 252 305 268 285 272 C 265 276 235 276 215 272 C 195 268 182 252 185 240 Z" fill="url(#dressPleatGrad)" stroke="${shadow}" stroke-width="1" />
            <path d="M 216 270 L 218 326 C 235 330 265 330 282 326 L 284 270 Z" fill="url(#dressSilkGrad)" />
          </g>
        `;
    }
  }

  // --- Gloves ---
  getGlovesSVG(glovesId, skin) {
    if (!glovesId || glovesId === 'none') return '';
    const glove = GAME_DATA.gloves.find(g => g.id === glovesId);
    const color = glove ? glove.color : '#FAF7F2';

    if (glovesId === 'lace_short_wrist') {
      return `
        <!-- Short Wrist Lace Gloves -->
        <path d="M 172 430 C 170 445 166 465 170 480 C 172 485 178 488 182 482 C 185 470 186 450 186 430 Z" fill="rgba(255,255,255,0.7)" stroke="#DDD" stroke-width="0.8" stroke-dasharray="2 2" />
        <path d="M 328 430 C 330 445 334 465 330 480 C 328 485 322 488 318 482 C 315 470 314 450 314 430 Z" fill="rgba(255,255,255,0.7)" stroke="#DDD" stroke-width="0.8" stroke-dasharray="2 2" />
        <line x1="168" y1="435" x2="188" y2="435" stroke="#FAF7F2" stroke-width="3" />
        <line x1="312" y1="435" x2="332" y2="435" stroke="#FAF7F2" stroke-width="3" />
      `;
    }

    // Opera Long Satin Gloves (above elbow)
    return `
      <!-- Left Opera Glove -->
      <path d="M 166 310 C 160 360 166 420 170 480 C 172 485 178 488 182 482 C 185 470 186 450 188 420 C 186 360 182 310 180 300 Z" fill="${color}" stroke="rgba(0,0,0,0.15)" stroke-width="0.8" />
      <path d="M 165 310 C 172 313 178 313 182 310" stroke="rgba(0,0,0,0.2)" stroke-width="1.5" fill="none" />
      
      <!-- Right Opera Glove -->
      <path d="M 334 310 C 340 360 334 420 330 480 C 328 485 322 488 318 482 C 315 470 314 450 312 420 C 314 360 318 310 320 300 Z" fill="${color}" stroke="rgba(0,0,0,0.15)" stroke-width="0.8" />
      <path d="M 318 310 C 322 313 328 313 335 310" stroke="rgba(0,0,0,0.2)" stroke-width="1.5" fill="none" />
    `;
  }

  // --- Stoles & Capes (Front) ---
  getStoleFrontSVG(stoleId) {
    if (!stoleId || stoleId === 'none') return '';

    if (stoleId === 'white_mink_stole') {
      return `
        <!-- White Mink Fur Stole draped around shoulders -->
        <g id="stole-mink">
          <path d="M 160 230 C 180 250 200 280 220 295 C 235 305 265 305 280 295 C 300 280 320 250 340 230 C 352 248 350 270 335 285 C 310 315 280 325 250 325 C 220 325 190 315 165 285 C 150 270 148 248 160 230 Z" fill="#FDFCFA" stroke="#E6E0D4" stroke-width="1.5" />
          <!-- Fur Texture Accents -->
          <path d="M 175 255 Q 185 265 195 260 M 235 300 Q 250 310 265 300 M 305 260 Q 315 265 325 255" stroke="#D8D0C2" stroke-width="1.2" fill="none" />
          <!-- Diamond Clasp -->
          <circle cx="250" cy="310" r="5" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="1.5" />
        </g>
      `;
    } else if (stoleId === 'royal_velvet_cape') {
      return `
        <!-- Royal Velvet Cape Front Fold & Ermine Fur Collar -->
        <g id="stole-royal-cape">
          <!-- Rich Ermine Fur Collar with black spots -->
          <path d="M 180 215 C 200 240 225 255 250 255 C 275 255 300 240 320 215 C 330 225 325 250 310 265 C 285 280 215 280 190 265 C 175 250 170 225 180 215 Z" fill="#FAF8F2" stroke="#D4AF37" stroke-width="1.5" />
          <!-- Ermine Tails / Spots -->
          <path d="M 215 250 L 217 262 L 219 250 Z" fill="#18171B" />
          <path d="M 250 260 L 252 272 L 254 260 Z" fill="#18171B" />
          <path d="M 285 250 L 287 262 L 289 250 Z" fill="#18171B" />
          <!-- Golden Chain Clasp -->
          <path d="M 225 235 Q 250 245 275 235" stroke="url(#goldGrad)" stroke-width="3" fill="none" />
        </g>
      `;
    } else if (stoleId === 'silk_chiffon_shawl') {
      return `
        <!-- Sheer Silk Chiffon Shawl floating gracefully -->
        <g id="stole-chiffon">
          <path d="M 160 240 C 185 260 210 280 235 285 C 265 285 290 260 340 240 C 350 270 330 330 310 380 C 295 360 280 340 250 340 C 220 340 205 360 190 380 C 170 330 150 270 160 240 Z" fill="rgba(255, 235, 220, 0.4)" stroke="rgba(212, 175, 55, 0.6)" stroke-width="1" />
        </g>
      `;
    }
    return '';
  }

  // --- Neck Jewelry ---
  getNeckJewelrySVG(neckId) {
    if (!neckId || neckId === 'none') return '';

    if (neckId === 'pearl_necklace_triple') {
      return `
        <!-- Triple Strand Pearl Necklace (Grace Kelly Signature) -->
        <g id="necklace-pearl-triple">
          <!-- Outer Strand -->
          <path d="M 222 216 C 228 246 272 246 278 216" stroke="none" fill="none" id="pearlPath3" />
          <!-- Middle Strand -->
          <path d="M 224 214 C 230 238 270 238 276 214" stroke="none" fill="none" id="pearlPath2" />
          <!-- Inner Strand -->
          <path d="M 226 212 C 232 230 268 230 274 212" stroke="none" fill="none" id="pearlPath1" />

          <!-- Render Luminous Pearls Along Curves -->
          ${[
            [226, 214], [230, 220], [236, 225], [243, 228], [250, 229], [257, 228], [264, 225], [270, 220], [274, 214]
          ].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.2" fill="url(#pearlGrad)" stroke="#B8AFA2" stroke-width="0.4" />`).join('')}

          ${[
            [224, 217], [229, 225], [235, 232], [242, 236], [250, 237], [258, 236], [265, 232], [271, 225], [276, 217]
          ].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.6" fill="url(#pearlGrad)" stroke="#B8AFA2" stroke-width="0.4" />`).join('')}

          ${[
            [222, 220], [228, 230], [235, 239], [242, 244], [250, 246], [258, 244], [265, 239], [272, 230], [278, 220]
          ].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="4" fill="url(#pearlGrad)" stroke="#B8AFA2" stroke-width="0.4" />`).join('')}
        </g>
      `;
    } else if (neckId === 'diamond_riviere') {
      return `
        <!-- Diamond Rivière Choker -->
        <g id="necklace-diamond-riviere">
          ${[
            [225, 215], [230, 222], [236, 227], [243, 230], [250, 231], [257, 230], [264, 227], [270, 222], [275, 215]
          ].map(([cx, cy]) => `
            <polygon points="${cx},${cy-3.5} ${cx+3.5},${cy} ${cx},${cy+3.5} ${cx-3.5},${cy}" fill="url(#diamondGrad)" stroke="#A6CEF0" stroke-width="0.6" />
            <circle cx="${cx}" cy="${cy}" r="1" fill="#FFF" />
          `).join('')}
          <!-- Center Teardrop Diamond -->
          <polygon points="250,231 254,239 250,246 246,239" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="0.8" />
        </g>
      `;
    } else if (neckId === 'sapphire_choker') {
      return `
        <!-- Royal Sapphire & Diamond Velvet Choker -->
        <g id="necklace-sapphire-choker">
          <!-- Black Velvet Ribbon -->
          <path d="M 226 210 C 235 218 265 218 274 210 L 275 217 C 265 225 235 225 225 217 Z" fill="#18171B" />
          <!-- Central Sapphire Surrounded by Diamonds -->
          <ellipse cx="250" cy="218" rx="6.5" ry="5.5" fill="#102552" stroke="url(#diamondGrad)" stroke-width="2.2" />
          <ellipse cx="250" cy="218" rx="4.5" ry="3.5" fill="#1E4491" />
          <circle cx="248" cy="216" r="1.5" fill="#FFF" opacity="0.8" />
        </g>
      `;
    } else if (neckId === 'gold_pendant') {
      return `
        <!-- Gold Baroque Coin / Medal Pendant -->
        <g id="necklace-gold-pendant">
          <path d="M 226 212 C 235 232 265 232 274 212" stroke="url(#goldGrad)" stroke-width="1.8" fill="none" />
          <circle cx="250" cy="235" r="5" fill="url(#goldGrad)" stroke="#A68322" stroke-width="1" />
          <circle cx="250" cy="235" r="3" fill="none" stroke="#FFF2B2" stroke-width="0.8" />
        </g>
      `;
    } else if (neckId === 'ocean_sapphire') {
      return `
        <!-- The Ocean Teardrop: Grand Royal Blue Sapphire & Diamond Halo Pendant -->
        <g id="necklace-ocean-sapphire">
          <!-- Fine Platinum & Diamond Chain -->
          <path d="M 224 214 C 232 238 268 238 276 214" stroke="url(#diamondGrad)" stroke-width="1.5" stroke-dasharray="2 1" fill="none" />
          
          <!-- Diamond bail connector -->
          <polygon points="250,230 253,234 250,237 247,234" fill="url(#diamondGrad)" stroke="#A6CEF0" stroke-width="0.6" />
          
          <!-- Outer Diamond Pavé Ring -->
          <ellipse cx="250" cy="246" rx="9" ry="11" fill="url(#diamondGrad)" stroke="#D4AF37" stroke-width="0.8" />
          
          <!-- Inner Radiant Sapphire -->
          <ellipse cx="250" cy="246" rx="6.5" ry="8.5" fill="#0C1F4D" stroke="#1D4ED8" stroke-width="0.6" />
          <ellipse cx="250" cy="246" rx="4.5" ry="6" fill="#1E40AF" />
          
          <!-- Sapphire Gem Facet Glint -->
          <polygon points="250,240 253,246 250,252 247,246" fill="#3B82F6" opacity="0.8" />
          <circle cx="248" cy="243" r="1.5" fill="#FFFFFF" opacity="0.9" />
          <circle cx="252" cy="249" r="0.8" fill="#FFFFFF" opacity="0.8" />
        </g>
      `;
    }
    return '';
  }

  // --- Face Features ---
  getFaceFeaturesSVG(skin, eyes, lips, shadow, state) {
    return `
      <!-- Delicate Eyebrows (Arched, sculpted 1950s) -->
      <g id="eyebrows">
        <path d="M 227 106 Q 236 102 243 105" stroke="#3D2519" stroke-width="2.2" stroke-linecap="round" fill="none" />
        <path d="M 273 106 Q 264 102 257 105" stroke="#3D2519" stroke-width="2.2" stroke-linecap="round" fill="none" />
      </g>

      <!-- Eyeshadow Layer -->
      <g id="eyeshadow" opacity="${shadow.intensity}">
        <ellipse cx="236" cy="111" rx="9" ry="4.5" fill="${shadow.color}" />
        <ellipse cx="264" cy="111" rx="9" ry="4.5" fill="${shadow.color}" />
      </g>

      <!-- Left Eye -->
      <g id="left-eye">
        <!-- White Sclera -->
        <path d="M 227 114 C 230 110 242 110 245 114 C 242 118 230 118 227 114 Z" fill="#FFFFFF" />
        <!-- Iris -->
        <circle cx="236" cy="114" r="3.8" fill="${eyes.iris}" stroke="${eyes.ring}" stroke-width="0.8" />
        <!-- Pupil -->
        <circle cx="236" cy="114" r="1.8" fill="${eyes.pupil}" />
        <!-- Double Catchlight (Glint of glamour) -->
        <circle cx="235" cy="112.5" r="1.1" fill="#FFFFFF" />
        <circle cx="237.5" cy="115" r="0.6" fill="#FFFFFF" />
        <!-- Eyeliner & Dramatic Winged Lash -->
        <path d="M 226 114 C 230 109 242 109 247 112" stroke="#111" stroke-width="1.8" stroke-linecap="round" fill="none" />
        <path d="M 246 112 Q 249 110 250 109" stroke="#111" stroke-width="1.4" stroke-linecap="round" fill="none" />
      </g>

      <!-- Right Eye -->
      <g id="right-eye">
        <path d="M 255 114 C 258 110 270 110 273 114 C 270 118 258 118 255 114 Z" fill="#FFFFFF" />
        <circle cx="264" cy="114" r="3.8" fill="${eyes.iris}" stroke="${eyes.ring}" stroke-width="0.8" />
        <circle cx="264" cy="114" r="1.8" fill="${eyes.pupil}" />
        <circle cx="263" cy="112.5" r="1.1" fill="#FFFFFF" />
        <circle cx="265.5" cy="115" r="0.6" fill="#FFFFFF" />
        <path d="M 254 114 C 258 109 270 109 274 112" stroke="#111" stroke-width="1.8" stroke-linecap="round" fill="none" />
        <path d="M 273 112 Q 276 110 277 109" stroke="#111" stroke-width="1.4" stroke-linecap="round" fill="none" />
      </g>

      <!-- Graceful Slender Nose -->
      <g id="nose">
        <path d="M 249 112 L 249 129 C 249 133 246 135 244 135 M 250 135 C 252 135 255 133 255 131" stroke="${skin.shadow}" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.8" />
        <!-- Soft Nose Bridge Highlight -->
        <line x1="250" y1="115" x2="250" y2="131" stroke="#FFF" stroke-width="0.9" opacity="0.35" />
      </g>

      <!-- Radiance Cheek Blush -->
      <ellipse cx="227" cy="128" rx="8" ry="4.5" fill="${skin.blush}" />
      <ellipse cx="273" cy="128" rx="8" ry="4.5" fill="${skin.blush}" />

      <!-- Lips with Gloss & Vermilion Definition -->
      <g id="lips">
        <!-- Upper Lip (Cupid's Bow) -->
        <path d="M 240 146 C 244 142 248 144 250 145 C 252 144 256 142 260 146 C 256 148 244 148 240 146 Z" fill="${lips.hex}" />
        <!-- Lower Lip (Plump & Curvaceous) -->
        <path d="M 240 146 C 244 153 256 153 260 146 C 256 150 244 150 240 146 Z" fill="${lips.hex}" />
        <!-- Lip Shine Highlight -->
        <ellipse cx="250" cy="148.5" rx="3.5" ry="1.2" fill="${lips.gloss}" />
        <!-- Subtle Smile line -->
        <line x1="239" y1="146" x2="261" y2="146" stroke="rgba(0,0,0,0.18)" stroke-width="0.8" />
      </g>

      <!-- Signature Beauty Mark (Grace Kelly iconic chic dot) -->
      <circle cx="237" cy="135" r="0.9" fill="#4A3022" />
    `;
  }

  // --- Hair Front ---
  getHairFrontSVG(hairstyleId, hair) {
    switch (hairstyleId) {
      case 'hollywood_waves':
        return `
          <!-- Hollywood Waves: Sculpted Parting & Glossy Side Cascades -->
          <g id="hair-hollywood-waves">
            <!-- Top Volume & Deep Side Part -->
            <path d="M 215 110 C 210 75 240 60 260 62 C 285 64 292 85 290 110 C 285 92 270 82 252 82 C 235 82 220 95 215 110 Z" fill="url(#hairGrad)" />
            <!-- Left Sculpted Wave Frame -->
            <path d="M 215 105 C 208 120 205 145 212 165 C 216 155 222 135 220 120 C 218 112 216 108 215 105 Z" fill="url(#hairGrad)" />
            <!-- Right Flowing Signature Wave over ear -->
            <path d="M 285 95 C 295 115 300 140 292 165 C 288 155 284 135 282 115 Z" fill="url(#hairGrad)" />
            <!-- Hair Sheen Highlights -->
            <path d="M 230 75 Q 250 70 270 73" stroke="${hair.highlight}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.75" />
            <path d="M 209 135 Q 212 145 215 155" stroke="${hair.highlight}" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.75" />
          </g>
        `;

      case 'royal_chignon':
        return `
          <!-- Royal High Chignon / French Twist -->
          <g id="hair-royal-chignon">
            <!-- Sleek Base & Side Pulls -->
            <path d="M 215 110 C 212 78 240 68 250 68 C 260 68 288 78 285 110 C 280 90 268 84 250 84 C 232 84 220 90 215 110 Z" fill="url(#hairGrad)" />
            <!-- Sculpted Regal Updo Bun -->
            <ellipse cx="250" cy="62" rx="34" ry="24" fill="url(#hairGrad)" stroke="${hair.shade}" stroke-width="1.5" />
            <!-- Polished Bun Swirl Texture -->
            <path d="M 230 62 C 235 50 265 50 270 62 C 265 74 235 74 230 62 Z" fill="none" stroke="${hair.shade}" stroke-width="1.8" />
            <path d="M 238 60 Q 250 54 262 60" stroke="${hair.highlight}" stroke-width="2" stroke-linecap="round" fill="none" />
          </g>
        `;

      case 'chic_bob':
        return `
          <!-- Chic Bob / Inward Curved Chanel Bob -->
          <g id="hair-chic-bob">
            <path d="M 212 110 C 210 75 240 65 250 65 C 260 65 290 75 288 110 C 295 130 295 155 285 168 C 275 162 280 140 282 120 C 280 95 265 88 250 88 C 235 88 220 95 218 120 C 220 140 225 162 215 168 C 205 155 205 130 212 110 Z" fill="url(#hairGrad)" />
            <path d="M 230 76 Q 250 72 270 76" stroke="${hair.highlight}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.8" />
          </g>
        `;

      case 'glam_ponytail':
        return `
          <!-- High Glam Ponytail Front Base -->
          <g id="hair-glam-ponytail">
            <path d="M 215 110 C 214 78 240 66 250 66 C 260 66 286 78 285 110 C 280 92 268 85 250 85 C 232 85 220 92 215 110 Z" fill="url(#hairGrad)" />
            <!-- High Ponytail Hair Wrap Base -->
            <ellipse cx="265" cy="68" rx="10" ry="14" fill="${hair.shade}" transform="rotate(25 265 68)" />
            <ellipse cx="265" cy="68" rx="8" ry="12" fill="url(#hairGrad)" transform="rotate(25 265 68)" />
            <!-- Crown Shine -->
            <path d="M 230 78 Q 248 72 262 76" stroke="${hair.highlight}" stroke-width="2.2" stroke-linecap="round" fill="none" />
          </g>
        `;

      case 'half_up_romantic':
      default:
        return `
          <!-- Half-Up Romantic Front Framing -->
          <g id="hair-half-up">
            <path d="M 214 110 C 210 75 240 64 250 64 C 260 64 290 75 286 110 C 280 92 268 85 250 85 C 232 85 220 92 214 110 Z" fill="url(#hairGrad)" />
            <!-- Delicate tendrils framing ears -->
            <path d="M 214 110 Q 212 135 218 152 Q 220 140 218 120" stroke="url(#hairGrad)" stroke-width="4" stroke-linecap="round" fill="none" />
            <path d="M 286 110 Q 288 135 282 152 Q 280 140 282 120" stroke="url(#hairGrad)" stroke-width="4" stroke-linecap="round" fill="none" />
          </g>
        `;
    }
  }

  // --- Head Jewelry & Tiaras ---
  getHeadJewelrySVG(headId) {
    if (!headId || headId === 'none') return '';

    if (headId === 'royal_tiara') {
      return `
        <!-- Royal Diamond Tiara / Imperial Crest -->
        <g id="jewelry-royal-tiara">
          <!-- Platinum Arch Base -->
          <path d="M 226 78 C 238 72 262 72 274 78" stroke="url(#goldGrad)" stroke-width="2.5" fill="none" />
          <!-- Spires & Arches -->
          <polygon points="250,50 254,68 246,68" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="1" />
          <polygon points="240,56 244,70 236,70" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="0.8" />
          <polygon points="260,56 264,70 256,70" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="0.8" />
          <polygon points="232,64 235,74 229,74" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="0.8" />
          <polygon points="268,64 271,74 265,74" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="0.8" />

          <!-- Center Jewel -->
          <circle cx="250" cy="50" r="2.8" fill="#FFF" />
          <circle cx="250" cy="64" r="3.2" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="1" />
        </g>
      `;
    } else if (headId === 'pearl_headband') {
      return `
        <!-- Pearl Headband / Diadema -->
        <g id="jewelry-pearl-headband">
          <path d="M 220 86 C 232 74 268 74 280 86" stroke="none" fill="none" />
          ${[
            [222, 85], [228, 80], [235, 76], [242, 74], [250, 73], [258, 74], [265, 76], [272, 80], [278, 85]
          ].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.2" fill="url(#pearlGrad)" stroke="#C7BDB1" stroke-width="0.5" />`).join('')}
        </g>
      `;
    } else if (headId === 'floral_pin') {
      return `
        <!-- Silk & Platinum Orchid Hairpin -->
        <g id="jewelry-floral-pin" transform="translate(275, 78)">
          <circle cx="0" cy="0" r="6" fill="#FAF5F0" stroke="#D4AF37" stroke-width="1" />
          <circle cx="-4" cy="-3" r="5" fill="#FAF5F0" opacity="0.9" />
          <circle cx="4" cy="-3" r="5" fill="#FAF5F0" opacity="0.9" />
          <circle cx="0" cy="5" r="5" fill="#FAF5F0" opacity="0.9" />
          <circle cx="0" cy="0" r="2.5" fill="url(#diamondGrad)" />
        </g>
      `;
    } else if (headId === 'riviera_secret_mask') {
      return `
        <!-- Venetian Crystal Masquerade Mask -->
        <g id="jewelry-secret-mask">
          <!-- Sculpted Filigree Mask Wing Left -->
          <path d="M 222 104 C 210 92 215 125 228 126 C 242 126 248 116 248 108 C 242 100 230 102 222 104 Z" fill="url(#goldGrad)" opacity="0.9" stroke="#9A7718" stroke-width="1" />
          <!-- Eye cutout Left -->
          <ellipse cx="236" cy="114" rx="7" ry="4.5" fill="#0E0D12" />
          
          <!-- Sculpted Filigree Mask Wing Right -->
          <path d="M 278 104 C 290 92 285 125 272 126 C 258 126 252 116 252 108 C 258 100 270 102 278 104 Z" fill="url(#goldGrad)" opacity="0.9" stroke="#9A7718" stroke-width="1" />
          <!-- Eye cutout Right -->
          <ellipse cx="264" cy="114" rx="7" ry="4.5" fill="#0E0D12" />

          <!-- Center Filigree Nose Bridge Arch -->
          <path d="M 246 108 Q 250 104 254 108" stroke="url(#goldGrad)" stroke-width="2.5" fill="none" />
          
          <!-- Crystal Drops -->
          <polygon points="250,98 252,103 250,107 248,103" fill="url(#diamondGrad)" stroke="#A6CEF0" stroke-width="0.5" />
          <circle cx="218" cy="100" r="2" fill="url(#diamondGrad)" />
          <circle cx="282" cy="100" r="2" fill="url(#diamondGrad)" />
        </g>
      `;
    }
    return '';
  }

  // --- Eyewear ---
  getEyewearSVG(eyewearId) {
    if (!eyewearId || eyewearId === 'none') return '';

    if (eyewearId === 'cateye_vintage') {
      return `
        <!-- 1955 Vintage Cat-Eye Sunglasses -->
        <g id="glasses-cateye">
          <!-- Golden Tortoise Frame -->
          <path d="M 222 110 C 220 102 235 102 245 108 C 248 116 230 120 224 116 Z" fill="#2E1C0C" stroke="url(#goldGrad)" stroke-width="1.5" />
          <path d="M 278 110 C 280 102 265 102 255 108 C 252 116 270 120 276 116 Z" fill="#2E1C0C" stroke="url(#goldGrad)" stroke-width="1.5" />
          <!-- Bridge -->
          <line x1="245" y1="108" x2="255" y2="108" stroke="url(#goldGrad)" stroke-width="2" />
          <!-- Dark Green / Grey Lenses with shine -->
          <path d="M 224 110 C 222 105 233 105 243 109 C 245 114 231 117 226 114 Z" fill="#141814" opacity="0.9" />
          <line x1="228" y1="106" x2="236" y2="114" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" />
          <path d="M 276 110 C 278 105 267 105 257 109 C 255 114 269 117 274 114 Z" fill="#141814" opacity="0.9" />
          <line x1="264" y1="106" x2="272" y2="114" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" />
        </g>
      `;
    } else if (eyewearId === 'diva_oversized') {
      return `
        <!-- Oversized Black Riviera Sunglasses -->
        <g id="glasses-oversized">
          <circle cx="236" cy="114" r="10.5" fill="#111" stroke="#333" stroke-width="1.8" />
          <circle cx="264" cy="114" r="10.5" fill="#111" stroke="#333" stroke-width="1.8" />
          <line x1="246" y1="113" x2="254" y2="113" stroke="#222" stroke-width="2.5" />
          <!-- Gloss Glare -->
          <path d="M 230 108 Q 236 106 242 110" stroke="rgba(255,255,255,0.5)" stroke-width="1.5" fill="none" stroke-linecap="round" />
          <path d="M 258 108 Q 264 106 270 110" stroke="rgba(255,255,255,0.5)" stroke-width="1.5" fill="none" stroke-linecap="round" />
        </g>
      `;
    }
    return '';
  }

  // --- Handbags & Clutches ---
  getBagSVG(bagId) {
    if (!bagId || bagId === 'none') return '';

    if (bagId === 'kelly_bag_leather') {
      return `
        <!-- The Legendary Kelly Bag in Calfskin -->
        <g id="bag-kelly" transform="translate(142, 440)">
          <!-- Handle arch -->
          <path d="M 20 8 C 20 -10 38 -10 38 8" stroke="#381D12" stroke-width="4" fill="none" stroke-linecap="round" />
          <path d="M 20 8 C 20 -10 38 -10 38 8" stroke="#D4AF37" stroke-width="1" fill="none" stroke-dasharray="2 3" />

          <!-- Trapezoid Bag Body -->
          <polygon points="12,10 46,10 54,48 4,48" fill="#3D2014" stroke="#26120A" stroke-width="1.5" />
          <!-- Front Flap -->
          <polygon points="12,10 46,10 44,28 14,28" fill="#4B2719" stroke="#26120A" stroke-width="1" />
          <!-- Gold Straps & Iconic Touret Clasp -->
          <line x1="10" y1="22" x2="48" y2="22" stroke="url(#goldGrad)" stroke-width="2" />
          <rect x="26" y="19" width="6" height="8" rx="1.5" fill="url(#goldGrad)" stroke="#8C6A16" stroke-width="0.8" />
          <!-- Hanging Clochette Padlock key fob -->
          <line x1="36" y1="18" x2="38" y2="34" stroke="#381D12" stroke-width="1.2" />
          <polygon points="36,34 40,34 38,40" fill="#381D12" />
        </g>
      `;
    } else if (bagId === 'crystal_clutch') {
      return `
        <!-- Minaudière Hardcase Crystal Evening Clutch -->
        <g id="bag-clutch" transform="translate(155, 450)">
          <rect x="0" y="0" width="34" height="22" rx="6" fill="url(#goldGrad)" stroke="#B8942A" stroke-width="1.5" />
          <!-- Diamond pavé pattern -->
          <rect x="3" y="3" width="28" height="16" rx="4" fill="#FAF6EE" stroke="url(#diamondGrad)" stroke-width="1" />
          <!-- Clasp Jewel on top -->
          <circle cx="17" cy="0" r="3.5" fill="url(#diamondGrad)" stroke="url(#goldGrad)" stroke-width="1" />
        </g>
      `;
    } else if (bagId === 'quilted_evening') {
      return `
        <!-- Quilted Flap Bag with Gold Chain Strap -->
        <g id="bag-quilted" transform="translate(148, 445)">
          <path d="M 18 -15 Q 16 5 18 10" stroke="url(#goldGrad)" stroke-width="2" stroke-dasharray="3 2" fill="none" />
          <rect x="4" y="8" width="38" height="28" rx="4" fill="#1C1B1F" stroke="#333" stroke-width="1" />
          <!-- Diamond quilting lines -->
          <line x1="8" y1="10" x2="38" y2="34" stroke="#2E2C33" stroke-width="1" />
          <line x1="38" y1="10" x2="8" y2="34" stroke="#2E2C33" stroke-width="1" />
          <line x1="18" y1="10" x2="40" y2="28" stroke="#2E2C33" stroke-width="1" />
          <!-- CC Gold Turnlock -->
          <circle cx="23" cy="22" r="3.5" fill="url(#goldGrad)" />
        </g>
      `;
    }
    return '';
  }

  // --- Dynamic Sparkles ---
  getSparklesSVG() {
    return `
      <!-- Ambient Sparkle Stars -->
      <g id="ambient-sparkles" opacity="0.85">
        <g transform="translate(170, 240)">
          <polygon points="0,-7 2,-2 7,0 2,2 0,7 -2,2 -7,0 -2,-2" fill="url(#diamondGrad)" />
          <circle cx="0" cy="0" r="1.5" fill="#FFF" />
        </g>
        <g transform="translate(330, 290)">
          <polygon points="0,-6 1.8,-1.8 6,0 1.8,1.8 0,6 -1.8,1.8 -6,0 -1.8,-1.8" fill="url(#goldGrad)" />
          <circle cx="0" cy="0" r="1.2" fill="#FFF" />
        </g>
        <g transform="translate(250, 50)">
          <polygon points="0,-8 2.2,-2.2 8,0 2.2,2.2 0,8 -2.2,2.2 -8,0 -2.2,-2.2" fill="#FFF" />
        </g>
        <g transform="translate(245, 335)">
          <polygon points="0,-5 1.5,-1.5 5,0 1.5,1.5 0,5 -1.5,1.5 -5,0 -1.5,-1.5" fill="url(#diamondGrad)" />
        </g>
      </g>
    `;
  }
}

window.AvatarEngine = AvatarEngine;
