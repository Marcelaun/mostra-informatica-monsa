/**
 * Greyce Kelly - Haute Couture & Royal Glamour
 * Adventure Mode Engine: "O Enigma Real da Riviera & A Safira Perdida"
 */

const ADVENTURE_DATA = {
  chapters: [
    {
      id: 1,
      number: 'I',
      title: 'O Mistério no Tapete Vermelho',
      location: 'Festival de Cannes',
      backdrop: 'assets/backgrounds/cannes_redcarpet.jpg',
      character: {
        name: 'Inspetor Montgomery',
        title: 'Detetive Particular da Riviera',
        icon: '🕵️‍♂️',
        avatarBg: '#2A1F18'
      },
      synopsis: 'Durante a aguardada première de gala em Cannes, a lendária "Lágrima do Oceano" — uma safira monumental da dinastia de Mônaco — desapareceu do cofre dos bastidores! O Inspetor Montgomery precisa do olhar clínico de Greyce para analisar vestígios que a polícia comum não compreende.',
      dialogues: [
        {
          speaker: 'Inspetor Montgomery',
          text: 'Senhorita Kelly! Que alívio encontrá-la. O festival corre perigo. A "Lágrima do Oceano", a safira imperial que seria apresentada hoje, foi furtada há menos de dez minutos!',
          choices: [
            { text: 'Como alguém conseguiu violar o cofre real?', response: 'Quem cometeu isso conhecia os bastidores da alta sociedade perfeitamente. Nenhuma porta foi arrombada.' },
            { text: 'Vou inspecionar o local do tapete vermelho agora mesmo.', response: 'Excelente! Seu olhar para tecidos e joias revelará o que meus homens deixaram passar.' }
          ]
        },
        {
          speaker: 'Greyce Kelly',
          text: 'Um crime entre os holofotes de Cannes... A ladra certamente deixou vestígios ao se misturar entre os vestidos de alta costura. Vamos examinar a cena.',
          choices: [
            { text: 'Buscar pistas pelo chão e nas colunas', response: 'Fique atenta a qualquer tecido, brilho ou bilhete deixado para trás!' }
          ]
        }
      ],
      clues: [
        {
          id: 'clue_lace',
          name: 'Fragmento de Renda Chantilly',
          desc: 'Renda francesa nobre com perfume raro de orquídeas e gardênias. Apenas ateliês seletos trabalham com esse fio.',
          x: 28,
          y: 72,
          icon: '🧵',
          deduction: 'A ladra usava um vestido ou luvinhas de renda de altíssimo padrão. Ela é alguém do círculo aristocrático.'
        },
        {
          id: 'clue_vip',
          name: 'Convite Rasgado do Cassino',
          desc: 'Convite VIP para a mesa exclusiva do Cassino de Monte Carlo. No verso há um código secreto gravado à mão!',
          x: 72,
          y: 78,
          icon: '🎟️',
          deduction: 'O próximo passo da ladra é o Cassino de Monte Carlo! Ela pretende encontrar um receptador na roleta.'
        },
        {
          id: 'clue_pearl_pin',
          name: 'Grampo Real de Madrepérola',
          desc: 'Grampo entalhado com a inicial da Baronesa Helena Fox, colecionadora de joias da nobreza.',
          x: 50,
          y: 65,
          icon: '✨',
          deduction: 'A Baronesa Helena Fox esteve aqui momentos antes do roubo. Temos nossa primeira suspeita!'
        }
      ],
      dressMission: {
        title: 'Traje de Gala para a Première de Cannes',
        desc: 'Para investigar o tapete vermelho sem levantar suspeitas da imprensa, Greyce precisa de um Vestido de Gala ou Sirene, Colar de Pérolas ou Diamantes, e Penteado Clássico.',
        check: (state) => {
          let score = 0;
          let feedback = [];
          if (['cannes_siren', 'gala_imperial', 'bateau_evening'].includes(state.outfit)) {
            score += 45;
            feedback.push('✓ Vestido cinematográfico digno de Cannes');
          } else {
            feedback.push('⚠ Recomenda-se o vestido Sirene ou de Baile');
          }
          if (['pearl_necklace_triple', 'diamond_riviere', 'sapphire_choker'].includes(state.jewelryNeck)) {
            score += 35;
            feedback.push('✓ Joias de prestígio internacional equipadas');
          } else {
            feedback.push('⚠ Adicione um colar de pérolas ou diamantes');
          }
          if (['hollywood_waves', 'royal_chignon'].includes(state.hairstyle)) {
            score += 20;
            feedback.push('✓ Penteado clássico impecável');
          } else {
            score += 10;
            feedback.push('✓ Penteado elegante');
          }
          return { score: Math.min(100, score), feedback };
        }
      },
      minigame: {
        type: 'cipher',
        title: 'Decodificar o Código do Convite VIP',
        instruction: 'Organize as letras encontradas no verso do convite para revelar a cidade onde a ladra planeja fugir!',
        scrambled: ['N', 'O', 'M', 'A', 'O', 'C'],
        solution: 'MONACO',
        hint: 'O principado onde o Cassino Imperial aguarda...'
      },
      rewards: {
        stars: 3,
        prestige: 400,
        unlockItem: 'riviera_noir',
        unlockCategory: 'outfits',
        unlockName: 'Vestido Riviera Noir Secreta',
        titleEarned: 'Detetive de Cannes'
      }
    },

    {
      id: 2,
      number: 'II',
      title: 'Sombras no Cassino de Monte Carlo',
      location: 'Monte Carlo • Terraço & Salão Dourado',
      backdrop: 'assets/backgrounds/monaco_terrace.jpg',
      character: {
        name: 'Baronesa Helena Fox',
        title: 'Aristocrata & Colecionadora de Joias',
        icon: '🍸',
        avatarBg: '#341620'
      },
      synopsis: 'A pista de Cannes leva Greyce ao fausto de Monte Carlo. A Baronesa Helena Fox foi vista manipulando uma maleta enigmática no terraço do cassino. Para se aproximar da mesa VIP sem ser descoberta, Greyce precisa adotar um disfarce de espiã da alta sociedade.',
      dialogues: [
        {
          speaker: 'Baronesa Helena Fox',
          text: 'Ora, ora... Greyce Kelly em Monte Carlo. Disseram-me que estava em Cannes gravando seu novo filme. O que traz uma estrela a um ambiente tão reservado?',
          choices: [
            { text: 'Apenas apreciando a brisa do Mediterrâneo e a alta costura.', response: 'Ah, a elegância é o melhor disfarce, não é mesmo? Mas os jogos desta noite são perigosos...' },
            { text: 'Admirando o brilho das joias... especialmente safiras.', response: 'Safiras? Um gosto refinado. Mas certas gemas pertencem a quem tem coragem de possuí-las.' }
          ]
        },
        {
          speaker: 'Greyce Kelly',
          text: 'Notei que a senhora possui uma maleta muito bem guardada. Estaria participando do leilão reservado?',
          choices: [
            { text: 'Desafiar a Baronesa na mesa da roleta', response: 'Se quer respostas, terá que apostar alto. A roleta não mente, querida.' }
          ]
        }
      ],
      clues: [
        {
          id: 'clue_glass',
          name: 'Taça de Cristal com Batom',
          desc: 'Taça de champanhe francês com marca de batom Carmim Hollywood. Exatamente a mesma tonalidade usada pela suspeita.',
          x: 32,
          y: 75,
          icon: '🥂',
          deduction: 'A ladra esteve nesta mesa há poucos instantes conversando com um contato misterioso.'
        },
        {
          id: 'clue_briefcase',
          name: 'Maleta de Couro do Expresso',
          desc: 'Uma pasta de couro com o selo do Trem Expresso Riviera gravado no fecho dourado.',
          x: 65,
          y: 70,
          icon: '💼',
          deduction: 'A safira está sendo transferida a bordo do trem noturno da Riviera!'
        },
        {
          id: 'clue_chip',
          name: 'Ficha Dourada de 100.000 Francos',
          desc: 'Ficha pesada gravada com o número 7 e uma pequena chave de cabine embutida na borda.',
          x: 82,
          y: 62,
          icon: '🪙',
          deduction: 'A chave abre a cabine 7 do vagão de primeira classe do trem expresso!'
        }
      ],
      dressMission: {
        title: 'Disfarce de Espiã Noturna no Cassino',
        desc: 'Discrição e poder: Use Vestido Preto ou Escuro (Riviera Noir ou Pretinho Básico), Óculos Cat-Eye ou Máscara, e Luvas de Ópera compridas.',
        check: (state) => {
          let score = 0;
          let feedback = [];
          if (['riviera_noir', 'bateau_evening', 'couture_power_suit'].includes(state.outfit)) {
            score += 40;
            feedback.push('✓ Traje noturno misterioso e imponente');
          } else {
            feedback.push('⚠ Use um vestido escuro ou tailleur de alfaiataria');
          }
          if (['opera_white_silk', 'opera_black_satin'].includes(state.gloves)) {
            score += 35;
            feedback.push('✓ Luvas de ópera equipadas (sem deixar impressões digitais!)');
          } else {
            feedback.push('⚠ Luvas de ópera são indispensáveis para este disfarce');
          }
          if (['cateye_vintage', 'diva_oversized'].includes(state.eyewear) || state.jewelryHead === 'riviera_secret_mask') {
            score += 25;
            feedback.push('✓ Óculos escuros ou máscara de mistério garantem o sigilo');
          } else {
            feedback.push('⚠ Adicione óculos de sol ou adorno de mistério');
          }
          return { score: Math.min(100, score), feedback };
        }
      },
      minigame: {
        type: 'roulette',
        title: 'A Roleta Misteriosa de Monte Carlo',
        instruction: 'A Baronesa sussurrou: "Aposte onde o fogo encontra o número 7..." Selecione a aposta correta para interceptar a chave!',
        options: [
          { id: 'black_13', label: '🖤 Preto 13' },
          { id: 'red_7', label: '🔴 Vermelho 7 (Recomendado pela pista)' },
          { id: 'gold_0', label: '👑 Dourado Real 0' }
        ],
        winningOption: 'red_7'
      },
      rewards: {
        stars: 3,
        prestige: 600,
        unlockItem: 'riviera_secret_mask',
        unlockCategory: 'jewelryHead',
        unlockName: 'Máscara de Cristais do Baile',
        titleEarned: 'Dama de Monte Carlo'
      }
    },

    {
      id: 3,
      number: 'III',
      title: 'O Enigma do Expresso Riviera',
      location: 'Cabine Noturna do Trem Expresso',
      backdrop: 'assets/backgrounds/paris_penthouse.jpg',
      character: {
        name: 'Madame Vivienne',
        title: 'Lendária Estilista de Alta Costura',
        icon: '✂️',
        avatarBg: '#1B2433'
      },
      synopsis: 'Na viagem noturna rumo a Mônaco, Madame Vivienne descobre que seu compartimento foi invadido. A ladra rasgou o croqui comemorativo da Coroa que escondia os esquemas do cofre do Baile da Rosa! Greyce deve remontar o desenho para descobrir os planos da criminosa.',
      dialogues: [
        {
          speaker: 'Madame Vivienne',
          text: 'Mon Dieu, Greyce! Alguém entrou na minha cabine enquanto o trem cruzava os túneis da costa! Meu croqui do vestido oficial do Baile da Rosa foi rasgado em pedaços!',
          choices: [
            { text: 'Acalme-se, Madame Vivienne. Vamos juntar os fragmentos.', response: 'Você tem a sensibilidade dos grandes ateliês. Olhe com cuidado as linhas de costura!' },
            { text: 'A ladra sabia que o croqui continha o segredo do broche real?', response: 'Sim! As notas técnicas mostram exatamente como desarmar a tranca do pedestal!' }
          ]
        },
        {
          speaker: 'Greyce Kelly',
          text: 'O trem chegará à estação de Mônaco em breve. Preciso remontar este croqui imediatamente para avisar o Príncipe Rainier a tempo.',
          choices: [
            { text: 'Iniciar a reconstrução do desenho de moda', response: 'Veja como cada parte da silhueta se encaixa com perfeição!' }
          ]
        }
      ],
      clues: [
        {
          id: 'clue_sketch_top',
          name: 'Fragmento do Corpete em Tule',
          desc: 'Parte superior do croqui com anotações em francês sobre fecho invisível.',
          x: 25,
          y: 70,
          icon: '📜',
          deduction: 'A ladra planeja usar um vestido idêntico para se passar por dama de honra da corte.'
        },
        {
          id: 'clue_sketch_skirt',
          name: 'Fragmento da Saia com Anotação Secreta',
          desc: 'Na borda do tecido desenhado há um número: "Gabinete Sul - 22h30". O horário exato da valsa real!',
          x: 55,
          y: 75,
          icon: '📐',
          deduction: 'O golpe final acontecerá durante a valsa principal do Baile da Rosa!'
        },
        {
          id: 'clue_ticket',
          name: 'Credencial Falsificada do Baile da Rosa',
          desc: 'Um passe de ouro falsificado com o carimbo real de Mônaco.',
          x: 78,
          y: 65,
          icon: '🎫',
          deduction: 'A ladra já possui acesso irrestrito ao salão de baile principal do Palácio.'
        }
      ],
      dressMission: {
        title: 'Traje de Viagem de Primeira Classe',
        desc: 'Para viajar com a sofisticação da realeza dos anos 50, equipe o Tailleur Marfim Riviera ou Vestido Rodado, Bolsa Kelly ou Matelassê, e Sapato Clássico.',
        check: (state) => {
          let score = 0;
          let feedback = [];
          if (['couture_power_suit', 'riviera_cocktail', 'bateau_evening'].includes(state.outfit)) {
            score += 40;
            feedback.push('✓ Alfaiataria ou vestido de viagem de primeira classe');
          } else {
            feedback.push('⚠ Vista o Tailleur Marfim ou Vestido Riviera');
          }
          if (['kelly_bag_leather', 'quilted_evening', 'crystal_clutch'].includes(state.bag)) {
            score += 35;
            feedback.push('✓ Bolsa estruturada de luxo no braço');
          } else {
            feedback.push('⚠ Adicione uma bolsa requintada ao look');
          }
          if (['classic_satin_pump', 'crystal_stiletto'].includes(state.shoe)) {
            score += 25;
            feedback.push('✓ Sapatos de cetim ideais para a viagem');
          } else {
            feedback.push('⚠ Ajuste o calçado para pumps clássicos');
          }
          return { score: Math.min(100, score), feedback };
        }
      },
      minigame: {
        type: 'puzzle',
        title: 'Remontar o Croqui Real Rasgado',
        instruction: 'Clique nas partes do desenho para organizá-las na sequência correta (1 a 4) e reconstituir o modelo!',
        pieces: [
          { id: 3, label: '3. Saia Rodada em Cascata de Rosas', correctIndex: 2 },
          { id: 1, label: '1. Corpete com Decote Coração', correctIndex: 0 },
          { id: 4, label: '4. Barra com Bordado em Fios de Ouro', correctIndex: 3 },
          { id: 2, label: '2. Faixa de Seda com Broche Real', correctIndex: 1 }
        ]
      },
      rewards: {
        stars: 3,
        prestige: 800,
        unlockItem: 'rose_ball_gala',
        unlockCategory: 'outfits',
        unlockName: 'Gala Imperial do Baile da Rosa',
        titleEarned: 'Guardiã da Alta Costura'
      }
    },

    {
      id: 4,
      number: 'IV',
      title: 'O Baile da Rosa no Palácio de Mônaco',
      location: 'Salão de Baile Real de Mônaco',
      backdrop: 'assets/backgrounds/royal_ballroom.jpg',
      character: {
        name: 'Príncipe Rainier',
        title: 'Príncipe Soberano de Mônaco',
        icon: '👑',
        avatarBg: '#2C1B14'
      },
      synopsis: 'A noite mais grandiosa da Europa começou no Palácio Grimaldi. Lustres de cristal iluminam a nobreza e a alta sociedade internacional. A ladra está no salão pronta para trocar o broche da coroa por uma réplica falsa! Greyce precisa conduzir uma valsa perfeita com o Príncipe para encurralar a ladra.',
      dialogues: [
        {
          speaker: 'Príncipe Rainier',
          text: 'Greyce, sua pontualidade e elegância são proverbiais. O Inspetor Montgomery me informou da sua bravura pela Riviera. A corte de Mônaco está eternamente em dívida com você.',
          choices: [
            { text: 'A honra é minha, Alteza. A ladra está neste mesmo salão.', response: 'Eu sei. Ela está esperando o clímax da valsa real para fazer a substituição.' },
            { text: 'Vamos recuperar a "Lágrima do Oceano" diante de todos!', response: 'Exato! Quando a orquestra tocar o acorde final, fecharemos as portas do palácio.' }
          ]
        },
        {
          speaker: 'Greyce Kelly',
          text: 'Conceda-me esta valsa, Alteza. Conduziremos a dança em direção ao pedestal central.',
          choices: [
            { text: 'Dançar no compasso harmônico da valsa real', response: 'Que a música comece! Mantenha a cadência perfeita para os passos reais!' }
          ]
        }
      ],
      clues: [
        {
          id: 'clue_mask_drop',
          name: 'Máscara Abandonada de Cristais',
          desc: 'A máscara veneziana que a ladra usava foi descartada atrás da cortina de veludo vermelho.',
          x: 20,
          y: 70,
          icon: '🎭',
          deduction: 'A ladra agora está com o rosto à mostra, disfarçada com um vestido semelhante ao seu!'
        },
        {
          id: 'clue_replica',
          name: 'Réplica de Safira em Vidro Falso',
          desc: 'Uma pedra falsa de vidro azul deixada no pedestal. A verdadeira ainda está na posse dela!',
          x: 52,
          y: 62,
          icon: '🔮',
          deduction: 'Ela ainda não conseguiu fugir com a safira verdadeira! Está encurralada no salão.'
        },
        {
          id: 'clue_clutch_gold',
          name: 'Minaudière Secreta Bordada',
          desc: 'Bolsa de mão com a safira autêntica emanando seu brilho celestial inconfundível!',
          x: 75,
          y: 72,
          icon: '👝',
          deduction: 'Ali está! A Lágrima do Oceano recuperada intacta!'
        }
      ],
      dressMission: {
        title: 'Traje Nobre Imperial para o Baile da Rosa',
        desc: 'O mais alto protocolo da nobreza de Mônaco: Vestido de Baile Grandioso (Gala Imperial ou Baile da Rosa), Tiara de Diamantes ou Pérolas, e Luvas de Ópera brancas.',
        check: (state) => {
          let score = 0;
          let feedback = [];
          if (['gala_imperial', 'rose_ball_gala', 'royal_lace_wedding'].includes(state.outfit)) {
            score += 45;
            feedback.push('✓ Vestido suntuoso digno da realeza monegasca');
          } else {
            feedback.push('⚠ Vista o Baile Imperial ou Baile da Rosa');
          }
          if (['royal_tiara', 'pearl_headband'].includes(state.jewelryHead)) {
            score += 35;
            feedback.push('✓ Coroa ou diadema real reluzente');
          } else {
            feedback.push('⚠ É obrigatório usar a Tiara Imperial ou Diadema');
          }
          if (state.gloves === 'opera_white_silk') {
            score += 20;
            feedback.push('✓ Luvas brancas de seda da mais estrita etiqueta real');
          } else {
            score += 10;
            feedback.push('⚠ Recomenda-se luvas de ópera em seda marfim');
          }
          return { score: Math.min(100, score), feedback };
        }
      },
      minigame: {
        type: 'waltz',
        title: 'A Valsa Real com o Príncipe Rainier',
        instruction: 'Clique nas notas douradas de valsa no momento em que passarem pela linha de ritmo harmônico (1, 2, 3...) para dançar com perfeição!',
        notes: [
          { pitch: 523.25, name: 'Dó Maior' },
          { pitch: 659.25, name: 'Mi Majestoso' },
          { pitch: 783.99, name: 'Sol Sublime' },
          { pitch: 880.00, name: 'Lá Imperial' },
          { pitch: 1046.50, name: 'Dó Celestial' }
        ]
      },
      rewards: {
        stars: 3,
        prestige: 1100,
        unlockItem: 'ocean_sapphire',
        unlockCategory: 'jewelryNeck',
        unlockName: 'A Lágrima do Oceano (Safira Real)',
        titleEarned: 'Princesa da Elegância'
      }
    },

    {
      id: 5,
      number: 'V',
      title: 'O Grande Desfile & Consagração em Paris',
      location: 'Paris • Grand Boudoir & Passarela',
      backdrop: 'assets/backgrounds/paris_penthouse.jpg',
      character: {
        name: 'Conselho Mundial da Alta Costura',
        title: 'Crítica Internacional & Paparazzi',
        icon: '🏆',
        avatarBg: '#231F2A'
      },
      synopsis: 'Com a safira recuperada e o escândalo evitado, Greyce Kelly é consagrada na Semana de Alta Costura em Paris. Como convidada de honra, ela desfilará ostentando a lendária "Lágrima do Oceano" diante dos maiores fotógrafos do planeta para estrelar a histórica capa de revista de colecionador!',
      dialogues: [
        {
          speaker: 'Inspetor Montgomery',
          text: 'A ladra confessou tudo. O Palácio de Mônaco está em festa e a imprensa internacional aclama Greyce Kelly não apenas como diva do cinema, mas como um verdadeiro ícone de inteligência e nobreza!',
          choices: [
            { text: 'A moda e a coragem caminham lado a lado.', response: 'A senhora provou isso de forma arrebatadora para o mundo inteiro.' }
          ]
        },
        {
          speaker: 'Greyce Kelly',
          text: 'Esta noite em Paris sela nosso triunfo. Que os holofotes se acendam!',
          choices: [
            { text: 'Entrar na passarela com a Lágrima do Oceano', response: 'Os fotógrafos estão a postos! Hora dos cliques em alta resolução!' }
          ]
        }
      ],
      clues: [
        {
          id: 'clue_camera',
          name: 'Câmera dos Paparazzi de Paris',
          desc: 'Centenas de flashes prontos para registrar o look do século.',
          x: 28,
          y: 75,
          icon: '📸',
          deduction: 'Cada ângulo capturará a perfeição da silhueta e o brilho da safira.'
        },
        {
          id: 'clue_trophy',
          name: 'Troféu Internacional de Distinção',
          desc: 'A mais alta condecoração concedida pelo Conselho de Alta Costura de Paris.',
          x: 72,
          y: 68,
          icon: '🏆',
          deduction: 'A vitória definitiva de Greyce Kelly na Riviera e no mundo!'
        }
      ],
      dressMission: {
        title: 'O Look Triunfal da Consagração',
        desc: 'Para a consagração histórica, Greyce deve estar usando a recém-recuperada "Lágrima do Oceano", a Tiara Real e o mais esplêndido vestido de gala.',
        check: (state) => {
          let score = 0;
          let feedback = [];
          if (state.jewelryNeck === 'ocean_sapphire') {
            score += 50;
            feedback.push('✓ A autêntica "Lágrima do Oceano" reluz no decote!');
          } else {
            feedback.push('⚠ Equipe "A Lágrima do Oceano (Safira Real)" recuperada no capítulo anterior!');
          }
          if (['royal_tiara', 'riviera_secret_mask', 'pearl_headband'].includes(state.jewelryHead)) {
            score += 30;
            feedback.push('✓ Joia real na cabeça');
          } else {
            feedback.push('⚠ Adicione a Tiara Real ou adorno de cabeça');
          }
          if (['gala_imperial', 'rose_ball_gala', 'cannes_siren', 'riviera_noir'].includes(state.outfit)) {
            score += 20;
            feedback.push('✓ Vestido de alta costura arrebatador');
          } else {
            feedback.push('⚠ Escolha um vestido de gala ou alta costura');
          }
          return { score: Math.min(100, score), feedback };
        }
      },
      minigame: {
        type: 'photo_shoot',
        title: 'Sessão Histórica de Flashes & Capa Mundial',
        instruction: 'Dispare o obturador da câmera nos 3 momentos de pose perfeita sob os holofotes de Paris para atingir a nota 10 dos críticos!',
        totalShots: 3
      },
      rewards: {
        stars: 3,
        prestige: 1500,
        unlockItem: 'vogue_riviera_mystery',
        unlockCategory: 'magazineCovers',
        unlockName: 'Capa VOGUE: A Dama do Mistério',
        titleEarned: 'Soberana Eterna da Alta Costura'
      }
    }
  ],

  trophies: [
    { id: 'first_clue', icon: '🔍', name: 'Olhar de Lince', desc: 'Encontre todas as 3 pistas em um único capítulo.', unlocked: false },
    { id: 'master_disguise', icon: '🎭', name: 'Mestre do Disfarce', desc: 'Alcance 100% de adequação em uma Missão de Traje.', unlocked: false },
    { id: 'monte_carlo_luck', icon: '🎲', name: 'Sorte em Monte Carlo', desc: 'Acerte a aposta na roleta do Cassino Imperial.', unlocked: false },
    { id: 'croqui_genius', icon: '✂️', name: 'Croqui Perfeito', desc: 'Remonte o croqui de Madame Vivienne com perfeição.', unlocked: false },
    { id: 'royal_waltz', icon: '💃', name: 'Valsa Imperial', desc: 'Complete a valsa com o Príncipe sem errar notas harmônicas.', unlocked: false },
    { id: 'sapphire_recovered', icon: '💎', name: 'A Lágrima do Oceano', desc: 'Recupere a lendária safira roubada de Mônaco.', unlocked: false },
    { id: 'cover_star', icon: '📸', name: 'Capa Histórica', desc: 'Estrele a edição comemorativa secreta da Vogue.', unlocked: false },
    { id: 'sovereign_legend', icon: '👑', name: 'Soberana da Riviera', desc: 'Conquiste todas as 15 estrelas de ouro do Modo Aventura.', unlocked: false }
  ]
};

