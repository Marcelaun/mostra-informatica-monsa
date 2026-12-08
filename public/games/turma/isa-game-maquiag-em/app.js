// Isa Glam Studio - Lógica Principal da Aplicação
// Interatividade, gerenciamento de estado, renderização em tempo real e exportação de foto

document.addEventListener('DOMContentLoaded', () => {
    const characterContainer = document.getElementById('character-container');
    const categoryTabsContainer = document.getElementById('category-tabs');
    const toolContentContainer = document.getElementById('tool-content');
    const toast = document.getElementById('glam-toast');
    const toastMsg = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');

    let currentCategory = 'skin';
    let beforeState = null;
    let isShowingBefore = false;

    // Definição das Categorias e Opções de Maquiagem
    const CATEGORIES = [
        { id: 'skin', label: 'Pele & Rosto', icon: '🧴' },
        { id: 'eyeshadow', label: 'Sombras', icon: '✨' },
        { id: 'eyes', label: 'Delineador & Olhos', icon: '👁️' },
        { id: 'eyebrows', label: 'Sobrancelhas', icon: '🪄' },
        { id: 'blush', label: 'Blush & Glow', icon: '🌸' },
        { id: 'lips', label: 'Batom & Gloss', icon: '💄' },
        { id: 'hair', label: 'Penteados', icon: '💇' },
        { id: 'accessories', label: 'Joias & Óculos', icon: '💎' },
        { id: 'outfit', label: 'Roupas', icon: '👗' },
        { id: 'background', label: 'Cenários', icon: '🌇' }
    ];

    // Paletas de Cores Pré-definidas
    const PALETTES = {
        eyeshadow: [
            { name: 'Magenta Glam', color: '#b83280' },
            { name: 'Ouro Real', color: '#d4af37' },
            { name: 'Roxo Ametista', color: '#6b46c1' },
            { name: 'Azul Safira', color: '#2b6cb0' },
            { name: 'Cobre Quente', color: '#c05621' },
            { name: 'Esmeralda', color: '#276749' },
            { name: 'Preto Smokey', color: '#1a202c' },
            { name: 'Nude Rosé', color: '#dd6b20' },
            { name: 'Rosa Pastel', color: '#f472b6' },
            { name: 'Prata Glacial', color: '#a0aec0' }
        ],
        eyeshadowSecondary: [
            { name: 'Dourado Shimmer', color: '#ecc94b' },
            { name: 'Champagne Brilho', color: '#fef08a' },
            { name: 'Rosa Bebê', color: '#fbb6ce' },
            { name: 'Lilás Claro', color: '#d6bcfa' },
            { name: 'Pérola Iluminada', color: '#ffffff' },
            { name: 'Turquesa Glow', color: '#4fd1c5' },
            { name: 'Pêssego Gold', color: '#fbd38d' }
        ],
        eyeliner: [
            { name: 'Preto Ônix', color: '#111111' },
            { name: 'Marrom Café', color: '#3d2314' },
            { name: 'Dourado Metálico', color: '#d4af37' },
            { name: 'Vinho Bordô', color: '#541527' },
            { name: 'Azul Marinho', color: '#1a365d' }
        ],
        eyebrows: [
            { name: 'Preto', color: '#1a100a' },
            { name: 'Castanho Chocolate', color: '#3d2314' },
            { name: 'Loiro Mel', color: '#7b5722' },
            { name: 'Ruivo', color: '#822712' },
            { name: 'Cinza Grafite', color: '#4a5568' }
        ],
        blush: [
            { name: 'Rosado Soft', color: '#f56565' },
            { name: 'Pêssego Dourado', color: '#ed8936' },
            { name: 'Terracota Chic', color: '#c53030' },
            { name: 'Vinho Elegante', color: '#97266d' },
            { name: 'Coral Radiante', color: '#ff708f' }
        ],
        highlighter: [
            { name: 'Champagne Glow', color: '#fff8db' },
            { name: 'Dourado Quente', color: '#fef08a' },
            { name: 'Rosé Luminoso', color: '#fce7f3' },
            { name: 'Pérola Pura', color: '#ffffff' }
        ],
        lipstick: [
            { name: 'Vermelho Scarlett', color: '#c53030' },
            { name: 'Vinho Marsala', color: '#800020' },
            { name: 'Nude Clássico', color: '#c48b71' },
            { name: 'Rosa Chic', color: '#db2777' },
            { name: 'Marrom Canela', color: '#824936' },
            { name: 'Pêssego Glossy', color: '#f687b3' },
            { name: 'Roxo Vamp', color: '#581c87' },
            { name: 'Coral Pop', color: '#ea580c' },
            { name: 'Rosa Bebê', color: '#f472b6' },
            { name: 'Framboesa', color: '#9f1239' }
        ],
        outfitColors: [
            { name: 'Borgonha Gala', color: '#800020' },
            { name: 'Preto Noite', color: '#18181b' },
            { name: 'Verde Esmeralda', color: '#064e3b' },
            { name: 'Azul Safira Real', color: '#1e3a8a' },
            { name: 'Dourado Ouro', color: '#b45309' },
            { name: 'Rosa Barbiecore', color: '#db2777' },
            { name: 'Branco Pérola', color: '#f1f5f9' },
            { name: 'Roxo Real', color: '#581c87' }
        ]
    };

    // Atualiza a visualização do personagem
    function updateCharacterView() {
        characterContainer.innerHTML = window.characterRenderer.renderSVG();
    }

    const isRealModel = () => window.characterRenderer.state.model === 'real';

    // Aviso exibido em categorias que só funcionam na modelo ilustrada
    function createRealModeNote(text) {
        const note = document.createElement('div');
        note.className = 'tool-group';
        note.innerHTML = `<div class="tool-group-title">📷 Modelo Real</div>
            <p style="font-size: 13px; color: var(--text-muted); line-height: 1.5; margin: 0;">${text}</p>`;
        return note;
    }

    // Mostra Toast
    function showToast(icon, message) {
        toastIcon.textContent = icon;
        toastMsg.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    }

    // Renderiza as Abas de Categoria
    function renderCategoryTabs() {
        categoryTabsContainer.innerHTML = '';
        CATEGORIES.forEach(cat => {
            const tab = document.createElement('button');
            tab.className = `category-tab ${cat.id === currentCategory ? 'active' : ''}`;
            tab.innerHTML = `<span class="category-tab-icon">${cat.icon}</span><span>${cat.label}</span>`;
            tab.addEventListener('click', () => {
                currentCategory = cat.id;
                renderCategoryTabs();
                renderToolContent();
                window.soundManager.playClick();
            });
            categoryTabsContainer.appendChild(tab);
        });
    }

    // Cria um Swatch de Cor
    function createColorSwatch(color, isActive, onClick, title = '') {
        const swatch = document.createElement('div');
        swatch.className = `color-swatch ${isActive ? 'active' : ''}`;
        swatch.style.backgroundColor = color;
        if (title) swatch.title = title;
        swatch.addEventListener('click', () => {
            onClick();
            window.soundManager.playBrush();
            updateCharacterView();
            renderToolContent();
        });
        return swatch;
    }

    // Cria um Card de Estilo
    function createStyleCard(icon, label, isActive, onClick) {
        const card = document.createElement('div');
        card.className = `style-card ${isActive ? 'active' : ''}`;
        card.innerHTML = `
            <span class="style-card-icon">${icon}</span>
            <span class="style-card-label">${label}</span>
        `;
        card.addEventListener('click', () => {
            onClick();
            window.soundManager.playClick();
            updateCharacterView();
            renderToolContent();
        });
        return card;
    }

    // Renderiza as Ferramentas da Categoria Ativa
    function renderToolContent() {
        toolContentContainer.innerHTML = '';
        const state = window.characterRenderer.state;

        if (currentCategory === 'skin') {
            // 1. Tom de Pele
            const groupSkin = document.createElement('div');
            groupSkin.className = 'tool-group';
            groupSkin.innerHTML = `<div class="tool-group-title">Tom de Pele da Modelo</div>`;
            const swatchesSkin = document.createElement('div');
            swatchesSkin.className = 'swatches-grid';
            SKIN_TONES.forEach(tone => {
                const swatch = createColorSwatch(tone.base, state.skinTone === tone.id, () => {
                    state.skinTone = tone.id;
                    showToast('✨', `Tom ${tone.name} selecionado`);
                }, tone.name);
                swatchesSkin.appendChild(swatch);
            });
            groupSkin.appendChild(swatchesSkin);
            toolContentContainer.appendChild(groupSkin);

            // 2. Detalhes Especiais (Sardas e Cristais)
            const groupGems = document.createElement('div');
            groupGems.className = 'tool-group';
            groupGems.innerHTML = `<div class="tool-group-title">Sardas & Cristais Faciais</div>`;
            const gridGems = document.createElement('div');
            gridGems.className = 'options-grid';
            const gemStyles = [
                { id: 'none', icon: '🚫', label: 'Nenhum' },
                { id: 'freckles', icon: '✨', label: 'Sardas' },
                { id: 'tears', icon: '💎', label: 'Euphoria' },
                { id: 'brows', icon: '⭐', label: 'Sobrancelha' },
                { id: 'star', icon: '🌟', label: 'Estrela' }
            ];
            gemStyles.forEach(item => {
                gridGems.appendChild(createStyleCard(item.icon, item.label, state.faceGems.style === item.id, () => {
                    state.faceGems.style = item.id;
                    window.soundManager.playSparkle();
                }));
            });
            groupGems.appendChild(gridGems);
            toolContentContainer.appendChild(groupGems);
        }

        else if (currentCategory === 'eyeshadow') {
            // 1. Estilo da Sombra
            const groupStyle = document.createElement('div');
            groupStyle.className = 'tool-group';
            groupStyle.innerHTML = `<div class="tool-group-title">Estilo da Sombra</div>`;
            const gridStyle = document.createElement('div');
            gridStyle.className = 'options-grid';
            const shadowStyles = [
                { id: 'glamWing', icon: '🪶', label: 'Asa Glam' },
                { id: 'cutCrease', icon: '📐', label: 'Cut Crease' },
                { id: 'smokey', icon: '💨', label: 'Smokey Eyes' },
                { id: 'halo', icon: '💫', label: 'Halo Glow' },
                { id: 'sunset', icon: '🌅', label: 'Pôr do Sol' },
                { id: 'none', icon: '🚫', label: 'Sem Sombra' }
            ];
            shadowStyles.forEach(item => {
                gridStyle.appendChild(createStyleCard(item.icon, item.label, state.eyeshadow.style === item.id, () => {
                    state.eyeshadow.style = item.id;
                    if (state.eyeshadow.intensity === 0) state.eyeshadow.intensity = 0.85;
                }));
            });
            groupStyle.appendChild(gridStyle);
            toolContentContainer.appendChild(groupStyle);

            if (state.eyeshadow.style !== 'none') {
                // 2. Cor Principal da Sombra
                const groupColor = document.createElement('div');
                groupColor.className = 'tool-group';
                groupColor.innerHTML = `<div class="tool-group-title">Cor Principal da Sombra</div>`;
                const swatchesColor = document.createElement('div');
                swatchesColor.className = 'swatches-grid';
                PALETTES.eyeshadow.forEach(p => {
                    swatchesColor.appendChild(createColorSwatch(p.color, state.eyeshadow.primary === p.color, () => {
                        state.eyeshadow.primary = p.color;
                    }, p.name));
                });
                groupColor.appendChild(swatchesColor);
                toolContentContainer.appendChild(groupColor);

                // 3. Cor Secundária / Côncavo
                const groupSecColor = document.createElement('div');
                groupSecColor.className = 'tool-group';
                groupSecColor.innerHTML = `<div class="tool-group-title">Cor de Destaque / Iluminação</div>`;
                const swatchesSec = document.createElement('div');
                swatchesSec.className = 'swatches-grid';
                PALETTES.eyeshadowSecondary.forEach(p => {
                    swatchesSec.appendChild(createColorSwatch(p.color, state.eyeshadow.secondary === p.color, () => {
                        state.eyeshadow.secondary = p.color;
                    }, p.name));
                });
                groupSecColor.appendChild(swatchesSec);
                toolContentContainer.appendChild(groupSecColor);

                // 4. Efeito Glitter
                const groupGlitter = document.createElement('div');
                groupGlitter.className = 'tool-group';
                const glitterToggle = document.createElement('div');
                glitterToggle.className = `toggle-row ${state.eyeshadow.glitter ? 'active' : ''}`;
                glitterToggle.innerHTML = `
                    <span>✨ Efeito Glitter Cintilante</span>
                    <div class="toggle-switch"></div>
                `;
                glitterToggle.addEventListener('click', () => {
                    state.eyeshadow.glitter = !state.eyeshadow.glitter;
                    window.soundManager.playSparkle();
                    updateCharacterView();
                    renderToolContent();
                });
                groupGlitter.appendChild(glitterToggle);
                toolContentContainer.appendChild(groupGlitter);

                // 5. Slider de Intensidade
                const groupSlider = document.createElement('div');
                groupSlider.className = 'tool-group';
                groupSlider.innerHTML = `
                    <div class="slider-container">
                        <div class="slider-label-row">
                            <span>Intensidade da Sombra</span>
                            <span class="slider-value">${Math.round(state.eyeshadow.intensity * 100)}%</span>
                        </div>
                        <input type="range" class="glam-slider" min="0.2" max="1" step="0.05" value="${state.eyeshadow.intensity}">
                    </div>
                `;
                const slider = groupSlider.querySelector('input');
                slider.addEventListener('input', (e) => {
                    state.eyeshadow.intensity = parseFloat(e.target.value);
                    groupSlider.querySelector('.slider-value').textContent = `${Math.round(state.eyeshadow.intensity * 100)}%`;
                    updateCharacterView();
                });
                toolContentContainer.appendChild(groupSlider);
            }
        }

        else if (currentCategory === 'eyes') {
            // 1. Cor dos Olhos / Lentes
            const groupEyes = document.createElement('div');
            groupEyes.className = 'tool-group';
            groupEyes.innerHTML = `<div class="tool-group-title">Lentes de Contato / Olhos</div>`;
            const swatchesEye = document.createElement('div');
            swatchesEye.className = 'swatches-grid';
            EYE_COLORS.forEach(eColor => {
                swatchesEye.appendChild(createColorSwatch(eColor.primary, state.eyeColor === eColor.id, () => {
                    state.eyeColor = eColor.id;
                    showToast('👁️', `Lente ${eColor.name} aplicada`);
                }, eColor.name));
            });
            groupEyes.appendChild(swatchesEye);
            toolContentContainer.appendChild(groupEyes);

            // 2. Estilo do Delineador
            const groupLiner = document.createElement('div');
            groupLiner.className = 'tool-group';
            groupLiner.innerHTML = `<div class="tool-group-title">Estilo do Delineador</div>`;
            const gridLiner = document.createElement('div');
            gridLiner.className = 'options-grid';
            const linerStyles = [
                { id: 'cat', icon: '🐱', label: 'Gatinho' },
                { id: 'bold', icon: '🖊️', label: 'Marcante' },
                { id: 'graphic', icon: '📐', label: 'Gráfico' },
                { id: 'thin', icon: '✏️', label: 'Fino' },
                { id: 'none', icon: '🚫', label: 'Sem Delineador' }
            ];
            linerStyles.forEach(item => {
                gridLiner.appendChild(createStyleCard(item.icon, item.label, state.eyeliner.style === item.id, () => {
                    state.eyeliner.style = item.id;
                }));
            });
            groupLiner.appendChild(gridLiner);
            toolContentContainer.appendChild(groupLiner);

            if (state.eyeliner.style !== 'none') {
                const groupLinerColor = document.createElement('div');
                groupLinerColor.className = 'tool-group';
                groupLinerColor.innerHTML = `<div class="tool-group-title">Cor do Delineador</div>`;
                const swatchesLiner = document.createElement('div');
                swatchesLiner.className = 'swatches-grid';
                PALETTES.eyeliner.forEach(p => {
                    swatchesLiner.appendChild(createColorSwatch(p.color, state.eyeliner.color === p.color, () => {
                        state.eyeliner.color = p.color;
                    }, p.name));
                });
                groupLinerColor.appendChild(swatchesLiner);
                toolContentContainer.appendChild(groupLinerColor);
            }

            // 3. Cílios Postiços
            const groupLashes = document.createElement('div');
            groupLashes.className = 'tool-group';
            groupLashes.innerHTML = `<div class="tool-group-title">Cílios Postiços</div>`;
            const gridLashes = document.createElement('div');
            gridLashes.className = 'options-grid';
            const lashStyles = [
                { id: 'natural', icon: '🌱', label: 'Natural' },
                { id: 'glam', icon: '🦋', label: 'Glamour' },
                { id: 'dramatic', icon: '👑', label: 'Volume Russo' }
            ];
            lashStyles.forEach(item => {
                gridLashes.appendChild(createStyleCard(item.icon, item.label, state.lashes.style === item.id, () => {
                    state.lashes.style = item.id;
                }));
            });
            groupLashes.appendChild(gridLashes);
            toolContentContainer.appendChild(groupLashes);
        }

        else if (currentCategory === 'eyebrows') {
            // 1. Formato da Sobrancelha
            const groupBrows = document.createElement('div');
            groupBrows.className = 'tool-group';
            groupBrows.innerHTML = `<div class="tool-group-title">Formato da Sobrancelha</div>`;
            const gridBrows = document.createElement('div');
            gridBrows.className = 'options-grid';
            const browStyles = [
                { id: 'arched', icon: '🏹', label: 'Arqueada' },
                { id: 'straight', icon: '➖', label: 'Reta Chic' },
                { id: 'soft', icon: '🍃', label: 'Suave' },
                { id: 'fluffy', icon: '✨', label: 'Fluffy' }
            ];
            browStyles.forEach(item => {
                gridBrows.appendChild(createStyleCard(item.icon, item.label, state.eyebrows.style === item.id, () => {
                    state.eyebrows.style = item.id;
                }));
            });
            groupBrows.appendChild(gridBrows);
            toolContentContainer.appendChild(groupBrows);

            // 2. Cor da Sobrancelha
            const groupBrowColor = document.createElement('div');
            groupBrowColor.className = 'tool-group';
            groupBrowColor.innerHTML = `<div class="tool-group-title">Cor da Sobrancelha</div>`;
            const swatchesBrow = document.createElement('div');
            swatchesBrow.className = 'swatches-grid';
            PALETTES.eyebrows.forEach(p => {
                swatchesBrow.appendChild(createColorSwatch(p.color, state.eyebrows.color === p.color, () => {
                    state.eyebrows.color = p.color;
                }, p.name));
            });
            groupBrowColor.appendChild(swatchesBrow);
            toolContentContainer.appendChild(groupBrowColor);
        }

        else if (currentCategory === 'blush') {
            // 1. Tom de Blush
            const groupBlush = document.createElement('div');
            groupBlush.className = 'tool-group';
            groupBlush.innerHTML = `<div class="tool-group-title">Tom do Blush</div>`;
            const swatchesBlush = document.createElement('div');
            swatchesBlush.className = 'swatches-grid';
            PALETTES.blush.forEach(p => {
                swatchesBlush.appendChild(createColorSwatch(p.color, state.blush.color === p.color, () => {
                    state.blush.color = p.color;
                    if (state.blush.intensity === 0) state.blush.intensity = 0.65;
                }, p.name));
            });
            groupBlush.appendChild(swatchesBlush);
            toolContentContainer.appendChild(groupBlush);

            // 2. Posição do Blush
            const groupPos = document.createElement('div');
            groupPos.className = 'tool-group';
            groupPos.innerHTML = `<div class="tool-group-title">Posicionamento</div>`;
            const gridPos = document.createElement('div');
            gridPos.className = 'options-grid';
            const posStyles = [
                { id: 'cheeks', icon: '🍎', label: 'Maçãs' },
                { id: 'high', icon: '📐', label: 'High Lift' },
                { id: 'sun', icon: '☀️', label: 'Sun-Kissed' }
            ];
            posStyles.forEach(item => {
                gridPos.appendChild(createStyleCard(item.icon, item.label, state.blush.placement === item.id, () => {
                    state.blush.placement = item.id;
                }));
            });
            groupPos.appendChild(gridPos);
            toolContentContainer.appendChild(groupPos);

            // 3. Tom do Iluminador (Highlighter)
            const groupHl = document.createElement('div');
            groupHl.className = 'tool-group';
            groupHl.innerHTML = `<div class="tool-group-title">Iluminador Glow</div>`;
            const swatchesHl = document.createElement('div');
            swatchesHl.className = 'swatches-grid';
            PALETTES.highlighter.forEach(p => {
                swatchesHl.appendChild(createColorSwatch(p.color, state.highlighter.color === p.color, () => {
                    state.highlighter.color = p.color;
                    if (state.highlighter.intensity === 0) state.highlighter.intensity = 0.75;
                }, p.name));
            });
            groupHl.appendChild(swatchesHl);
            toolContentContainer.appendChild(groupHl);

            // 4. Slider de Intensidade do Blush
            const groupSlider = document.createElement('div');
            groupSlider.className = 'tool-group';
            groupSlider.innerHTML = `
                <div class="slider-container">
                    <div class="slider-label-row">
                        <span>Intensidade do Blush</span>
                        <span class="slider-value">${Math.round(state.blush.intensity * 100)}%</span>
                    </div>
                    <input type="range" class="glam-slider" min="0" max="1" step="0.05" value="${state.blush.intensity}">
                </div>
            `;
            const slider = groupSlider.querySelector('input');
            slider.addEventListener('input', (e) => {
                state.blush.intensity = parseFloat(e.target.value);
                groupSlider.querySelector('.slider-value').textContent = `${Math.round(state.blush.intensity * 100)}%`;
                updateCharacterView();
            });
            toolContentContainer.appendChild(groupSlider);
        }

        else if (currentCategory === 'lips') {
            // 1. Acabamento do Batom
            const groupFinish = document.createElement('div');
            groupFinish.className = 'tool-group';
            groupFinish.innerHTML = `<div class="tool-group-title">Acabamento dos Lábios</div>`;
            const gridFinish = document.createElement('div');
            gridFinish.className = 'options-grid';
            const finishStyles = [
                { id: 'gloss', icon: '✨', label: 'Gloss Espelhado' },
                { id: 'matte', icon: '💄', label: 'Matte Aveludado' },
                { id: 'glitter', icon: '🌟', label: 'Glitter Shimmer' },
                { id: 'ombre', icon: '🎨', label: 'Ombré Degradê' }
            ];
            finishStyles.forEach(item => {
                gridFinish.appendChild(createStyleCard(item.icon, item.label, state.lips.finish === item.id, () => {
                    state.lips.finish = item.id;
                    window.soundManager.playLipstick();
                }));
            });
            groupFinish.appendChild(gridFinish);
            toolContentContainer.appendChild(groupFinish);

            // 2. Cores de Batom
            const groupColor = document.createElement('div');
            groupColor.className = 'tool-group';
            groupColor.innerHTML = `<div class="tool-group-title">Cor do Batom</div>`;
            const swatchesLip = document.createElement('div');
            swatchesLip.className = 'swatches-grid';
            PALETTES.lipstick.forEach(p => {
                swatchesLip.appendChild(createColorSwatch(p.color, state.lips.color === p.color, () => {
                    state.lips.color = p.color;
                    window.soundManager.playLipstick();
                }, p.name));
            });
            groupColor.appendChild(swatchesLip);
            toolContentContainer.appendChild(groupColor);
        }

        else if (currentCategory === 'hair') {
            if (isRealModel()) {
                toolContentContainer.appendChild(createRealModeNote('Na foto real o penteado é o natural da modelo, mas você pode mudar a cor do cabelo! Troque para "Modelo: Ilustrada" para escolher penteados.'));
            } else {
            // 1. Penteado
            const groupHair = document.createElement('div');
            groupHair.className = 'tool-group';
            groupHair.innerHTML = `<div class="tool-group-title">Escolha o Penteado</div>`;
            const gridHair = document.createElement('div');
            gridHair.className = 'options-grid';
            const hairItems = [
                { id: 'waves', icon: '🌊', label: 'Ondulado Glam' },
                { id: 'glamBun', icon: '👑', label: 'Coque de Gala' },
                { id: 'bob', icon: '✂️', label: 'Bob Moderno' },
                { id: 'straight', icon: '🪮', label: 'Liso Sedoso' },
                { id: 'curls', icon: '➰', label: 'Cachos Vigor' },
                { id: 'ponytail', icon: '🎀', label: 'Rabo Alto' }
            ];
            hairItems.forEach(item => {
                gridHair.appendChild(createStyleCard(item.icon, item.label, state.hair.style === item.id, () => {
                    state.hair.style = item.id;
                }));
            });
            groupHair.appendChild(gridHair);
            toolContentContainer.appendChild(groupHair);
            }

            // 2. Cor do Cabelo
            const groupHairColor = document.createElement('div');
            groupHairColor.className = 'tool-group';
            groupHairColor.innerHTML = `<div class="tool-group-title">Cor do Cabelo</div>`;
            const swatchesHair = document.createElement('div');
            swatchesHair.className = 'swatches-grid';
            HAIR_COLORS.forEach(hColor => {
                swatchesHair.appendChild(createColorSwatch(hColor.base, state.hair.color === hColor.base, () => {
                    state.hair.color = hColor.base;
                    showToast('💇', `Cabelo ${hColor.name} aplicado`);
                }, hColor.name));
            });
            groupHairColor.appendChild(swatchesHair);
            toolContentContainer.appendChild(groupHairColor);
        }

        else if (currentCategory === 'accessories') {
            // 1. Brincos
            const groupEar = document.createElement('div');
            groupEar.className = 'tool-group';
            groupEar.innerHTML = `<div class="tool-group-title">Brincos</div>`;
            const gridEar = document.createElement('div');
            gridEar.className = 'options-grid';
            const earStyles = [
                { id: 'none', icon: '🚫', label: 'Nenhum' },
                { id: 'goldHoops', icon: '🪙', label: 'Argolas Ouro' },
                { id: 'pearlDrop', icon: '⚪', label: 'Pérolas' },
                { id: 'crystalChandelier', icon: '💎', label: 'Cristal Luxo' }
            ];
            earStyles.forEach(item => {
                gridEar.appendChild(createStyleCard(item.icon, item.label, state.accessories.earrings === item.id, () => {
                    state.accessories.earrings = item.id;
                    window.soundManager.playSparkle();
                }));
            });
            groupEar.appendChild(gridEar);
            toolContentContainer.appendChild(groupEar);

            // 2. Colares
            const groupNeck = document.createElement('div');
            groupNeck.className = 'tool-group';
            groupNeck.innerHTML = `<div class="tool-group-title">Colares</div>`;
            const gridNeck = document.createElement('div');
            gridNeck.className = 'options-grid';
            const neckStyles = [
                { id: 'none', icon: '🚫', label: 'Nenhum' },
                { id: 'choker', icon: '🖤', label: 'Choker Jóia' },
                { id: 'goldChain', icon: '🥇', label: 'Corrente Ouro' },
                { id: 'pearls', icon: '📿', label: 'Pérolas' }
            ];
            neckStyles.forEach(item => {
                gridNeck.appendChild(createStyleCard(item.icon, item.label, state.accessories.necklace === item.id, () => {
                    state.accessories.necklace = item.id;
                    window.soundManager.playSparkle();
                }));
            });
            groupNeck.appendChild(gridNeck);
            if (!isRealModel()) toolContentContainer.appendChild(groupNeck);

            // 3. Óculos de Sol / Fashion
            const groupGlass = document.createElement('div');
            groupGlass.className = 'tool-group';
            groupGlass.innerHTML = `<div class="tool-group-title">Óculos Fashion</div>`;
            const gridGlass = document.createElement('div');
            gridGlass.className = 'options-grid';
            const glassStyles = [
                { id: 'none', icon: '🚫', label: 'Nenhum' },
                { id: 'catEye', icon: '🕶️', label: 'Cat-Eye Vogue' },
                { id: 'retroRound', icon: '👓', label: 'Retrô Rosé' }
            ];
            glassStyles.forEach(item => {
                gridGlass.appendChild(createStyleCard(item.icon, item.label, state.accessories.glasses === item.id, () => {
                    state.accessories.glasses = item.id;
                }));
            });
            groupGlass.appendChild(gridGlass);
            toolContentContainer.appendChild(groupGlass);

            // 4. Presilha / Tiara
            const groupClip = document.createElement('div');
            groupClip.className = 'tool-group';
            groupClip.innerHTML = `<div class="tool-group-title">Acessórios de Cabelo</div>`;
            const gridClip = document.createElement('div');
            gridClip.className = 'options-grid';
            const clipStyles = [
                { id: 'none', icon: '🚫', label: 'Nenhum' },
                { id: 'tiara', icon: '👑', label: 'Tiara Real' },
                { id: 'pearlPins', icon: '✨', label: 'Presilhas Pérola' }
            ];
            clipStyles.forEach(item => {
                gridClip.appendChild(createStyleCard(item.icon, item.label, state.accessories.hairclip === item.id, () => {
                    state.accessories.hairclip = item.id;
                    window.soundManager.playSparkle();
                }));
            });
            groupClip.appendChild(gridClip);
            toolContentContainer.appendChild(groupClip);
        }

        else if (currentCategory === 'outfit' && isRealModel()) {
            toolContentContainer.appendChild(createRealModeNote('A foto real mostra só o rosto, então as roupas aparecem apenas na modelo ilustrada. Clique em "Modelo: Real" embaixo do espelho para trocar.'));
        }

        else if (currentCategory === 'outfit') {
            // 1. Peça de Roupa
            const groupOutfit = document.createElement('div');
            groupOutfit.className = 'tool-group';
            groupOutfit.innerHTML = `<div class="tool-group-title">Peça Fashion</div>`;
            const gridOutfit = document.createElement('div');
            gridOutfit.className = 'options-grid';
            const outfitStyles = [
                { id: 'galaDress', icon: '👗', label: 'Vestido de Gala' },
                { id: 'silkCorset', icon: '🪡', label: 'Corset Seda' },
                { id: 'chicBlazer', icon: '🧥', label: 'Blazer Chic' },
                { id: 'sparkleTop', icon: '✨', label: 'Top Paetês' }
            ];
            outfitStyles.forEach(item => {
                gridOutfit.appendChild(createStyleCard(item.icon, item.label, state.outfit.style === item.id, () => {
                    state.outfit.style = item.id;
                }));
            });
            groupOutfit.appendChild(gridOutfit);
            toolContentContainer.appendChild(groupOutfit);

            // 2. Cor da Roupa
            const groupOutfitColor = document.createElement('div');
            groupOutfitColor.className = 'tool-group';
            groupOutfitColor.innerHTML = `<div class="tool-group-title">Cor da Roupa</div>`;
            const swatchesOutfit = document.createElement('div');
            swatchesOutfit.className = 'swatches-grid';
            PALETTES.outfitColors.forEach(p => {
                swatchesOutfit.appendChild(createColorSwatch(p.color, state.outfit.color === p.color, () => {
                    state.outfit.color = p.color;
                }, p.name));
            });
            groupOutfitColor.appendChild(swatchesOutfit);
            toolContentContainer.appendChild(groupOutfitColor);
        }

        else if (currentCategory === 'background') {
            // Cenários do Studio
            const groupBg = document.createElement('div');
            groupBg.className = 'tool-group';
            groupBg.innerHTML = `<div class="tool-group-title">Cenário do Camarim</div>`;
            const gridBg = document.createElement('div');
            gridBg.className = 'options-grid';
            const bgStyles = [
                { id: 'vanity', icon: '💡', label: 'Camarim VIP' },
                { id: 'runway', icon: '👠', label: 'Passarela Fashion' },
                { id: 'neonPenthouse', icon: '🌃', label: 'Cobertura Neon' },
                { id: 'pastelDream', icon: '🌸', label: 'Sonho Pastel' },
                { id: 'parisCafe', icon: '☕', label: 'Café Parisiense' }
            ];
            bgStyles.forEach(item => {
                gridBg.appendChild(createStyleCard(item.icon, item.label, state.background.theme === item.id, () => {
                    state.background.theme = item.id;
                    showToast('🌇', `Cenário ${item.label} ativado`);
                }));
            });
            groupBg.appendChild(gridBg);
            toolContentContainer.appendChild(groupBg);
        }
    }

    // Ações de Zoom / Foco do Camarim
    let currentZoom = 'full';
    function applyZoom() {
        const real = isRealModel();
        if (currentZoom === 'eyes') {
            characterContainer.style.transform = real ? 'scale(1.8) translateY(3%)' : 'scale(1.7) translateY(12%)';
        } else if (currentZoom === 'lips') {
            characterContainer.style.transform = real ? 'scale(2.1) translateY(-26%)' : 'scale(2.1) translateY(-18%)';
        } else {
            characterContainer.style.transform = 'scale(1) translateY(0)';
        }
    }

    document.querySelectorAll('.zoom-btn[data-zoom]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.zoom-btn[data-zoom]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentZoom = btn.getAttribute('data-zoom');
            applyZoom();
            window.soundManager.playClick();
        });
    });

    // Alternar Modelo Real / Ilustrada
    const btnToggleModel = document.getElementById('btn-toggle-model');
    function syncModelButton() {
        const real = isRealModel();
        btnToggleModel.textContent = real ? '📷 Modelo: Real' : '🎨 Modelo: Ilustrada';
        btnToggleModel.classList.toggle('active', real);
    }
    btnToggleModel.addEventListener('click', () => {
        const state = window.characterRenderer.state;
        state.model = isRealModel() ? 'ilustrada' : 'real';
        if (beforeState) beforeState.model = state.model;
        window.soundManager.playClick();
        syncModelButton();
        applyZoom();
        updateCharacterView();
        renderToolContent();
        showToast(state.model === 'real' ? '📷' : '🎨', state.model === 'real' ? 'Modelo real ativada!' : 'Modelo ilustrada ativada!');
    });
    syncModelButton();

    // Botão Antes / Depois
    const btnBeforeAfter = document.getElementById('btn-before-after');
    btnBeforeAfter.addEventListener('click', () => {
        window.soundManager.playClick();
        if (!isShowingBefore) {
            // Salva estado atual e carrega sem maquiagem
            beforeState = JSON.parse(JSON.stringify(window.characterRenderer.state));
            window.characterRenderer.clearMakeup();
            btnBeforeAfter.classList.add('active');
            btnBeforeAfter.querySelector('span:last-child').textContent = 'Vendo: Antes (Sem Make)';
            isShowingBefore = true;
            showToast('🧼', 'Mostrando rosto sem maquiagem');
        } else {
            // Restaura o look salvo
            if (beforeState) {
                window.characterRenderer.state = JSON.parse(JSON.stringify(beforeState));
            }
            btnBeforeAfter.classList.remove('active');
            btnBeforeAfter.querySelector('span:last-child').textContent = 'Antes / Depois';
            isShowingBefore = false;
            showToast('✨', 'Look restaurado com sucesso!');
        }
        updateCharacterView();
        renderToolContent();
    });

    // Botão Limpar Maquiagem
    document.getElementById('btn-clear-makeup').addEventListener('click', () => {
        window.soundManager.playClick();
        window.characterRenderer.clearMakeup();
        updateCharacterView();
        renderToolContent();
        showToast('🧼', 'Maquiagem removida');
    });

    // Botão Inspiração / Aleatório
    document.getElementById('btn-randomize').addEventListener('click', () => {
        window.soundManager.playSparkle();

        const pick = arr => arr[Math.floor(Math.random() * arr.length)];
        const state = window.characterRenderer.state;

        state.skinTone = isRealModel() ? pick(['porcelain', 'fair', 'fair', 'medium']) : pick(SKIN_TONES).id;
        state.eyeColor = pick(EYE_COLORS).id;
        state.hair.style = pick(HAIR_STYLES).id;
        state.hair.color = pick(HAIR_COLORS).base;
        state.eyeshadow.style = pick(['glamWing', 'cutCrease', 'smokey', 'halo', 'sunset']);
        state.eyeshadow.primary = pick(PALETTES.eyeshadow).color;
        state.eyeshadow.secondary = pick(PALETTES.eyeshadowSecondary).color;
        state.eyeshadow.glitter = Math.random() > 0.3;
        state.eyeshadow.intensity = 0.75 + Math.random() * 0.25;
        state.eyeliner.style = pick(['cat', 'bold', 'graphic']);
        state.eyeliner.color = pick(PALETTES.eyeliner).color;
        state.lashes.style = pick(['glam', 'dramatic']);
        state.blush.color = pick(PALETTES.blush).color;
        state.blush.placement = pick(['cheeks', 'high', 'sun']);
        state.blush.intensity = 0.6 + Math.random() * 0.3;
        state.highlighter.intensity = 0.75;
        state.lips.color = pick(PALETTES.lipstick).color;
        state.lips.finish = pick(['gloss', 'matte', 'glitter', 'ombre']);
        state.accessories.earrings = pick(['goldHoops', 'pearlDrop', 'crystalChandelier']);
        state.accessories.necklace = pick(['choker', 'goldChain', 'pearls', 'none']);
        state.accessories.glasses = pick(['none', 'none', 'catEye']);
        state.accessories.hairclip = pick(['tiara', 'pearlPins', 'none']);
        state.outfit.style = pick(['galaDress', 'silkCorset', 'chicBlazer', 'sparkleTop']);
        state.outfit.color = pick(PALETTES.outfitColors).color;
        state.background.theme = pick(['vanity', 'runway', 'neonPenthouse', 'pastelDream', 'parisCafe']);

        updateCharacterView();
        renderToolContent();
        showToast('🎲', 'Visual Glam gerado com sucesso!');
    });

    // Botão Som On/Off
    const btnSound = document.getElementById('btn-toggle-sound');
    const soundIcon = document.getElementById('sound-icon');
    const soundLabel = document.getElementById('sound-label');

    btnSound.addEventListener('click', () => {
        const isSoundOn = window.soundManager.toggleSound();
        if (isSoundOn) {
            btnSound.classList.add('active');
            soundIcon.textContent = '🔊';
            soundLabel.textContent = 'Som: Ligado';
            window.soundManager.playClick();
        } else {
            btnSound.classList.remove('active');
            soundIcon.textContent = '🔇';
            soundLabel.textContent = 'Som: Desligado';
        }
    });

    // Botão Tirar Foto / Revelar
    const btnTakePhoto = document.getElementById('btn-take-photo');
    const cameraFlash = document.getElementById('camera-flash');
    const photoModal = document.getElementById('photo-modal');
    const photoPreviewImg = document.getElementById('photo-preview-img');
    const btnDownloadPhoto = document.getElementById('btn-download-photo');
    const btnCloseModal = document.getElementById('btn-close-modal');

    let currentPhotoDataUrl = null;

    btnTakePhoto.addEventListener('click', () => {
        // Ativa animação de Flash e som do obturador
        window.soundManager.playCamera();
        cameraFlash.classList.add('flash-active');
        setTimeout(() => {
            cameraFlash.classList.remove('flash-active');
        }, 120);

        // Gera PNG a partir do SVG atual em Canvas de Alta Resolução
        const svgElement = document.getElementById('glam-svg');
        if (!svgElement) return;

        const svgData = new XMLSerializer().serializeToString(svgElement);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const URL = window.URL || window.webkitURL || window;
        const blobURL = URL.createObjectURL(svgBlob);

        const canvas = document.createElement('canvas');
        canvas.width = 1300;  // 2x resolução para nitidez impecável
        canvas.height = 1640;
        const ctx = canvas.getContext('2d');

        const img = new Image();
        img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(blobURL);
            currentPhotoDataUrl = canvas.toDataURL('image/png');
            photoPreviewImg.src = currentPhotoDataUrl;

            // Abre modal
            setTimeout(() => {
                photoModal.classList.add('active');
            }, 250);
        };
        img.src = blobURL;
    });

    btnDownloadPhoto.addEventListener('click', () => {
        if (!currentPhotoDataUrl) return;
        window.soundManager.playSparkle();
        const a = document.createElement('a');
        a.href = currentPhotoDataUrl;
        a.download = `isa-glam-makeover-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('💾', 'Foto baixada com sucesso!');
    });

    btnCloseModal.addEventListener('click', () => {
        photoModal.classList.remove('active');
        window.soundManager.playClick();
    });

    photoModal.addEventListener('click', (e) => {
        if (e.target === photoModal) {
            photoModal.classList.remove('active');
        }
    });

    // Inicialização da Página
    updateCharacterView();
    renderCategoryTabs();
    renderToolContent();
});
