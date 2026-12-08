// drawings.js - Desenhos vetoriais detalhados e fofos para colorir
// Cada desenho tem caminhos (paths/polygons/circles) com classes para preenchimento fácil

const DRAWING_TEMPLATES = [
  {
    id: 'unicorn',
    title: 'Unicórnio Mágico',
    icon: '🦄',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo e Céu -->
      <g id="bg-elements">
        <path class="colorable" data-name="Céu" fill="#fcf9ff" d="M20 20 H580 V580 H20 Z" />
        <!-- Arco-íris -->
        <path class="colorable" data-name="Arco 1" fill="#fff" stroke="#222" stroke-width="4" d="M60 220 A240 240 0 0 1 540 220" stroke-linecap="round"/>
        <path class="colorable" data-name="Arco 2" fill="#fff" stroke="#222" stroke-width="4" d="M90 220 A210 210 0 0 1 510 220" stroke-linecap="round"/>
        <path class="colorable" data-name="Arco 3" fill="#fff" stroke="#222" stroke-width="4" d="M120 220 A180 180 0 0 1 480 220" stroke-linecap="round"/>
        <!-- Nuvens -->
        <path class="colorable" data-name="Nuvem Esquerda" fill="#fff" stroke="#222" stroke-width="4" d="M50 240 a30 30 0 0 1 50 -20 a40 40 0 0 1 60 10 a30 30 0 0 1 30 30 a25 25 0 0 1 -25 25 h-95 a20 20 0 0 1 -20 -45 z" />
        <path class="colorable" data-name="Nuvem Direita" fill="#fff" stroke="#222" stroke-width="4" d="M430 245 a30 30 0 0 1 50 -20 a40 40 0 0 1 60 10 a30 30 0 0 1 30 30 a25 25 0 0 1 -25 25 h-95 a20 20 0 0 1 -20 -45 z" />
        <!-- Estrelas -->
        <path class="colorable" data-name="Estrela 1" fill="#fff" stroke="#222" stroke-width="3" d="M130 90 l8 18 l20 3 l-15 14 l4 20 l-17 -10 l-17 10 l4 -20 l-15 -14 l20 -3 z"/>
        <path class="colorable" data-name="Estrela 2" fill="#fff" stroke="#222" stroke-width="3" d="M480 80 l6 14 l15 2 l-11 11 l3 15 l-13 -8 l-13 8 l3 -15 l-11 -11 l15 -2 z"/>
        <path class="colorable" data-name="Estrela 3" fill="#fff" stroke="#222" stroke-width="3" d="M300 50 l6 13 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2 z"/>
      </g>

      <!-- Corpo do Unicórnio -->
      <g id="unicorn-body">
        <!-- Chifre Mágico -->
        <path class="colorable" data-name="Chifre" fill="#fff" stroke="#222" stroke-width="4" d="M290 120 L315 40 L325 120 Z" />
        <line x1="295" y1="100" x2="323" y2="95" stroke="#222" stroke-width="3"/>
        <line x1="300" y1="75" x2="320" y2="72" stroke="#222" stroke-width="3"/>

        <!-- Orelhas -->
        <path class="colorable" data-name="Orelha Esquerda" fill="#fff" stroke="#222" stroke-width="4" d="M250 145 C240 100 270 110 280 140 Z"/>
        <path class="colorable" data-name="Orelha Interior" fill="#fff" stroke="#222" stroke-width="3" d="M255 138 C250 115 268 120 273 138 Z"/>
        <path class="colorable" data-name="Orelha Direita" fill="#fff" stroke="#222" stroke-width="4" d="M335 140 C345 100 375 110 365 145 Z"/>
        <path class="colorable" data-name="Orelha Interior Dir" fill="#fff" stroke="#222" stroke-width="3" d="M342 138 C348 118 365 122 360 138 Z"/>

        <!-- Cabeça -->
        <path class="colorable" data-name="Cabeça" fill="#fff" stroke="#222" stroke-width="4" d="M260 145 C230 180 220 220 230 260 C240 285 270 300 310 300 C360 300 380 270 385 240 C390 200 370 160 350 145 C320 135 285 135 260 145 Z"/>

        <!-- Focinho -->
        <path class="colorable" data-name="Focinho" fill="#fff" stroke="#222" stroke-width="4" d="M265 245 C265 230 345 230 345 245 C345 275 330 295 305 295 C280 295 265 275 265 245 Z"/>
        <!-- Narinas e Sorriso -->
        <circle cx="290" cy="255" r="4" fill="#222"/>
        <circle cx="320" cy="255" r="4" fill="#222"/>
        <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M295 275 Q305 285 315 275"/>

        <!-- Olhos Fofos -->
        <path fill="none" stroke="#222" stroke-width="5" stroke-linecap="round" d="M255 205 Q270 190 285 205"/>
        <line x1="255" y1="205" x2="248" y2="200" stroke="#222" stroke-width="3" stroke-linecap="round"/>
        <line x1="262" y1="197" x2="258" y2="188" stroke="#222" stroke-width="3" stroke-linecap="round"/>
        <line x1="272" y1="194" x2="272" y2="185" stroke="#222" stroke-width="3" stroke-linecap="round"/>

        <path fill="none" stroke="#222" stroke-width="5" stroke-linecap="round" d="M325 205 Q340 190 355 205"/>
        <line x1="355" y1="205" x2="362" y2="200" stroke="#222" stroke-width="3" stroke-linecap="round"/>
        <line x1="348" y1="197" x2="352" y2="188" stroke="#222" stroke-width="3" stroke-linecap="round"/>
        <line x1="338" y1="194" x2="338" y2="185" stroke="#222" stroke-width="3" stroke-linecap="round"/>

        <!-- Bochechas Rosadas -->
        <ellipse class="colorable" data-name="Bochecha Esq" fill="#fff" stroke="#e08090" stroke-width="2" cx="250" cy="235" rx="12" ry="8"/>
        <ellipse class="colorable" data-name="Bochecha Dir" fill="#fff" stroke="#e08090" stroke-width="2" cx="360" cy="235" rx="12" ry="8"/>

        <!-- Crina Mágica (Mechas) -->
        <path class="colorable" data-name="Crina 1" fill="#fff" stroke="#222" stroke-width="4" d="M280 130 C270 95 230 110 210 140 C190 170 200 200 225 210 C210 170 240 140 280 130 Z"/>
        <path class="colorable" data-name="Crina 2" fill="#fff" stroke="#222" stroke-width="4" d="M340 130 C365 100 405 115 415 150 C425 180 400 220 375 220 C395 180 370 140 340 130 Z"/>
        <path class="colorable" data-name="Crina 3" fill="#fff" stroke="#222" stroke-width="4" d="M365 210 C410 220 420 280 395 310 C380 330 360 310 360 290 C380 270 380 230 365 210 Z"/>
        <path class="colorable" data-name="Crina 4" fill="#fff" stroke="#222" stroke-width="4" d="M230 210 C190 225 180 280 205 315 C220 335 240 310 240 290 C220 270 220 230 230 210 Z"/>

        <!-- Corpo e Pernas Sentadas -->
        <path class="colorable" data-name="Corpo" fill="#fff" stroke="#222" stroke-width="4" d="M260 290 C240 330 230 380 240 430 C250 480 360 480 370 430 C380 380 370 330 350 290 Z"/>
        <!-- Barriguinha -->
        <ellipse class="colorable" data-name="Barriga" fill="#fff" stroke="#222" stroke-width="3" cx="305" cy="400" rx="35" ry="45"/>

        <!-- Patinhas Dianteiras -->
        <path class="colorable" data-name="Patinha Dianteira Esq" fill="#fff" stroke="#222" stroke-width="4" d="M260 350 C245 370 245 420 260 440 C270 445 285 440 285 410 C285 380 280 350 260 350 Z"/>
        <path class="colorable" data-name="Casco Diant Esq" fill="#fff" stroke="#222" stroke-width="4" d="M250 425 C250 445 280 448 283 425 Z"/>

        <path class="colorable" data-name="Patinha Dianteira Dir" fill="#fff" stroke="#222" stroke-width="4" d="M350 350 C365 370 365 420 350 440 C340 445 325 440 325 410 C325 380 330 350 350 350 Z"/>
        <path class="colorable" data-name="Casco Diant Dir" fill="#fff" stroke="#222" stroke-width="4" d="M327 425 C330 448 360 445 360 425 Z"/>

        <!-- Patinhas Traseiras -->
        <path class="colorable" data-name="Pata Traseira Esq" fill="#fff" stroke="#222" stroke-width="4" d="M240 430 C200 430 180 470 200 500 C220 520 260 515 265 480 C265 450 255 430 240 430 Z"/>
        <path class="colorable" data-name="Casco Tras Esq" fill="#fff" stroke="#222" stroke-width="4" d="M190 490 C200 520 240 520 245 490 Z"/>

        <path class="colorable" data-name="Pata Traseira Dir" fill="#fff" stroke="#222" stroke-width="4" d="M370 430 C410 430 430 470 410 500 C390 520 350 515 345 480 C345 450 355 430 370 430 Z"/>
        <path class="colorable" data-name="Casco Tras Dir" fill="#fff" stroke="#222" stroke-width="4" d="M365 490 C370 520 410 520 420 490 Z"/>

        <!-- Cauda Bonita -->
        <path class="colorable" data-name="Cauda Mecha 1" fill="#fff" stroke="#222" stroke-width="4" d="M380 440 C430 430 470 460 460 500 C450 540 410 540 400 510 C420 500 420 460 380 440 Z"/>
        <path class="colorable" data-name="Cauda Mecha 2" fill="#fff" stroke="#222" stroke-width="4" d="M390 470 C440 470 470 520 440 550 C410 570 380 540 390 500 C405 520 425 510 390 470 Z"/>

        <!-- Chão de Flores e Grama -->
        <path class="colorable" data-name="Grama" fill="#fff" stroke="#222" stroke-width="4" d="M40 520 Q150 490 300 500 Q450 490 560 520 L560 580 L40 580 Z"/>
        <circle class="colorable" data-name="Flor 1 Miolo" fill="#fff" stroke="#222" stroke-width="3" cx="120" cy="540" r="10"/>
        <circle class="colorable" data-name="Flor 2 Miolo" fill="#fff" stroke="#222" stroke-width="3" cx="490" cy="540" r="10"/>
      </g>
    `
  },
  {
    id: 'cat',
    title: 'Gatinho Fofinho',
    icon: '🐱',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo -->
      <path class="colorable" data-name="Parede Fundo" fill="#fffcf5" d="M20 20 H580 V580 H20 Z" />
      <path class="colorable" data-name="Tapete Redondo" fill="#fff" stroke="#222" stroke-width="4" d="M60 480 C60 420 540 420 540 480 C540 540 60 540 60 480 Z"/>

      <!-- Novelos e Brinquedos -->
      <circle class="colorable" data-name="Novelo de Lã" fill="#fff" stroke="#222" stroke-width="4" cx="120" cy="460" r="45"/>
      <path fill="none" stroke="#222" stroke-width="3" d="M90 445 C110 430 140 470 155 450 M100 475 C120 450 140 480 145 480"/>
      <path fill="none" stroke="#222" stroke-width="3" d="M165 460 Q200 480 230 460 Q260 440 280 460"/>

      <!-- Cauda do Gato -->
      <path class="colorable" data-name="Cauda" fill="#fff" stroke="#222" stroke-width="4" d="M400 440 C460 440 500 370 480 320 C465 290 440 300 445 325 C455 355 425 410 390 415 Z"/>

      <!-- Corpo -->
      <path class="colorable" data-name="Corpo" fill="#fff" stroke="#222" stroke-width="4" d="M220 280 C180 340 190 450 250 460 C320 470 380 450 390 380 C400 330 360 280 340 270 Z"/>
      <path class="colorable" data-name="Barriguinha" fill="#fff" stroke="#222" stroke-width="3" d="M255 330 C235 375 250 430 295 440 C345 435 355 385 345 330 C310 315 280 315 255 330 Z"/>

      <!-- Patas Dianteiras -->
      <rect class="colorable" data-name="Pata Dianteira Esq" x="250" y="390" width="35" height="70" rx="17" fill="#fff" stroke="#222" stroke-width="4"/>
      <rect class="colorable" data-name="Pata Dianteira Dir" x="310" y="390" width="35" height="70" rx="17" fill="#fff" stroke="#222" stroke-width="4"/>

      <!-- Cabeça do Gato -->
      <circle class="colorable" data-name="Cabeça" fill="#fff" stroke="#222" stroke-width="4" cx="300" cy="220" r="100"/>

      <!-- Orelhas pontudas -->
      <path class="colorable" data-name="Orelha Esq" fill="#fff" stroke="#222" stroke-width="4" d="M220 160 L200 70 L275 125 Z"/>
      <path class="colorable" data-name="Interior Orelha Esq" fill="#fff" stroke="#222" stroke-width="3" d="M220 145 L210 90 L260 125 Z"/>
      <path class="colorable" data-name="Orelha Dir" fill="#fff" stroke="#222" stroke-width="4" d="M380 160 L400 70 L325 125 Z"/>
      <path class="colorable" data-name="Interior Orelha Dir" fill="#fff" stroke="#222" stroke-width="3" d="M380 145 L390 90 L340 125 Z"/>

      <!-- Lacinho na cabeça -->
      <path class="colorable" data-name="Laço Esq" fill="#fff" stroke="#222" stroke-width="3" d="M255 100 C230 85 230 125 255 110 Z"/>
      <path class="colorable" data-name="Laço Dir" fill="#fff" stroke="#222" stroke-width="3" d="M275 110 C300 125 300 85 275 100 Z"/>
      <circle class="colorable" data-name="Nó do Laço" cx="265" cy="105" r="7" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Olhos Grandes Fofos (estilo anime) -->
      <ellipse class="colorable" data-name="Olho Esq" cx="260" cy="210" rx="18" ry="24" fill="#222" stroke="#222" stroke-width="2"/>
      <circle cx="254" cy="202" r="7" fill="#fff"/>
      <circle cx="266" cy="218" r="3" fill="#fff"/>

      <ellipse class="colorable" data-name="Olho Dir" cx="340" cy="210" rx="18" ry="24" fill="#222" stroke="#222" stroke-width="2"/>
      <circle cx="334" cy="202" r="7" fill="#fff"/>
      <circle cx="346" cy="218" r="3" fill="#fff"/>

      <!-- Nariz e Boca -->
      <polygon class="colorable" data-name="Narizinho" points="295,230 305,230 300,238" fill="#fff" stroke="#222" stroke-width="2"/>
      <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M290 245 Q300 252 300 238 Q300 252 310 245"/>

      <!-- Bigodinhos -->
      <line x1="240" y1="230" x2="180" y2="220" stroke="#222" stroke-width="3" stroke-linecap="round"/>
      <line x1="240" y1="240" x2="185" y2="245" stroke="#222" stroke-width="3" stroke-linecap="round"/>
      <line x1="240" y1="250" x2="190" y2="265" stroke="#222" stroke-width="3" stroke-linecap="round"/>

      <line x1="360" y1="230" x2="420" y2="220" stroke="#222" stroke-width="3" stroke-linecap="round"/>
      <line x1="360" y1="240" x2="415" y2="245" stroke="#222" stroke-width="3" stroke-linecap="round"/>
      <line x1="360" y1="250" x2="410" y2="265" stroke="#222" stroke-width="3" stroke-linecap="round"/>

      <!-- Bochechas -->
      <circle class="colorable" data-name="Bochecha Esq" cx="240" cy="245" r="12" fill="#fff" stroke="#ffb6c1" stroke-width="2"/>
      <circle class="colorable" data-name="Bochecha Dir" cx="360" cy="245" r="12" fill="#fff" stroke="#ffb6c1" stroke-width="2"/>

      <!-- Corações no ar -->
      <path class="colorable" data-name="Coração 1" fill="#fff" stroke="#222" stroke-width="3" d="M120 180 C100 150 140 130 150 160 C160 130 200 150 180 180 L150 210 Z"/>
      <path class="colorable" data-name="Coração 2" fill="#fff" stroke="#222" stroke-width="3" d="M440 160 C425 135 455 120 465 145 C475 120 505 135 490 160 L465 185 Z"/>
    `
  },
  {
    id: 'dog',
    title: 'Cãozinho Brincalhão',
    icon: '🐶',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo -->
      <path class="colorable" data-name="Céu Aberto" fill="#f0f8ff" d="M20 20 H580 V580 H20 Z" />
      <path class="colorable" data-name="Gramado" fill="#fff" stroke="#222" stroke-width="4" d="M20 470 Q300 440 580 470 L580 580 L20 580 Z"/>

      <!-- Casinha de Cachorro -->
      <polygon class="colorable" data-name="Telhado Casinha" points="400,320 480,240 560,320" fill="#fff" stroke="#222" stroke-width="4"/>
      <rect class="colorable" data-name="Parede Casinha" x="420" y="320" width="120" height="130" fill="#fff" stroke="#222" stroke-width="4"/>
      <path class="colorable" data-name="Porta Casinha" d="M455 450 V390 A25 25 0 0 1 505 390 V450 Z" fill="#fff" stroke="#222" stroke-width="4"/>

      <!-- Osso -->
      <path class="colorable" data-name="Osso de Brinquedo" fill="#fff" stroke="#222" stroke-width="4" d="M110 490 C100 480 100 465 115 465 C125 465 130 475 135 475 L180 475 C185 475 190 465 200 465 C215 465 215 480 205 490 C215 500 215 515 200 515 C190 515 185 505 180 505 L135 505 C130 505 125 515 115 515 C100 515 100 500 110 490 Z"/>

      <!-- Rabinho Abanando -->
      <path class="colorable" data-name="Rabinho" fill="#fff" stroke="#222" stroke-width="4" d="M160 380 C110 360 120 300 150 280 C155 310 160 340 180 370 Z"/>

      <!-- Corpo do Cãozinho -->
      <path class="colorable" data-name="Corpo" fill="#fff" stroke="#222" stroke-width="4" d="M170 340 C170 280 280 270 310 330 C320 380 310 460 250 460 C190 460 170 410 170 340 Z"/>

      <!-- Pernas -->
      <rect class="colorable" data-name="Pata Dianteira 1" x="240" y="400" width="30" height="70" rx="15" fill="#fff" stroke="#222" stroke-width="4"/>
      <rect class="colorable" data-name="Pata Dianteira 2" x="290" y="400" width="30" height="70" rx="15" fill="#fff" stroke="#222" stroke-width="4"/>
      <path class="colorable" data-name="Pata Traseira" fill="#fff" stroke="#222" stroke-width="4" d="M180 400 C165 415 160 450 180 470 C200 470 210 450 210 420 Z"/>

      <!-- Cabeça -->
      <circle class="colorable" data-name="Cabeça" fill="#fff" stroke="#222" stroke-width="4" cx="280" cy="210" r="85"/>

      <!-- Orelhas Caídas Grandes -->
      <path class="colorable" data-name="Orelha Caída Esq" fill="#fff" stroke="#222" stroke-width="4" d="M210 160 C170 170 150 240 170 300 C190 320 215 310 220 270 C225 220 220 180 210 160 Z"/>
      <path class="colorable" data-name="Orelha Caída Dir" fill="#fff" stroke="#222" stroke-width="4" d="M350 160 C390 170 410 240 390 300 C370 320 345 310 340 270 C335 220 340 180 350 160 Z"/>

      <!-- Mancha no Olho -->
      <path class="colorable" data-name="Mancha Olho" fill="#fff" stroke="#222" stroke-width="3" d="M225 190 C220 160 260 150 275 180 C280 200 260 220 235 215 Z"/>

      <!-- Olhos Brilhantes -->
      <ellipse class="colorable" data-name="Olho Esq" cx="245" cy="190" rx="14" ry="18" fill="#222" stroke="#222" stroke-width="2"/>
      <circle cx="240" cy="184" r="5" fill="#fff"/>
      <ellipse class="colorable" data-name="Olho Dir" cx="315" cy="190" rx="14" ry="18" fill="#222" stroke="#222" stroke-width="2"/>
      <circle cx="310" cy="184" r="5" fill="#fff"/>

      <!-- Focinho e Nariz -->
      <ellipse class="colorable" data-name="Focinho" cx="280" cy="235" rx="35" ry="25" fill="#fff" stroke="#222" stroke-width="3"/>
      <ellipse class="colorable" data-name="Nariz" cx="280" cy="225" rx="16" ry="12" fill="#222" stroke="#222" stroke-width="2"/>
      <!-- Língua para Fora Fofíssima -->
      <path class="colorable" data-name="Língua Feliz" fill="#fff" stroke="#222" stroke-width="3" d="M272 250 C272 275 288 275 288 250 Z"/>
      <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M265 245 Q280 255 280 235 Q280 255 295 245"/>

      <!-- Coleira com Medalha -->
      <path class="colorable" data-name="Coleira" fill="#fff" stroke="#222" stroke-width="4" d="M235 280 C260 295 300 295 325 280 L320 300 C295 315 260 315 240 300 Z"/>
      <circle class="colorable" data-name="Medalhinha" cx="280" cy="315" r="12" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Borboleta Pousando -->
      <g id="butterfly-friend">
        <path class="colorable" data-name="Asa Borboleta 1" fill="#fff" stroke="#222" stroke-width="3" d="M350 120 C330 90 360 80 375 105 C385 85 410 100 395 125 Z"/>
        <circle class="colorable" data-name="Corpinho Borboleta" cx="370" cy="120" r="5" fill="#222"/>
      </g>
    `
  },
  {
    id: 'mermaid',
    title: 'Fundo do Mar e Sereia',
    icon: '🧜‍♀️',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo Oceano -->
      <path class="colorable" data-name="Água do Mar" fill="#e8f8fc" d="M20 20 H580 V580 H20 Z" />
      <!-- Areia do Mar -->
      <path class="colorable" data-name="Areia do Mar" fill="#fff" stroke="#222" stroke-width="4" d="M20 500 Q160 470 300 490 Q440 510 580 480 L580 580 L20 580 Z"/>

      <!-- Corais e Algas -->
      <path class="colorable" data-name="Alga Marinha Esq" fill="#fff" stroke="#222" stroke-width="4" d="M50 510 Q70 420 40 370 Q70 320 50 260 Q90 320 70 390 Q100 450 80 520 Z"/>
      <path class="colorable" data-name="Alga Marinha Dir" fill="#fff" stroke="#222" stroke-width="4" d="M520 510 Q500 420 530 370 Q500 320 520 260 Q480 320 500 390 Q470 450 490 520 Z"/>
      <path class="colorable" data-name="Estrela do Mar" fill="#fff" stroke="#222" stroke-width="3" d="M480 520 L490 535 L510 538 L495 550 L500 570 L480 558 L460 570 L465 550 L450 538 L470 535 Z"/>

      <!-- Concha Pérola -->
      <path class="colorable" data-name="Concha" fill="#fff" stroke="#222" stroke-width="3" d="M120 540 C100 500 170 500 150 540 Z"/>
      <circle class="colorable" data-name="Pérola" cx="135" cy="530" r="10" fill="#fff" stroke="#222" stroke-width="2"/>

      <!-- Peixinho Amigo -->
      <g id="fish-friend">
        <path class="colorable" data-name="Corpo Peixe" fill="#fff" stroke="#222" stroke-width="3" d="M420 200 C470 170 500 230 420 240 L390 260 L400 220 L390 180 Z"/>
        <circle cx="435" cy="205" r="4" fill="#222"/>
        <path class="colorable" data-name="Nadadeira Peixe" fill="#fff" stroke="#222" stroke-width="2" d="M430 220 Q445 235 435 240 Z"/>
      </g>

      <!-- Bolhas de ar -->
      <circle class="colorable" data-name="Bolha 1" cx="390" cy="150" r="14" fill="#fff" stroke="#222" stroke-width="3"/>
      <circle class="colorable" data-name="Bolha 2" cx="370" cy="110" r="9" fill="#fff" stroke="#222" stroke-width="2"/>
      <circle class="colorable" data-name="Bolha 3" cx="180" cy="180" r="12" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Sereia Encantada -->
      <g id="mermaid-character">
        <!-- Cauda de Peixe Encantada -->
        <path class="colorable" data-name="Cauda Sereia" fill="#fff" stroke="#222" stroke-width="4" d="M270 330 C260 370 290 410 270 450 C250 490 200 480 190 460 C210 440 230 430 230 410 C230 380 240 350 250 330 Z"/>
        <!-- Barbatanas da Cauda -->
        <path class="colorable" data-name="Nadadeira Esq" fill="#fff" stroke="#222" stroke-width="4" d="M190 460 C150 450 140 490 160 520 C180 510 190 480 190 460 Z"/>
        <path class="colorable" data-name="Nadadeira Dir" fill="#fff" stroke="#222" stroke-width="4" d="M190 460 C180 490 200 525 225 520 C230 490 210 470 190 460 Z"/>

        <!-- Cabelo da Sereia (Flutuando na água) -->
        <path class="colorable" data-name="Cabelo Longo 1" fill="#fff" stroke="#222" stroke-width="4" d="M250 100 C180 90 160 200 200 280 C210 300 230 310 220 270 C200 220 210 140 260 120 Z"/>
        <path class="colorable" data-name="Cabelo Longo 2" fill="#fff" stroke="#222" stroke-width="4" d="M330 110 C390 110 410 220 370 300 C360 315 345 300 350 275 C370 220 360 150 320 120 Z"/>

        <!-- Corpo Superior / Braços -->
        <path class="colorable" data-name="Corpo Tronco" fill="#fff" stroke="#222" stroke-width="4" d="M265 240 C260 270 255 300 255 330 H315 C315 300 310 270 305 240 Z"/>
        <path class="colorable" data-name="Braço Esq" fill="#fff" stroke="#222" stroke-width="3" d="M265 240 C240 260 220 280 235 300 C245 300 255 280 270 265 Z"/>
        <path class="colorable" data-name="Braço Dir" fill="#fff" stroke="#222" stroke-width="3" d="M305 240 C330 260 350 280 335 300 C325 300 315 280 300 265 Z"/>

        <!-- Top Conchas -->
        <path class="colorable" data-name="Top Concha Esq" fill="#fff" stroke="#222" stroke-width="3" d="M265 260 C260 250 285 245 285 265 C285 275 265 275 265 260 Z"/>
        <path class="colorable" data-name="Top Concha Dir" fill="#fff" stroke="#222" stroke-width="3" d="M288 265 C288 245 313 250 308 260 C308 275 288 275 288 265 Z"/>

        <!-- Cabeça e Rosto -->
        <path class="colorable" data-name="Pescoço e Rosto" fill="#fff" stroke="#222" stroke-width="4" d="M260 170 C250 210 270 235 285 235 C300 235 320 210 310 170 C310 130 260 130 260 170 Z"/>

        <!-- Franja fofa -->
        <path class="colorable" data-name="Franja" fill="#fff" stroke="#222" stroke-width="3" d="M255 150 C270 160 290 160 305 145 C315 155 320 150 315 140 C300 120 270 120 255 150 Z"/>

        <!-- Flor no Cabelo -->
        <circle class="colorable" data-name="Flor Cabelo" cx="325" cy="140" r="12" fill="#fff" stroke="#222" stroke-width="3"/>
        <circle class="colorable" data-name="Miolo Flor" cx="325" cy="140" r="5" fill="#fff" stroke="#222" stroke-width="2"/>

        <!-- Olhos e Sorriso Encantador -->
        <circle cx="275" cy="180" r="4" fill="#222"/>
        <circle cx="295" cy="180" r="4" fill="#222"/>
        <path fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round" d="M280 195 Q285 202 290 195"/>
        <circle class="colorable" data-name="Bochecha Esq" cx="270" cy="190" r="5" fill="#fff" stroke="#ffb6c1" stroke-width="1.5"/>
        <circle class="colorable" data-name="Bochecha Dir" cx="300" cy="190" r="5" fill="#fff" stroke="#ffb6c1" stroke-width="1.5"/>
      </g>
    `
  },
  {
    id: 'castle',
    title: 'Castelo Encantado',
    icon: '🏰',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Céu com Nuvenzinhas -->
      <path class="colorable" data-name="Céu do Reino" fill="#f5f0ff" d="M20 20 H580 V580 H20 Z" />
      <path class="colorable" data-name="Colina Gramada" fill="#fff" stroke="#222" stroke-width="4" d="M20 480 Q300 420 580 480 L580 580 L20 580 Z"/>

      <!-- Torres Laterais -->
      <rect class="colorable" data-name="Torre Esquerda" x="120" y="240" width="80" height="230" fill="#fff" stroke="#222" stroke-width="4"/>
      <polygon class="colorable" data-name="Telhado Torre Esq" points="105,240 160,140 215,240" fill="#fff" stroke="#222" stroke-width="4"/>
      <polygon class="colorable" data-name="Bandeira Esq" points="160,140 160,100 195,120 160,130" fill="#fff" stroke="#222" stroke-width="3"/>

      <rect class="colorable" data-name="Torre Direita" x="400" y="240" width="80" height="230" fill="#fff" stroke="#222" stroke-width="4"/>
      <polygon class="colorable" data-name="Telhado Torre Dir" points="385,240 440,140 495,240" fill="#fff" stroke="#222" stroke-width="4"/>
      <polygon class="colorable" data-name="Bandeira Dir" points="440,140 440,100 475,120 440,130" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Muralha Central -->
      <rect class="colorable" data-name="Muralha Central" x="200" y="290" width="200" height="180" fill="#fff" stroke="#222" stroke-width="4"/>

      <!-- Ameias da Muralha -->
      <polygon class="colorable" data-name="Ameia 1" points="200,290 200,265 225,265 225,290" fill="#fff" stroke="#222" stroke-width="3"/>
      <polygon class="colorable" data-name="Ameia 2" points="245,290 245,265 270,265 270,290" fill="#fff" stroke="#222" stroke-width="3"/>
      <polygon class="colorable" data-name="Ameia 3" points="290,290 290,265 315,265 315,290" fill="#fff" stroke="#222" stroke-width="3"/>
      <polygon class="colorable" data-name="Ameia 4" points="335,290 335,265 360,265 360,290" fill="#fff" stroke="#222" stroke-width="3"/>
      <polygon class="colorable" data-name="Ameia 5" points="375,290 375,265 400,265 400,290" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Grande Torre Principal -->
      <rect class="colorable" data-name="Torre Real Central" x="250" y="180" width="100" height="110" fill="#fff" stroke="#222" stroke-width="4"/>
      <polygon class="colorable" data-name="Grande Telhado Central" points="235,180 300,60 365,180" fill="#fff" stroke="#222" stroke-width="4"/>
      <polygon class="colorable" data-name="Bandeira Central" points="300,60 300,20 345,40 300,50" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Portal / Portão com Arco -->
      <path class="colorable" data-name="Portal do Castelo" d="M260 470 V380 A40 40 0 0 1 340 380 V470 Z" fill="#fff" stroke="#222" stroke-width="4"/>
      <line x1="300" y1="340" x2="300" y2="470" stroke="#222" stroke-width="3"/>
      <line x1="260" y1="410" x2="340" y2="410" stroke="#222" stroke-width="2"/>

      <!-- Janelas em Arco -->
      <path class="colorable" data-name="Janela Central" d="M285 240 V210 A15 15 0 0 1 315 210 V240 Z" fill="#fff" stroke="#222" stroke-width="3"/>
      <path class="colorable" data-name="Janela Torre Esq" d="M148 310 V280 A12 12 0 0 1 172 280 V310 Z" fill="#fff" stroke="#222" stroke-width="3"/>
      <path class="colorable" data-name="Janela Torre Dir" d="M428 310 V280 A12 12 0 0 1 452 280 V310 Z" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Fogos e Estrelas Mágicas -->
      <path class="colorable" data-name="Estrela Real 1" fill="#fff" stroke="#222" stroke-width="3" d="M70 120 L78 135 L95 137 L82 148 L86 165 L70 155 L54 165 L58 148 L45 137 L62 135 Z"/>
      <path class="colorable" data-name="Estrela Real 2" fill="#fff" stroke="#222" stroke-width="3" d="M520 120 L528 135 L545 137 L532 148 L536 165 L520 155 L504 165 L508 148 L495 137 L512 135 Z"/>

      <!-- Arbustos e Flores -->
      <circle class="colorable" data-name="Arbusto Esq" cx="110" cy="480" r="30" fill="#fff" stroke="#222" stroke-width="3"/>
      <circle class="colorable" data-name="Arbusto Dir" cx="490" cy="480" r="30" fill="#fff" stroke="#222" stroke-width="3"/>
    `
  },
  {
    id: 'butterfly',
    title: 'Borboleta e Jardim',
    icon: '🦋',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo -->
      <path class="colorable" data-name="Céu do Jardim" fill="#f7faff" d="M20 20 H580 V580 H20 Z" />
      <path class="colorable" data-name="Grama Jardim" fill="#fff" stroke="#222" stroke-width="4" d="M20 520 Q300 480 580 520 L580 580 L20 580 Z"/>

      <!-- Grande Borboleta no Centro -->
      <g id="big-butterfly">
        <!-- Asas Superiores -->
        <path class="colorable" data-name="Asa Sup Esq" fill="#fff" stroke="#222" stroke-width="4" d="M280 230 C250 120 110 80 80 180 C55 260 180 320 280 270 Z"/>
        <path class="colorable" data-name="Detalhe Asa Sup Esq" fill="#fff" stroke="#222" stroke-width="3" d="M240 210 C200 150 140 140 120 190 C110 230 180 260 240 210 Z"/>
        <circle class="colorable" data-name="Bolinha Asa Sup Esq" cx="130" cy="220" r="15" fill="#fff" stroke="#222" stroke-width="3"/>

        <path class="colorable" data-name="Asa Sup Dir" fill="#fff" stroke="#222" stroke-width="4" d="M320 230 C350 120 490 80 520 180 C545 260 420 320 320 270 Z"/>
        <path class="colorable" data-name="Detalhe Asa Sup Dir" fill="#fff" stroke="#222" stroke-width="3" d="M360 210 C400 150 460 140 480 190 C490 230 420 260 360 210 Z"/>
        <circle class="colorable" data-name="Bolinha Asa Sup Dir" cx="470" cy="220" r="15" fill="#fff" stroke="#222" stroke-width="3"/>

        <!-- Asas Inferiores -->
        <path class="colorable" data-name="Asa Inf Esq" fill="#fff" stroke="#222" stroke-width="4" d="M280 280 C200 310 130 380 170 440 C210 490 280 400 290 320 Z"/>
        <circle class="colorable" data-name="Bolinha Asa Inf Esq" cx="210" cy="420" r="18" fill="#fff" stroke="#222" stroke-width="3"/>

        <path class="colorable" data-name="Asa Inf Dir" fill="#fff" stroke="#222" stroke-width="4" d="M320 280 C400 310 470 380 430 440 C390 490 320 400 310 320 Z"/>
        <circle class="colorable" data-name="Bolinha Asa Inf Dir" cx="390" cy="420" r="18" fill="#fff" stroke="#222" stroke-width="3"/>

        <!-- Corpo e Cabeça da Borboleta -->
        <rect class="colorable" data-name="Corpinho Borboleta" x="288" y="210" width="24" height="110" rx="12" fill="#fff" stroke="#222" stroke-width="4"/>
        <circle class="colorable" data-name="Cabeça Borboleta" cx="300" cy="195" r="18" fill="#fff" stroke="#222" stroke-width="4"/>

        <!-- Anteninhas com espirais -->
        <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M292 180 C270 140 240 140 250 160"/>
        <circle class="colorable" data-name="Ponta Antena Esq" cx="250" cy="160" r="5" fill="#fff" stroke="#222" stroke-width="2"/>
        <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M308 180 C330 140 360 140 350 160"/>
        <circle class="colorable" data-name="Ponta Antena Dir" cx="350" cy="160" r="5" fill="#fff" stroke="#222" stroke-width="2"/>

        <!-- Olhos e Sorriso -->
        <circle cx="294" cy="193" r="3" fill="#222"/>
        <circle cx="306" cy="193" r="3" fill="#222"/>
        <path fill="none" stroke="#222" stroke-width="2" stroke-linecap="round" d="M296 202 Q300 206 304 202"/>
      </g>

      <!-- Flores Lindas no Chão -->
      <g id="garden-flowers">
        <!-- Girassol Esquerdo -->
        <line x1="100" y1="530" x2="100" y2="450" stroke="#222" stroke-width="5"/>
        <circle class="colorable" data-name="Pétalas Flor 1" cx="100" cy="430" r="40" fill="#fff" stroke="#222" stroke-width="4"/>
        <circle class="colorable" data-name="Miolo Flor 1" cx="100" cy="430" r="22" fill="#fff" stroke="#222" stroke-width="3"/>

        <!-- Flor Tulipa Direita -->
        <line x1="500" y1="530" x2="500" y2="440" stroke="#222" stroke-width="5"/>
        <path class="colorable" data-name="Tulipa" fill="#fff" stroke="#222" stroke-width="4" d="M470 430 C470 470 530 470 530 430 C530 410 515 425 500 405 C485 425 470 410 470 430 Z"/>

        <!-- Folhas -->
        <path class="colorable" data-name="Folha 1" fill="#fff" stroke="#222" stroke-width="3" d="M100 480 C125 470 135 490 100 500 Z"/>
        <path class="colorable" data-name="Folha 2" fill="#fff" stroke="#222" stroke-width="3" d="M500 475 C475 465 465 485 500 495 Z"/>
      </g>
    `
  },
  {
    id: 'dino',
    title: 'Dino Bebê Amigo',
    icon: '🦖',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo Pré-histórico fofo -->
      <path class="colorable" data-name="Céu Pré-histórico" fill="#f3fdf6" d="M20 20 H580 V580 H20 Z" />
      <path class="colorable" data-name="Chão Rochoso" fill="#fff" stroke="#222" stroke-width="4" d="M20 480 Q300 450 580 480 L580 580 L20 580 Z"/>

      <!-- Vulcão ao Fundo Fofo -->
      <polygon class="colorable" data-name="Vulcão" points="80,470 140,320 200,470" fill="#fff" stroke="#222" stroke-width="4"/>
      <ellipse class="colorable" data-name="Fumaça Vulcão" cx="140" cy="290" rx="25" ry="15" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Palmeira Pré-histórica -->
      <path class="colorable" data-name="Tronco Palmeira" fill="#fff" stroke="#222" stroke-width="4" d="M480 470 Q495 380 470 300 L490 300 Q515 380 500 470 Z"/>
      <path class="colorable" data-name="Folha Palmeira 1" fill="#fff" stroke="#222" stroke-width="3" d="M480 300 C430 280 410 320 430 330 C450 340 470 320 480 300 Z"/>
      <path class="colorable" data-name="Folha Palmeira 2" fill="#fff" stroke="#222" stroke-width="3" d="M480 300 C530 270 560 300 540 325 C520 335 495 320 480 300 Z"/>

      <!-- Dino Bebê -->
      <g id="baby-dino">
        <!-- Espinhos no Dorso -->
        <polygon class="colorable" data-name="Espinho 1" points="240,240 220,210 255,225" fill="#fff" stroke="#222" stroke-width="3"/>
        <polygon class="colorable" data-name="Espinho 2" points="220,265 195,245 230,255" fill="#fff" stroke="#222" stroke-width="3"/>
        <polygon class="colorable" data-name="Espinho 3" points="200,300 170,290 205,305" fill="#fff" stroke="#222" stroke-width="3"/>
        <polygon class="colorable" data-name="Espinho 4" points="175,350 140,350 175,370" fill="#fff" stroke="#222" stroke-width="3"/>

        <!-- Cauda do Dino -->
        <path class="colorable" data-name="Cauda Dino" fill="#fff" stroke="#222" stroke-width="4" d="M220 380 C150 400 110 370 120 330 C100 370 140 430 230 430 Z"/>

        <!-- Corpo Gordinho -->
        <path class="colorable" data-name="Corpo Dino" fill="#fff" stroke="#222" stroke-width="4" d="M240 230 C200 270 190 370 230 420 C280 470 380 460 380 390 C380 320 330 240 280 230 Z"/>

        <!-- Barriguinha -->
        <path class="colorable" data-name="Barriga Dino" fill="#fff" stroke="#222" stroke-width="3" d="M275 270 C245 320 255 410 310 430 C360 410 355 330 330 270 Z"/>

        <!-- Patas Grossas e Fofas -->
        <rect class="colorable" data-name="Patinha 1" x="250" y="390" width="45" height="75" rx="20" fill="#fff" stroke="#222" stroke-width="4"/>
        <rect class="colorable" data-name="Patinha 2" x="320" y="390" width="45" height="75" rx="20" fill="#fff" stroke="#222" stroke-width="4"/>

        <!-- Unhas das Patas -->
        <circle class="colorable" data-name="Unha 1" cx="260" cy="460" r="5" fill="#fff" stroke="#222" stroke-width="2"/>
        <circle class="colorable" data-name="Unha 2" cx="272" cy="463" r="5" fill="#fff" stroke="#222" stroke-width="2"/>
        <circle class="colorable" data-name="Unha 3" cx="285" cy="460" r="5" fill="#fff" stroke="#222" stroke-width="2"/>

        <circle class="colorable" data-name="Unha 4" cx="330" cy="460" r="5" fill="#fff" stroke="#222" stroke-width="2"/>
        <circle class="colorable" data-name="Unha 5" cx="342" cy="463" r="5" fill="#fff" stroke="#222" stroke-width="2"/>
        <circle class="colorable" data-name="Unha 6" cx="355" cy="460" r="5" fill="#fff" stroke="#222" stroke-width="2"/>

        <!-- Braçozinho Curto -->
        <path class="colorable" data-name="Bracinho" fill="#fff" stroke="#222" stroke-width="4" d="M305 315 C335 320 345 340 330 355 C315 355 300 340 300 325 Z"/>

        <!-- Cabeça Enorme e Fofa -->
        <path class="colorable" data-name="Cabeça Dino" fill="#fff" stroke="#222" stroke-width="4" d="M270 240 C250 200 260 140 320 120 C380 100 430 140 440 190 C445 235 385 260 335 255 Z"/>

        <!-- Olho do Dino Grande -->
        <ellipse class="colorable" data-name="Olho Dino" cx="345" cy="170" rx="18" ry="22" fill="#222" stroke="#222" stroke-width="2"/>
        <circle cx="338" cy="162" r="7" fill="#fff"/>
        <circle cx="352" cy="178" r="3" fill="#fff"/>

        <!-- Bochecha -->
        <circle class="colorable" data-name="Bochecha Dino" cx="330" cy="210" r="12" fill="#fff" stroke="#ffb6c1" stroke-width="2"/>

        <!-- Sorriso Aberto e Dentinho -->
        <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M370 215 Q400 230 425 200"/>
        <polygon class="colorable" data-name="Dentinho" points="395,220 405,220 400,230" fill="#fff" stroke="#222" stroke-width="2"/>
        <circle cx="420" cy="180" r="3" fill="#222"/> <!-- Narina -->
      </g>
    `
  },
  {
    id: 'cupcake',
    title: 'Doces e Sorvetes Encantados',
    icon: '🧁',
    viewBox: '0 0 600 600',
    svg: `
      <!-- Fundo Pastel Festivo -->
      <path class="colorable" data-name="Fundo Festa" fill="#fff5f8" d="M20 20 H580 V580 H20 Z" />
      <path class="colorable" data-name="Toalha de Mesa" fill="#fff" stroke="#222" stroke-width="4" d="M20 460 Q300 440 580 460 L580 580 L20 580 Z"/>

      <!-- Pirulito ao lado -->
      <line x1="120" y1="460" x2="120" y2="340" stroke="#222" stroke-width="6"/>
      <circle class="colorable" data-name="Pirulito Doce" cx="120" cy="290" r="50" fill="#fff" stroke="#222" stroke-width="4"/>
      <circle class="colorable" data-name="Espiral Pirulito" cx="120" cy="290" r="28" fill="#fff" stroke="#222" stroke-width="4"/>
      <circle class="colorable" data-name="Centro Pirulito" cx="120" cy="290" r="10" fill="#fff" stroke="#222" stroke-width="3"/>

      <!-- Sorvete de Casquinha -->
      <polygon class="colorable" data-name="Casquinha Crocante" points="430,460 510,460 470,330" fill="#fff" stroke="#222" stroke-width="4"/>
      <line x1="445" y1="420" x2="495" y2="420" stroke="#222" stroke-width="2"/>
      <line x1="455" y1="380" x2="485" y2="380" stroke="#222" stroke-width="2"/>

      <circle class="colorable" data-name="Bola Sorvete Inf" cx="470" cy="315" r="40" fill="#fff" stroke="#222" stroke-width="4"/>
      <circle class="colorable" data-name="Bola Sorvete Sup" cx="470" cy="255" r="35" fill="#fff" stroke="#222" stroke-width="4"/>
      <!-- Calda escorrendo -->
      <path class="colorable" data-name="Calda Sorvete" fill="#fff" stroke="#222" stroke-width="3" d="M440 255 C440 280 460 270 470 285 C480 270 500 280 500 255 Z"/>

      <!-- Grande Cupcake Central -->
      <g id="giant-cupcake">
        <!-- Forminha Plissada do Cupcake -->
        <polygon class="colorable" data-name="Forminha Base" points="230,450 370,450 395,330 205,330" fill="#fff" stroke="#222" stroke-width="4"/>
        <!-- Linhas verticais da forminha -->
        <line x1="240" y1="330" x2="260" y2="450" stroke="#222" stroke-width="3"/>
        <line x1="280" y1="330" x2="295" y2="450" stroke="#222" stroke-width="3"/>
        <line x1="320" y1="330" x2="305" y2="450" stroke="#222" stroke-width="3"/>
        <line x1="360" y1="330" x2="340" y2="450" stroke="#222" stroke-width="3"/>

        <!-- Cobertura / Chantilly em Camadas -->
        <!-- Camada 1 Inferior -->
        <path class="colorable" data-name="Chantilly Camada 1" fill="#fff" stroke="#222" stroke-width="4" d="M190 330 C185 300 230 290 250 310 C270 290 330 290 350 310 C370 290 415 300 410 330 C410 350 190 350 190 330 Z"/>

        <!-- Camada 2 Média -->
        <path class="colorable" data-name="Chantilly Camada 2" fill="#fff" stroke="#222" stroke-width="4" d="M215 295 C215 260 260 250 280 270 C300 250 340 250 360 270 C380 255 390 275 385 295 Z"/>

        <!-- Camada 3 Superior com voltinha -->
        <path class="colorable" data-name="Chantilly Topo" fill="#fff" stroke="#222" stroke-width="4" d="M250 260 C250 220 280 180 300 160 C320 180 350 220 350 260 Z"/>

        <!-- Cereja do Topo com Cabinho -->
        <circle class="colorable" data-name="Cereja Suculenta" cx="300" cy="140" r="25" fill="#fff" stroke="#222" stroke-width="4"/>
        <path fill="none" stroke="#222" stroke-width="3" stroke-linecap="round" d="M300 115 C310 90 340 85 345 95"/>
        <ellipse class="colorable" data-name="Folha Cereja" cx="330" cy="95" rx="12" ry="7" fill="#fff" stroke="#222" stroke-width="2"/>

        <!-- Rosto Fofo no Cupcake -->
        <circle cx="280" cy="385" r="5" fill="#222"/>
        <circle cx="320" cy="385" r="5" fill="#222"/>
        <path fill="none" stroke="#222" stroke-width="2.5" stroke-linecap="round" d="M294 395 Q300 402 306 395"/>
        <ellipse class="colorable" data-name="Bochecha Cupcake Esq" cx="270" cy="395" rx="7" ry="5" fill="#fff" stroke="#ffb6c1" stroke-width="1.5"/>
        <ellipse class="colorable" data-name="Bochecha Cupcake Dir" cx="330" cy="395" rx="7" ry="5" fill="#fff" stroke="#ffb6c1" stroke-width="1.5"/>

        <!-- Granulados Coloridos -->
        <rect class="colorable" data-name="Granulado 1" x="240" y="275" width="16" height="8" rx="4" transform="rotate(25 240 275)" fill="#fff" stroke="#222" stroke-width="2"/>
        <rect class="colorable" data-name="Granulado 2" x="320" y="235" width="16" height="8" rx="4" transform="rotate(-30 320 235)" fill="#fff" stroke="#222" stroke-width="2"/>
        <rect class="colorable" data-name="Granulado 3" x="350" y="285" width="16" height="8" rx="4" transform="rotate(45 350 285)" fill="#fff" stroke="#222" stroke-width="2"/>
        <rect class="colorable" data-name="Granulado 4" x="280" y="210" width="16" height="8" rx="4" transform="rotate(-15 280 210)" fill="#fff" stroke="#222" stroke-width="2"/>
      </g>
    `
  },
  {
    id: 'blank',
    title: 'Tela em Branco (Desenho Livre)',
    icon: '✨',
    viewBox: '0 0 600 600',
    svg: `
      <path class="colorable" data-name="Fundo Branco" fill="#ffffff" d="M20 20 H580 V580 H20 Z" />
      <rect x="20" y="20" width="560" height="560" rx="16" fill="none" stroke="#e0e0e0" stroke-width="3" stroke-dasharray="8 8"/>
      <text x="300" y="300" text-anchor="middle" font-family="'Nunito', sans-serif" font-size="22" fill="#bbb" font-weight="bold">
        Solte sua imaginação e desenhe livremente! 🎨
      </text>
    `
  }
];