class AdventureEngine {
  constructor() {
    this.data = ADVENTURE_DATA;
    this.currentChapterId = 1;
    this.currentPhase = 'map'; // 'map', 'dialogue', 'clues', 'dress', 'minigame', 'victory'
    this.dialogueIndex = 0;
    this.foundClues = new Set();
    this.waltzScore = 0;
    this.photoShotsDone = 0;
    this.puzzleState = [];

    this.progress = this.loadProgress();
    this.container = null;
  }

  loadProgress() {
    try {
      const saved = localStorage.getItem('gk_adventure_save');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Could not load adventure progress:', e);
    }
    return {
      unlockedChapter: 1,
      completedChapters: [],
      chapterStars: {},
      prestige: 0,
      trophies: [],
      unlockedItems: []
    };
  }

  saveProgress() {
    try {
      localStorage.setItem('gk_adventure_save', JSON.stringify(this.progress));
    } catch (e) {
      console.warn('Could not save adventure progress:', e);
    }
  }

  init() {
    this.createDomElements();
    this.setupListeners();
    this.updateStatsDisplay();
  }

  createDomElements() {
    if (document.getElementById('adventure-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'adventure-overlay';
    overlay.className = 'adventure-overlay';
    overlay.innerHTML = `
      <!-- Adventure Top Navigation Bar -->
      <header class="adv-header">
        <div class="adv-brand">
          <div class="adv-crown-badge">👑</div>
          <div class="adv-brand-texts">
            <span class="adv-title">O Enigma Real da Riviera</span>
            <span class="adv-subtitle">Modo Aventura & Investigação de Alta Costura</span>
          </div>
        </div>

        <!-- Player Adventure Stats -->
        <div class="adv-stats-bar">
          <div class="adv-stat-pill" title="Estrelas de Ouro Conquistadas">
            <span class="stat-icon">⭐</span>
            <span id="adv-total-stars" class="stat-value">0 / 15</span>
          </div>
          <div class="adv-stat-pill" title="Pontos de Prestígio Nobre">
            <span class="stat-icon">👑</span>
            <span id="adv-total-prestige" class="stat-value">0 pts</span>
          </div>
          <button id="adv-btn-trophies" class="action-btn" title="Ver Sala de Troféus e Conquistas">
            <span class="btn-icon">🏆</span>
            <span class="btn-label">Troféus</span>
          </button>
          <button id="adv-btn-back-atelier" class="action-btn primary-gold" title="Voltar ao Atelier de Moda">
            <span class="btn-icon">👗</span>
            <span class="btn-label">Atelier</span>
          </button>
        </div>
      </header>

      <!-- Main Adventure Workspace Area -->
      <main id="adv-main-area" class="adv-main-area">
        <!-- Rendered dynamically (Map or Active Chapter) -->
      </main>

      <!-- Modal: Adventure Trophy Room -->
      <div id="adv-trophies-modal" class="adv-sub-modal" style="display: none;">
        <div class="adv-sub-modal-content">
          <div class="adv-sub-modal-header">
            <h2>🏆 Galeria de Conquistas Reais</h2>
            <button class="adv-close-btn" onclick="window.adventureEngine.closeTrophies()">✕</button>
          </div>
          <p class="adv-sub-desc">Desbloqueie todos os troféus resolvendo os enigmas e mantendo a perfeição da alta costura.</p>
          <div id="adv-trophies-grid" class="adv-trophies-grid"></div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    this.container = overlay;
  }

  setupListeners() {
    // Top Bar button in main game
    const openBtn = document.getElementById('btn-open-adventure');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        window.soundEngine.playMysteryChime();
        this.open();
      });
    }

    // Floating banner button
    const banner = document.getElementById('adventure-stage-banner');
    if (banner) {
      banner.addEventListener('click', () => {
        window.soundEngine.playMysteryChime();
        this.open();
      });
    }

    // Quick action circle on stage
    const quickBtn = document.getElementById('btn-quick-adventure');
    if (quickBtn) {
      quickBtn.addEventListener('click', () => {
        window.soundEngine.playMysteryChime();
        this.open();
      });
    }

    // Back to atelier
    const backBtn = document.getElementById('adv-btn-back-atelier');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.close();
      });
    }

    // Trophies button
    const trophyBtn = document.getElementById('adv-btn-trophies');
    if (trophyBtn) {
      trophyBtn.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        this.openTrophies();
      });
    }
  }

  open() {
    if (!this.container) this.init();
    this.container.classList.add('active');
    this.renderMapView();
    this.updateStatsDisplay();
  }

  close() {
    if (this.container) {
      this.container.classList.remove('active');
    }
  }

  updateStatsDisplay() {
    let totalStars = 0;
    Object.values(this.progress.chapterStars || {}).forEach(s => totalStars += s);
    const starEl = document.getElementById('adv-total-stars');
    if (starEl) starEl.textContent = `${totalStars} / 15`;

    const prestigeEl = document.getElementById('adv-total-prestige');
    if (prestigeEl) prestigeEl.textContent = `${this.progress.prestige || 0} pts`;
  }

  // =========================================================================
  // MAP VIEW: The French Riviera & Monaco Journey
  // =========================================================================

  renderMapView() {
    this.currentPhase = 'map';
    const mainArea = document.getElementById('adv-main-area');
    if (!mainArea) return;

    let totalStars = 0;
    Object.values(this.progress.chapterStars || {}).forEach(s => totalStars += s);

    mainArea.innerHTML = `
      <div class="adv-map-container">
        <!-- Story Prologue / Title Banner -->
        <div class="adv-map-hero">
          <div class="adv-map-hero-text">
            <span class="adv-tagline">UMA INVESTIGAÇÃO DE ALTA COSTURA E MISTÉRIO REAL</span>
            <h1 class="adv-hero-title">O Enigma da Safira Perdida</h1>
            <p class="adv-hero-desc">
              Viaje por Cannes, Monte Carlo, o lendário Expresso Riviera, o Palácio de Mônaco e as passarelas de Paris. 
              Encontre pistas ocultas, monte trajes de disfarce perfeitos, vença mini-jogos e recupere a joia da realeza!
            </p>
          </div>
          <div class="adv-map-progress-pill">
            <div class="progress-info">
              <span>Progresso da Jornada:</span>
              <strong>${this.progress.completedChapters.length} de 5 Capítulos Concluídos</strong>
            </div>
            <div class="progress-bar-rail">
              <div class="progress-bar-fill" style="width: ${(this.progress.completedChapters.length / 5) * 100}%;"></div>
            </div>
          </div>
        </div>

        <!-- Interactive Map Visual Stage -->
        <div class="adv-map-board">
          <div class="adv-map-routes">
            <svg class="adv-map-route-svg" viewBox="0 0 1000 400" preserveAspectRatio="none">
              <!-- Route golden line -->
              <path d="M 120 220 Q 280 120 400 240 T 650 180 T 880 200" fill="none" stroke="rgba(212, 175, 55, 0.4)" stroke-width="4" stroke-dasharray="8 6" />
            </svg>
          </div>

          <!-- Chapter Nodes on Map -->
          <div class="adv-map-nodes">
            ${this.data.chapters.map((ch, idx) => {
              const isUnlocked = ch.id <= (this.progress.unlockedChapter || 1);
              const isCompleted = this.progress.completedChapters.includes(ch.id);
              const stars = this.progress.chapterStars[ch.id] || 0;
              const positions = [
                { left: '12%', top: '48%' },
                { left: '38%', top: '56%' },
                { left: '55%', top: '35%' },
                { left: '72%', top: '42%' },
                { left: '88%', top: '38%' }
              ];
              const pos = positions[idx] || { left: `${15 + idx * 18}%`, top: '50%' };

              return `
                <div class="adv-map-node ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}" 
                     style="left: ${pos.left}; top: ${pos.top};"
                     data-chapter-id="${ch.id}"
                     onclick="window.adventureEngine.selectChapter(${ch.id})">
                  <div class="node-pulse-ring"></div>
                  <div class="node-badge">
                    <span class="node-num">${ch.number}</span>
                  </div>
                  <div class="node-label">
                    <span class="node-location">${ch.location}</span>
                    <span class="node-title">${ch.title}</span>
                    <div class="node-stars">
                      ${[1, 2, 3].map(s => `<span class="star-icon ${s <= stars ? 'active' : ''}">★</span>`).join('')}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Bottom Selected Chapter Preview Drawer -->
        <div id="adv-chapter-drawer" class="adv-chapter-drawer">
          ${this.getChapterDrawerHTML(this.currentChapterId)}
        </div>
      </div>
    `;
  }

  getChapterDrawerHTML(chapterId) {
    const chapter = this.data.chapters.find(c => c.id === chapterId) || this.data.chapters[0];
    const isUnlocked = chapter.id <= (this.progress.unlockedChapter || 1);
    const isCompleted = this.progress.completedChapters.includes(chapter.id);
    const stars = this.progress.chapterStars[chapter.id] || 0;

    return `
      <div class="drawer-card ${isUnlocked ? 'active' : 'locked'}">
        <div class="drawer-thumb" style="background-image: url('${chapter.backdrop}');">
          <div class="drawer-thumb-overlay">
            <span class="chapter-number-badge">CAPÍTULO ${chapter.number}</span>
          </div>
        </div>
        <div class="drawer-content">
          <div class="drawer-header-row">
            <div>
              <span class="drawer-loc">📍 ${chapter.location}</span>
              <h2 class="drawer-title">${chapter.title}</h2>
            </div>
            <div class="drawer-rating-stars">
              ${[1, 2, 3].map(s => `<span class="star ${s <= stars ? 'gold' : 'dim'}">★</span>`).join('')}
            </div>
          </div>
          <p class="drawer-synopsis">${chapter.synopsis}</p>
          
          <div class="drawer-meta-row">
            <div class="drawer-npc">
              <span class="npc-icon">${chapter.character.icon}</span>
              <div class="npc-details">
                <strong class="npc-name">${chapter.character.name}</strong>
                <span class="npc-title">${chapter.character.title}</span>
              </div>
            </div>

            <div class="drawer-reward-badge">
              <span class="reward-tag">Recompensa:</span>
              <strong class="reward-name">🎁 ${chapter.rewards.unlockName}</strong>
            </div>
          </div>

          <div class="drawer-actions">
            ${isUnlocked ? `
              <button class="action-btn primary-gold large" onclick="window.adventureEngine.startChapter(${chapter.id})">
                <span class="btn-icon">🚀</span>
                <span class="btn-label">${isCompleted ? 'Jogar Novamente' : 'Iniciar Missão'}</span>
              </button>
            ` : `
              <button class="action-btn disabled large" disabled>
                <span class="btn-icon">🔒</span>
                <span class="btn-label">Bloqueado (Conclua o Capítulo Anterior)</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  selectChapter(chapterId) {
    this.currentChapterId = chapterId;
    window.soundEngine.playClick();
    const drawer = document.getElementById('adv-chapter-drawer');
    if (drawer) {
      drawer.innerHTML = this.getChapterDrawerHTML(chapterId);
    }
  }

  startChapter(chapterId) {
    this.currentChapterId = chapterId;
    this.dialogueIndex = 0;
    this.foundClues.clear();
    this.waltzScore = 0;
    this.photoShotsDone = 0;
    window.soundEngine.playMysteryChime();
    this.renderDialogueStage();
  }

  // =========================================================================
  // STAGE 1: Visual Novel Narrative Dialogues
  // =========================================================================

  renderDialogueStage() {
    this.currentPhase = 'dialogue';
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const mainArea = document.getElementById('adv-main-area');
    if (!chapter || !mainArea) return;

    const currentDialogue = chapter.dialogues[this.dialogueIndex] || chapter.dialogues[0];
    const isPlayer = currentDialogue.speaker === 'Greyce Kelly';

    mainArea.innerHTML = `
      <div class="adv-stage-view" style="background-image: linear-gradient(180deg, rgba(10,9,14,0.4) 0%, rgba(10,9,14,0.85) 100%), url('${chapter.backdrop}');">
        <!-- Stage Top Bar -->
        <div class="stage-nav-bar">
          <button class="action-btn" onclick="window.adventureEngine.renderMapView()">
            ← Voltar ao Mapa
          </button>
          <div class="stage-step-pill">
            <span>Capítulo ${chapter.number}</span> • <strong>Etapa 1/4: O Enredo</strong>
          </div>
        </div>

        <!-- Visual Novel Characters & Dialogue Box -->
        <div class="adv-novel-container">
          <div class="adv-portraits-row">
            <!-- NPC Portrait -->
            <div class="adv-portrait-box ${!isPlayer ? 'speaking' : 'dim'}">
              <div class="portrait-circle" style="background: ${chapter.character.avatarBg};">
                <span class="portrait-avatar-emoji">${chapter.character.icon}</span>
              </div>
              <span class="portrait-name">${chapter.character.name}</span>
            </div>

            <!-- Greyce Kelly Portrait -->
            <div class="adv-portrait-box ${isPlayer ? 'speaking' : 'dim'}">
              <div class="portrait-circle gk-portrait">
                <span class="portrait-avatar-emoji">👑</span>
              </div>
              <span class="portrait-name">Greyce Kelly</span>
            </div>
          </div>

          <!-- Dialogue Box Card -->
          <div class="adv-dialogue-card">
            <div class="dialogue-header">
              <span class="speaker-tag">${currentDialogue.speaker}</span>
            </div>
            <p id="adv-dialogue-text" class="dialogue-body">${currentDialogue.text}</p>
            
            <div class="dialogue-choices">
              ${(currentDialogue.choices || []).map((ch, idx) => `
                <button class="adv-choice-btn" onclick="window.adventureEngine.chooseDialogue(${idx})">
                  <span class="choice-bullet">✦</span>
                  <span class="choice-text">${ch.text}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  chooseDialogue(choiceIndex) {
    window.soundEngine.playClick();
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const currentDialogue = chapter.dialogues[this.dialogueIndex];
    const choice = currentDialogue.choices[choiceIndex];

    if (choice && choice.response) {
      const dialogueText = document.getElementById('adv-dialogue-text');
      if (dialogueText) {
        dialogueText.innerHTML = `<em>"${choice.response}"</em>`;
      }
    }

    setTimeout(() => {
      this.dialogueIndex++;
      if (this.dialogueIndex < chapter.dialogues.length) {
        this.renderDialogueStage();
      } else {
        // Move to Clue Investigation phase!
        window.soundEngine.playMysteryChime();
        this.renderClueStage();
      }
    }, 1400);
  }

  // =========================================================================
  // STAGE 2: Point & Click Scene Clue Investigation
  // =========================================================================

  renderClueStage() {
    this.currentPhase = 'clues';
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const mainArea = document.getElementById('adv-main-area');
    if (!chapter || !mainArea) return;

    mainArea.innerHTML = `
      <div class="adv-stage-view" style="background-image: linear-gradient(180deg, rgba(8,7,12,0.3) 0%, rgba(8,7,12,0.6) 100%), url('${chapter.backdrop}');">
        <!-- Stage Top Bar -->
        <div class="stage-nav-bar">
          <button class="action-btn" onclick="window.adventureEngine.renderMapView()">
            ← Voltar ao Mapa
          </button>
          <div class="stage-step-pill">
            <span>Capítulo ${chapter.number}</span> • <strong>Etapa 2/4: Investigar Pistas na Cena</strong>
          </div>
          <div class="stage-clues-pill">
            <span>Pistas: </span>
            <strong id="adv-clues-count">${this.foundClues.size} / ${chapter.clues.length}</strong>
          </div>
        </div>

        <!-- Clue Scene View with Interactive Hotspots -->
        <div class="adv-clue-stage-area" id="adv-clue-stage-area">
          <div class="clue-instruction-banner">
            <span>🔍 Passe o cursor pelo cenário e clique nos pontos cintilantes para inspecionar os vestígios da ladra!</span>
          </div>

          <!-- Hotspots placed across the background -->
          ${chapter.clues.map(clue => {
            const isFound = this.foundClues.has(clue.id);
            return `
              <div class="adv-hotspot ${isFound ? 'found' : ''}" 
                   style="left: ${clue.x}%; top: ${clue.y}%;"
                   onclick="window.adventureEngine.inspectClue('${clue.id}')"
                   title="Inspecionar vestígio">
                <div class="hotspot-pulse"></div>
                <div class="hotspot-icon">${isFound ? '✓' : '✨'}</div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Bottom Clue Inventory Row -->
        <div class="adv-clue-inventory-bar">
          <div class="clue-cards-list">
            ${chapter.clues.map(clue => {
              const isFound = this.foundClues.has(clue.id);
              return `
                <div class="clue-badge-item ${isFound ? 'revealed' : 'hidden'}">
                  <span class="clue-item-icon">${isFound ? clue.icon : '❓'}</span>
                  <div class="clue-item-texts">
                    <strong class="clue-item-name">${isFound ? clue.name : 'Pista Oculta'}</strong>
                    <span class="clue-item-sub">${isFound ? 'Identificada' : 'Aguardando busca'}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="clue-actions">
            ${this.foundClues.size === chapter.clues.length ? `
              <button class="action-btn primary-gold large pulse" onclick="window.adventureEngine.renderDressMissionStage()">
                <span>Avançar para Missão de Traje ➔</span>
              </button>
            ` : `
              <button class="action-btn disabled large" disabled>
                <span>Encontre todas as ${chapter.clues.length} pistas</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  inspectClue(clueId) {
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const clue = chapter.clues.find(c => c.id === clueId);
    if (!clue) return;

    this.foundClues.add(clueId);
    window.soundEngine.playSparkle();

    // Check achievement for finding clues
    if (this.foundClues.size === chapter.clues.length) {
      this.unlockTrophy('first_clue');
    }

    // Show Clue Detail Modal
    const modal = document.createElement('div');
    modal.className = 'adv-clue-popup';
    modal.innerHTML = `
      <div class="adv-clue-popup-card">
        <div class="popup-icon-ring">${clue.icon}</div>
        <span class="popup-tag">PISTA DESCOBERTA</span>
        <h3 class="popup-title">${clue.name}</h3>
        <p class="popup-desc">${clue.desc}</p>
        
        <div class="popup-deduction-box">
          <span class="deduction-label">Dedução de Greyce Kelly:</span>
          <p class="deduction-text">“${clue.deduction}”</p>
        </div>

        <button class="action-btn primary-gold" onclick="this.closest('.adv-clue-popup').remove(); window.adventureEngine.renderClueStage();">
          Guardar no Dossiê
        </button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  // =========================================================================
  // STAGE 3: Haute Couture Dress-up Mission Check
  // =========================================================================

  renderDressMissionStage() {
    this.currentPhase = 'dress';
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const mainArea = document.getElementById('adv-main-area');
    if (!chapter || !mainArea) return;

    const mission = chapter.dressMission;
    const currentGameState = window.game ? window.game.state : {};
    const evaluation = mission.check(currentGameState);

    mainArea.innerHTML = `
      <div class="adv-stage-view" style="background-image: linear-gradient(180deg, rgba(12,11,16,0.6) 0%, rgba(12,11,16,0.92) 100%), url('${chapter.backdrop}');">
        <!-- Stage Top Bar -->
        <div class="stage-nav-bar">
          <button class="action-btn" onclick="window.adventureEngine.renderClueStage()">
            ← Voltar às Pistas
          </button>
          <div class="stage-step-pill">
            <span>Capítulo ${chapter.number}</span> • <strong>Etapa 3/4: Desafio de Traje & Disfarce</strong>
          </div>
        </div>

        <div class="adv-dress-workspace">
          <!-- Left: Current Look Avatar Showcase -->
          <div class="adv-dress-avatar-box">
            <div id="adv-mission-avatar" class="adv-mission-avatar-container">
              <!-- Live avatar will render here -->
            </div>
            <div class="adv-dress-avatar-meta">
              <span>Seu Look Atual para a Missão</span>
            </div>
          </div>

          <!-- Right: Mission Briefing & Compliance Meter -->
          <div class="adv-dress-briefing-card">
            <div class="briefing-header">
              <span class="briefing-badge">CÓDIGO DE VESTIMENTA EXIGIDO</span>
              <h2 class="briefing-title">${mission.title}</h2>
              <p class="briefing-desc">${mission.desc}</p>
            </div>

            <!-- Compliance Score Bar -->
            <div class="compliance-box">
              <div class="compliance-header">
                <span>Adequação do Traje aos Protocolos:</span>
                <strong class="score-percent ${evaluation.score >= 80 ? 'good' : 'warning'}">${evaluation.score}%</strong>
              </div>
              <div class="compliance-rail">
                <div class="compliance-bar" style="width: ${evaluation.score}%;"></div>
              </div>
            </div>

            <!-- Feedback Checklist -->
            <div class="compliance-checklist">
              ${evaluation.feedback.map(item => `
                <div class="checklist-item ${item.startsWith('✓') ? 'passed' : 'pending'}">
                  ${item}
                </div>
              `).join('')}
            </div>

            <div class="briefing-actions">
              <button class="action-btn" onclick="window.adventureEngine.openAtelierForAdjustment()">
                <span class="btn-icon">👗</span>
                <span class="btn-label">Ajustar Peças no Atelier</span>
              </button>

              ${evaluation.score >= 70 ? `
                <button class="action-btn primary-gold large pulse" onclick="window.adventureEngine.renderMinigameStage()">
                  <span class="btn-icon">✨</span>
                  <span class="btn-label">Apresentar-se e Continuar ➔</span>
                </button>
              ` : `
                <button class="action-btn disabled large" disabled title="Ajuste o look para atingir pelo menos 70%">
                  <span class="btn-icon">⚠</span>
                  <span class="btn-label">Adequação Mínima: 70%</span>
                </button>
              `}
            </div>
          </div>
        </div>
      </div>
    `;

    // Render live avatar inside container
    if (window.game && window.game.state) {
      const avatarEng = new AvatarEngine('adv-mission-avatar');
      avatarEng.render(window.game.state);
    }

    if (evaluation.score === 100) {
      this.unlockTrophy('master_disguise');
    }
  }

  openAtelierForAdjustment() {
    window.soundEngine.playFabric();
    this.close();
    // Return to wardrobe tab
    if (window.game) {
      window.game.switchTab('outfits');
    }
  }

  // =========================================================================
  // STAGE 4: Interactive Unique Mini-games
  // =========================================================================

  renderMinigameStage() {
    this.currentPhase = 'minigame';
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const mainArea = document.getElementById('adv-main-area');
    if (!chapter || !mainArea) return;

    const mg = chapter.minigame;

    let minigameHTML = '';
    if (mg.type === 'cipher') {
      minigameHTML = this.getCipherMinigameHTML(mg);
    } else if (mg.type === 'roulette') {
      minigameHTML = this.getRouletteMinigameHTML(mg);
    } else if (mg.type === 'puzzle') {
      minigameHTML = this.getPuzzleMinigameHTML(mg);
    } else if (mg.type === 'waltz') {
      minigameHTML = this.getWaltzMinigameHTML(mg);
    } else if (mg.type === 'photo_shoot') {
      minigameHTML = this.getPhotoMinigameHTML(mg);
    }

    mainArea.innerHTML = `
      <div class="adv-stage-view" style="background-image: linear-gradient(180deg, rgba(10,9,14,0.5) 0%, rgba(10,9,14,0.92) 100%), url('${chapter.backdrop}');">
        <!-- Stage Top Bar -->
        <div class="stage-nav-bar">
          <button class="action-btn" onclick="window.adventureEngine.renderDressMissionStage()">
            ← Voltar ao Traje
          </button>
          <div class="stage-step-pill">
            <span>Capítulo ${chapter.number}</span> • <strong>Etapa 4/4: O Desafio Decisivo</strong>
          </div>
        </div>

        <div class="adv-minigame-card">
          <span class="minigame-tag">MINI-JOGO DE AVENTURA</span>
          <h2 class="minigame-title">${mg.title}</h2>
          <p class="minigame-instruction">${mg.instruction}</p>

          <div id="adv-minigame-content" class="minigame-interactive-body">
            ${minigameHTML}
          </div>
        </div>
      </div>
    `;

    // Initialize specific minigame behaviors
    if (mg.type === 'cipher') {
      this.initCipher(mg);
    } else if (mg.type === 'puzzle') {
      this.initPuzzle(mg);
    }
  }

  // --- 1. Cipher Minigame (Anagram) ---
  getCipherMinigameHTML(mg) {
    return `
      <div class="cipher-board">
        <div class="cipher-slots" id="cipher-slots">
          <!-- Filled dynamically by initCipher -->
        </div>
        <div class="cipher-letters-pool" id="cipher-pool">
          <!-- Letter buttons -->
        </div>
        <div class="cipher-hint-box">
          <span>💡 Dica:</span> <em>${mg.hint}</em>
        </div>
        <div class="cipher-actions">
          <button class="action-btn" onclick="window.adventureEngine.resetCipher()">
            Limpar Letras
          </button>
        </div>
      </div>
    `;
  }

  initCipher(mg) {
    this.cipherWord = [];
    this.cipherTarget = mg.solution;
    this.cipherPool = [...mg.scrambled];
    this.renderCipherElements();
  }

  renderCipherElements() {
    const slots = document.getElementById('cipher-slots');
    const pool = document.getElementById('cipher-pool');
    if (!slots || !pool) return;

    slots.innerHTML = this.cipherTarget.split('').map((_, i) => `
      <div class="cipher-slot ${this.cipherWord[i] ? 'filled' : ''}">${this.cipherWord[i] || ''}</div>
    `).join('');

    pool.innerHTML = this.cipherPool.map((letter, idx) => `
      <button class="cipher-letter-btn" onclick="window.adventureEngine.pickCipherLetter(${idx})">
        ${letter}
      </button>
    `).join('');

    if (this.cipherWord.join('') === this.cipherTarget) {
      window.soundEngine.playRoyalFanfare();
      setTimeout(() => this.completeChapter(), 600);
    }
  }

  pickCipherLetter(index) {
    window.soundEngine.playClick();
    const letter = this.cipherPool[index];
    if (!letter) return;
    this.cipherWord.push(letter);
    this.cipherPool.splice(index, 1);
    this.renderCipherElements();
  }

  resetCipher() {
    window.soundEngine.playClick();
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    this.initCipher(chapter.minigame);
  }

  // --- 2. Roulette Minigame ---
  getRouletteMinigameHTML(mg) {
    return `
      <div class="roulette-board">
        <div class="roulette-wheel-art" id="roulette-wheel">
          <div class="wheel-center-circle">
            <span class="wheel-icon">👑</span>
          </div>
        </div>

        <div class="roulette-options-grid">
          ${mg.options.map(opt => `
            <button class="roulette-bet-btn" onclick="window.adventureEngine.spinRoulette('${opt.id}')">
              ${opt.label}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  spinRoulette(betId) {
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    const wheel = document.getElementById('roulette-wheel');
    if (wheel) {
      wheel.classList.add('spinning');
    }

    window.soundEngine.playRoulette();

    setTimeout(() => {
      if (wheel) wheel.classList.remove('spinning');
      if (betId === chapter.minigame.winningOption) {
        window.soundEngine.playRoyalFanfare();
        this.unlockTrophy('monte_carlo_luck');
        this.completeChapter();
      } else {
        alert('A bola parou em outra casa! Lembre-se da dica da Baronesa sobre o número 7 e tente novamente!');
      }
    }, 2100);
  }

  // --- 3. Haute Couture Sketch Puzzle ---
  getPuzzleMinigameHTML(mg) {
    return `
      <div class="puzzle-board">
        <div id="puzzle-slots-container" class="puzzle-grid">
          <!-- Populated by initPuzzle -->
        </div>
        <div class="puzzle-info-msg">
          <span>Clique nas peças para trocá-las de posição até ordenar o croqui perfeitamente de 1 a 4!</span>
        </div>
      </div>
    `;
  }

  initPuzzle(mg) {
    this.puzzlePieces = JSON.parse(JSON.stringify(mg.pieces));
    this.selectedPieceIdx = null;
    this.renderPuzzlePieces();
  }

  renderPuzzlePieces() {
    const container = document.getElementById('puzzle-slots-container');
    if (!container) return;

    container.innerHTML = this.puzzlePieces.map((p, idx) => `
      <div class="puzzle-tile ${this.selectedPieceIdx === idx ? 'selected' : ''}" 
           onclick="window.adventureEngine.clickPuzzlePiece(${idx})">
        <span class="tile-number">${idx + 1}</span>
        <div class="tile-label">${p.label}</div>
      </div>
    `).join('');

    // Check if solved
    const isSolved = this.puzzlePieces.every((p, idx) => p.correctIndex === idx);
    if (isSolved) {
      window.soundEngine.playRoyalFanfare();
      this.unlockTrophy('croqui_genius');
      setTimeout(() => this.completeChapter(), 600);
    }
  }

  clickPuzzlePiece(idx) {
    window.soundEngine.playPuzzleSnap();
    if (this.selectedPieceIdx === null) {
      this.selectedPieceIdx = idx;
    } else {
      // Swap pieces
      const temp = this.puzzlePieces[this.selectedPieceIdx];
      this.puzzlePieces[this.selectedPieceIdx] = this.puzzlePieces[idx];
      this.puzzlePieces[idx] = temp;
      this.selectedPieceIdx = null;
    }
    this.renderPuzzlePieces();
  }

  // --- 4. Royal Waltz Rhythm Minigame ---
  getWaltzMinigameHTML(mg) {
    return `
      <div class="waltz-board">
        <div class="waltz-metronome">
          <div class="metronome-tempo">Compasso 3/4 • Valsa Nobre Imperial</div>
        </div>

        <div class="waltz-notes-track" id="waltz-track">
          ${mg.notes.map((n, idx) => `
            <button class="waltz-note-btn" id="waltz-btn-${idx}" onclick="window.adventureEngine.hitWaltzNote(${idx}, ${n.pitch})">
              <span class="note-icon">🎵</span>
              <span class="note-label">${n.name}</span>
            </button>
          `).join('')}
        </div>

        <div id="waltz-feedback" class="waltz-feedback">
          <span>Clique nas 5 notas na sequência clássica da esquerda para a direita!</span>
        </div>
      </div>
    `;
  }

  hitWaltzNote(idx, pitch) {
    window.soundEngine.playWaltzNote(pitch);
    const btn = document.getElementById(`waltz-btn-${idx}`);
    if (btn) btn.classList.add('hit');

    this.waltzScore++;
    const fb = document.getElementById('waltz-feedback');
    if (fb) {
      fb.innerHTML = `<span class="good">✨ Passo Harmonioso! (${this.waltzScore} / 5)</span>`;
    }

    if (this.waltzScore >= 5) {
      this.unlockTrophy('royal_waltz');
      this.unlockTrophy('sapphire_recovered');
      window.soundEngine.playRoyalFanfare();
      setTimeout(() => this.completeChapter(), 800);
    }
  }

  // --- 5. Paris Grand Shoot Minigame ---
  getPhotoMinigameHTML(mg) {
    return `
      <div class="photo-shoot-board">
        <div class="photo-camera-viewfinder">
          <div class="viewfinder-lens">
            <span class="lens-crown">💎</span>
            <div class="lens-caption">O RETORNO TRIUNFAL DA SAFIRA REAL</div>
          </div>
          <div class="viewfinder-hud">
            <span>Flashes Disparados: <strong id="photo-shots-num">0</strong> / 3</span>
          </div>
        </div>

        <div class="photo-actions">
          <button class="action-btn primary-gold large pulse" onclick="window.adventureEngine.snapParisPhoto()">
            <span class="btn-icon">📸</span>
            <span class="btn-label">Disparar Flash dos Paparazzi</span>
          </button>
        </div>
      </div>
    `;
  }

  snapParisPhoto() {
    window.soundEngine.playCamera();
    this.photoShotsDone++;
    
    // Flash effect
    const flash = document.getElementById('camera-flash');
    if (flash) {
      flash.classList.add('flash');
      setTimeout(() => flash.classList.remove('flash'), 300);
    }

    const shotsNum = document.getElementById('photo-shots-num');
    if (shotsNum) shotsNum.textContent = this.photoShotsDone;

    if (this.photoShotsDone >= 3) {
      this.unlockTrophy('cover_star');
      window.soundEngine.playRoyalFanfare();
      setTimeout(() => this.completeChapter(), 800);
    }
  }

  // =========================================================================
  // STAGE 5: Chapter Victory & Unlock Rewards
  // =========================================================================

  completeChapter() {
    this.currentPhase = 'victory';
    const chapter = this.data.chapters.find(c => c.id === this.currentChapterId);
    if (!chapter) return;

    // Calculate stars & rewards
    const starsEarned = 3;
    this.progress.chapterStars[chapter.id] = starsEarned;
    this.progress.prestige += chapter.rewards.prestige;

    if (!this.progress.completedChapters.includes(chapter.id)) {
      this.progress.completedChapters.push(chapter.id);
    }

    if (chapter.id >= (this.progress.unlockedChapter || 1) && chapter.id < 5) {
      this.progress.unlockedChapter = chapter.id + 1;
    }

    if (!this.progress.unlockedItems.includes(chapter.rewards.unlockItem)) {
      this.progress.unlockedItems.push(chapter.rewards.unlockItem);
    }

    if (this.progress.completedChapters.length === 5) {
      this.unlockTrophy('sovereign_legend');
    }

    this.saveProgress();
    this.updateStatsDisplay();

    // Render Victory Screen
    const mainArea = document.getElementById('adv-main-area');
    if (!mainArea) return;

    mainArea.innerHTML = `
      <div class="adv-victory-container">
        <div class="victory-crown-icon">👑</div>
        <span class="victory-tag">MISSÃO CUMPRIDA COM PERFEIÇÃO</span>
        <h1 class="victory-title">Capítulo ${chapter.number} Concluído!</h1>
        <div class="victory-stars">
          ${[1, 2, 3].map(() => `<span class="star-gold">★</span>`).join('')}
        </div>

        <div class="victory-card">
          <div class="victory-reward-box">
            <span class="reward-box-tag">NOVO ITEM DE ALTA COSTURA DESBLOQUEADO</span>
            <div class="reward-item-row">
              <span class="reward-icon">🎁</span>
              <div class="reward-texts">
                <strong>${chapter.rewards.unlockName}</strong>
                <span>Disponível permanentemente no seu Atelier e Lookbook!</span>
              </div>
            </div>
          </div>

          <div class="victory-stats-summary">
            <div class="summary-pill">
              <span>Prestígio Nobre:</span>
              <strong>+${chapter.rewards.prestige} pts</strong>
            </div>
            <div class="summary-pill">
              <span>Título Concedido:</span>
              <strong>${chapter.rewards.titleEarned}</strong>
            </div>
          </div>

          <div class="victory-actions">
            <button class="action-btn" onclick="window.adventureEngine.renderMapView()">
              🗺️ Voltar ao Mapa da Riviera
            </button>

            ${chapter.id < 5 ? `
              <button class="action-btn primary-gold large pulse" onclick="window.adventureEngine.startChapter(${chapter.id + 1})">
                Avançar para o Capítulo ${chapter.id + 1} ➔
              </button>
            ` : `
              <button class="action-btn primary-gold large pulse" onclick="window.adventureEngine.openTrophies()">
                🏆 Ver Sala de Conquistas Reais
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // TROPHY & ACHIEVEMENT SYSTEM
  // =========================================================================

  unlockTrophy(trophyId) {
    if (!this.progress.trophies) this.progress.trophies = [];
    if (!this.progress.trophies.includes(trophyId)) {
      this.progress.trophies.push(trophyId);
      this.saveProgress();
      this.showTrophyToast(trophyId);
    }
  }

  showTrophyToast(trophyId) {
    const trophy = this.data.trophies.find(t => t.id === trophyId);
    if (!trophy) return;

    window.soundEngine.playSparkle();
    const toast = document.createElement('div');
    toast.className = 'adv-trophy-toast';
    toast.innerHTML = `
      <div class="toast-icon">${trophy.icon}</div>
      <div class="toast-texts">
        <span class="toast-title">CONQUISTA REPUTADA!</span>
        <strong class="toast-name">${trophy.name}</strong>
      </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  openTrophies() {
    const modal = document.getElementById('adv-trophies-modal');
    const grid = document.getElementById('adv-trophies-grid');
    if (!modal || !grid) return;

    grid.innerHTML = this.data.trophies.map(t => {
      const isUnlocked = (this.progress.trophies || []).includes(t.id);
      return `
        <div class="adv-trophy-card ${isUnlocked ? 'unlocked' : 'locked'}">
          <div class="trophy-badge">${isUnlocked ? t.icon : '🔒'}</div>
          <div class="trophy-details">
            <strong class="trophy-title">${t.name}</strong>
            <p class="trophy-desc">${t.desc}</p>
            <span class="trophy-status">${isUnlocked ? '✓ Conquistado' : 'Ainda não desbloqueado'}</span>
          </div>
        </div>
      `;
    }).join('');

    modal.style.display = 'flex';
  }

  closeTrophies() {
    const modal = document.getElementById('adv-trophies-modal');
    if (modal) modal.style.display = 'none';
  }
}

// Global adventure engine singleton
window.adventureEngine = new AdventureEngine();
