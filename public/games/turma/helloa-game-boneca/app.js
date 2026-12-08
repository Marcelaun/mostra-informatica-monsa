// app.js - Main Application Controller & UI logic
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize 3D Engine & Scene
    const container = document.getElementById('canvas-container');
    const sceneMgr = new GameScene(container);
    const doll = new Doll(sceneMgr.scene);

    // Animation Loop
    let clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const deltaTime = clock.getDelta();
        doll.update(deltaTime);
        sceneMgr.update(deltaTime);
    }
    animate();

    // 2. Data Categories & Customization Options
    const CATEGORIES = {
        hair: {
            title: 'Cabelos',
            icon: 'fa-wand-magic-sparkles',
            items: [
                { id: 'twintails', label: '🎀 Maria Chiquinha', icon: 'fa-child-dress' },
                { id: 'princess', label: '👑 Longo Ondulado', icon: 'fa-crown' },
                { id: 'buns', label: '🍡 Space Buns', icon: 'fa-cookie' },
                { id: 'bob', label: '✂️ Chanel Chic', icon: 'fa-scissors' },
                { id: 'braid', label: '✨ Trança Real', icon: 'fa-feather' }
            ],
            colorTarget: 'hairColor',
            palette: ['#FF6584', '#F4C430', '#6B4226', '#231F20', '#A77DFF', '#5AE2B5', '#FF9F43', '#E11D48']
        },
        outfit: {
            title: 'Looks & Vestidos',
            icon: 'fa-vest-patches',
            items: [
                { id: 'princess', label: '👗 Baile Real', icon: 'fa-crown' },
                { id: 'lolita', label: '💖 Lolita Kawaii', icon: 'fa-heart' },
                { id: 'casual', label: '🌸 Street Pastel', icon: 'fa-shirt' },
                { id: 'fairy', label: '🧚 Fada das Flores', icon: 'fa-spa' },
                { id: 'idol', label: '⭐ Popstar Idol', icon: 'fa-star' },
                { id: 'pajama', label: '🌙 Pijama Macio', icon: 'fa-moon' }
            ],
            colorTarget: 'outfitColor1',
            palette: ['#FF4D6D', '#B388FF', '#48CAE4', '#FFD166', '#FF7597', '#06D6A0', '#4A4E69', '#FFF0F5']
        },
        makeup: {
            title: 'Rosto & Make',
            icon: 'fa-gem',
            subcategories: [
                {
                    label: '✨ Tom de Pele',
                    target: 'skinColor',
                    type: 'color',
                    palette: ['#FAD2C0', '#FCD5CE', '#F5C6A5', '#E8AC80', '#C68642', '#8D5B4C']
                },
                {
                    label: '👁️ Cor dos Olhos',
                    target: 'eyeColor',
                    type: 'color',
                    palette: ['#4A90E2', '#50E3C2', '#9013FE', '#417505', '#8B572A', '#D0021B', '#F5A623', '#2C3E50']
                },
                {
                    label: '💄 Batom / Lábios',
                    target: 'lipColor',
                    type: 'color',
                    palette: ['#FF4D6D', '#FF7597', '#D90429', '#E07A5F', '#9D4EDD', '#F48C06']
                },
                {
                    label: '🌸 Blush',
                    target: 'blushColor',
                    type: 'color',
                    palette: ['#FF6B8B', '#FF85A2', '#FF4D6D', '#FFAAA6', '#FF5E7E']
                }
            ]
        },
        shoes: {
            title: 'Sapatos',
            icon: 'fa-socks',
            items: [
                { id: 'maryjane', label: '🩰 Mary Jane', icon: 'fa-shoe-prints' },
                { id: 'ballet', label: '🎀 Sapatilha Fita', icon: 'fa-ribbon' },
                { id: 'sneakers', label: '👟 Tênis Pastel', icon: 'fa-shield-heart' },
                { id: 'heels', label: '💎 Salto Cristal', icon: 'fa-gem' }
            ],
            colorTarget: 'shoesColor',
            palette: ['#FF6584', '#FFFFFF', '#1A1A1A', '#FFD166', '#B388FF', '#70E4BA']
        },
        accessories: {
            title: 'Acessórios',
            icon: 'fa-hat-wizard',
            subcategories: [
                {
                    label: '👑 Cabeça',
                    target: 'headwear',
                    items: [
                        { id: 'none', label: 'Sem Enfeite', icon: 'fa-ban' },
                        { id: 'tiara', label: '👑 Coroa Real', icon: 'fa-crown' },
                        { id: 'catears', label: '🐱 Orelhas Gatinho', icon: 'fa-cat' },
                        { id: 'bunnyears', label: '🐰 Orelhas Coelho', icon: 'fa-paw' },
                        { id: 'bigbow', label: '🎀 Laço Gigante', icon: 'fa-ribbon' },
                        { id: 'halo', label: '😇 Auréola Anjo', icon: 'fa-sun' }
                    ]
                },
                {
                    label: '👓 Óculos',
                    target: 'glasses',
                    items: [
                        { id: 'none', label: 'Sem Óculos', icon: 'fa-ban' },
                        { id: 'round', label: '👓 Redondos Chic', icon: 'fa-glasses' },
                        { id: 'heart', label: '💖 Óculos Coração', icon: 'fa-heart' }
                    ]
                },
                {
                    label: '🧸 Mãozinha',
                    target: 'handheld',
                    items: [
                        { id: 'none', label: 'Mãos Livres', icon: 'fa-hand' },
                        { id: 'wand', label: '⭐ Varinha Estrela', icon: 'fa-wand-magic-sparkles' },
                        { id: 'teddy', label: '🧸 Ursinho Pelúcia', icon: 'fa-paw' },
                        { id: 'bag', label: '👜 Bolsinha Chic', icon: 'fa-bag-shopping' },
                        { id: 'icecream', label: '🍦 Sorvetinho', icon: 'fa-ice-cream' }
                    ]
                },
                {
                    label: '🧚 Costas / Asas',
                    target: 'wings',
                    items: [
                        { id: 'none', label: 'Sem Asas', icon: 'fa-ban' },
                        { id: 'fairy', label: '🧚 Asas de Fada', icon: 'fa-spa' },
                        { id: 'angel', label: '🪽 Asas de Anjo', icon: 'fa-dove' }
                    ]
                }
            ]
        },
        pets: {
            title: 'Bichinhos',
            icon: 'fa-paw',
            items: [
                { id: 'none', label: 'Sem Pet', icon: 'fa-ban' },
                { id: 'bunny', label: '🐰 Pipoca o Coelho', icon: 'fa-paw' },
                { id: 'kitten', label: '🐱 Mimi a Gatinha', icon: 'fa-cat' },
                { id: 'cloud', label: '☁️ Nuvem Mágica', icon: 'fa-cloud' }
            ]
        },
        poses: {
            title: 'Poses & Ações',
            icon: 'fa-person-rays',
            items: [
                { id: 'idle', label: '🌸 Relaxada', icon: 'fa-person' },
                { id: 'wave', label: '👋 Dar Tchauzinho', icon: 'fa-hand' },
                { id: 'peace', label: '✌️ Paz & Amor', icon: 'fa-hand-peace' },
                { id: 'spin', label: '💫 Giro Mágico 360', icon: 'fa-rotate' },
                { id: 'model', label: '📸 Pose Modelo', icon: 'fa-camera-retro' }
            ]
        }
    };

    let currentCategoryKey = 'hair';

    // 3. Render Tabs
    const tabsContainer = document.getElementById('category-tabs');
    const contentContainer = document.getElementById('wardrobe-content');

    function renderTabs() {
        tabsContainer.innerHTML = '';
        Object.keys(CATEGORIES).forEach(key => {
            const cat = CATEGORIES[key];
            const btn = document.createElement('button');
            btn.className = `tab-btn ${key === currentCategoryKey ? 'active' : ''}`;
            btn.innerHTML = `<i class="fa-solid ${cat.icon}"></i> ${cat.title}`;
            btn.addEventListener('click', () => {
                window.soundEngine.playPop(520);
                currentCategoryKey = key;
                renderTabs();
                renderCategoryContent();
            });
            tabsContainer.appendChild(btn);
        });
    }

    // 4. Render Category Content
    function renderCategoryContent() {
        contentContainer.innerHTML = '';
        const cat = CATEGORIES[currentCategoryKey];

        // Standard Items Category
        if (cat.items) {
            const grid = document.createElement('div');
            grid.className = 'items-grid';

            cat.items.forEach(item => {
                const card = document.createElement('div');
                const isSelected = (currentCategoryKey === 'hair' && doll.state.hairStyle === item.id) ||
                                   (currentCategoryKey === 'outfit' && doll.state.outfit === item.id) ||
                                   (currentCategoryKey === 'shoes' && doll.state.shoes === item.id) ||
                                   (currentCategoryKey === 'pets' && doll.state.pet === item.id) ||
                                   (currentCategoryKey === 'poses' && doll.state.pose === item.id);

                card.className = `item-card ${isSelected ? 'active' : ''}`;
                card.innerHTML = `<i class="fa-solid ${item.icon}"></i><span>${item.label}</span>`;

                card.addEventListener('click', () => {
                    window.soundEngine.playSparkle();

                    if (currentCategoryKey === 'hair') doll.setHair(item.id);
                    else if (currentCategoryKey === 'outfit') doll.setOutfit(item.id);
                    else if (currentCategoryKey === 'shoes') doll.setShoes(item.id);
                    else if (currentCategoryKey === 'pets') doll.setPet(item.id);
                    else if (currentCategoryKey === 'poses') doll.setPose(item.id);

                    renderCategoryContent();
                });

                grid.appendChild(card);
            });
            contentContainer.appendChild(grid);

            // Color Palette Row if available
            if (cat.palette && cat.colorTarget) {
                renderColorRow(cat.colorTarget, cat.palette, 'Cor Principal');
            }
        } 
        // Subcategories (Accessories or Makeup)
        else if (cat.subcategories) {
            cat.subcategories.forEach(sub => {
                const subWrap = document.createElement('div');
                subWrap.style.marginBottom = '6px';

                const subLabel = document.createElement('div');
                subLabel.className = 'color-label';
                subLabel.textContent = sub.label;
                subLabel.style.marginBottom = '4px';
                subWrap.appendChild(subLabel);

                if (sub.type === 'color') {
                    // Swatches
                    const swatchesWrap = document.createElement('div');
                    swatchesWrap.className = 'color-swatches';

                    sub.palette.forEach(color => {
                        const swatch = document.createElement('div');
                        swatch.className = `swatch ${doll.state[sub.target] === color ? 'active' : ''}`;
                        swatch.style.backgroundColor = color;
                        swatch.addEventListener('click', () => {
                            window.soundEngine.playPop(700);
                            doll.state[sub.target] = color;
                            if (sub.target === 'skinColor') doll.updateSkin();
                            else doll.updateColors();
                            renderCategoryContent();
                        });
                        swatchesWrap.appendChild(swatch);
                    });

                    // Custom color picker
                    const customInput = document.createElement('input');
                    customInput.type = 'color';
                    customInput.className = 'custom-color-input';
                    customInput.value = doll.state[sub.target] || '#ffffff';
                    customInput.addEventListener('input', (e) => {
                        doll.state[sub.target] = e.target.value;
                        if (sub.target === 'skinColor') doll.updateSkin();
                        else doll.updateColors();
                    });
                    swatchesWrap.appendChild(customInput);

                    subWrap.appendChild(swatchesWrap);
                } else if (sub.items) {
                    // Items grid inside subcategory
                    const grid = document.createElement('div');
                    grid.className = 'items-grid';
                    grid.style.padding = '4px 0';

                    sub.items.forEach(item => {
                        const card = document.createElement('div');
                        const isSelected = doll.state[sub.target] === item.id;
                        card.className = `item-card ${isSelected ? 'active' : ''}`;
                        card.style.width = '78px';
                        card.style.height = '84px';
                        card.innerHTML = `<i class="fa-solid ${item.icon}"></i><span>${item.label}</span>`;

                        card.addEventListener('click', () => {
                            window.soundEngine.playSparkle();
                            if (sub.target === 'headwear') doll.setHeadwear(item.id);
                            else if (sub.target === 'glasses') doll.setGlasses(item.id);
                            else if (sub.target === 'handheld') doll.setHandheld(item.id);
                            else if (sub.target === 'wings') doll.setWings(item.id);
                            renderCategoryContent();
                        });

                        grid.appendChild(card);
                    });
                    subWrap.appendChild(grid);
                }

                contentContainer.appendChild(subWrap);
            });
        }
    }

    function renderColorRow(targetKey, palette, labelText) {
        const row = document.createElement('div');
        row.className = 'color-picker-row';

        const label = document.createElement('span');
        label.className = 'color-label';
        label.textContent = labelText;
        row.appendChild(label);

        const swatches = document.createElement('div');
        swatches.className = 'color-swatches';

        palette.forEach(color => {
            const swatch = document.createElement('div');
            swatch.className = `swatch ${doll.state[targetKey] === color ? 'active' : ''}`;
            swatch.style.backgroundColor = color;
            swatch.addEventListener('click', () => {
                window.soundEngine.playPop(640);
                doll.state[targetKey] = color;
                doll.updateColors();
                renderCategoryContent();
            });
            swatches.appendChild(swatch);
        });

        // HTML5 color picker for full freedom
        const customColor = document.createElement('input');
        customColor.type = 'color';
        customColor.className = 'custom-color-input';
        customColor.value = doll.state[targetKey] || '#FF7597';
        customColor.addEventListener('input', (e) => {
            doll.state[targetKey] = e.target.value;
            doll.updateColors();
        });
        swatches.appendChild(customColor);

        row.appendChild(swatches);
        contentContainer.appendChild(row);
    }

    // 5. Room Selection
    document.querySelectorAll('.room-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            window.soundEngine.playPop(480);
            document.querySelectorAll('.room-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const room = btn.getAttribute('data-room');
            sceneMgr.buildRoom(room);
        });
    });

    // 6. Camera View Controls
    document.querySelectorAll('.cam-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            window.soundEngine.playPop(580);
            document.querySelectorAll('.cam-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.getAttribute('data-view');
            sceneMgr.setCameraView(view);
        });
    });

    // 7. Sound & Music Toggles
    const soundToggle = document.getElementById('sound-toggle');
    soundToggle.addEventListener('click', () => {
        window.soundEngine.soundEnabled = !window.soundEngine.soundEnabled;
        soundToggle.classList.toggle('active', window.soundEngine.soundEnabled);
        soundToggle.innerHTML = window.soundEngine.soundEnabled ? 
            '<i class="fa-solid fa-volume-high"></i>' : 
            '<i class="fa-solid fa-volume-xmark"></i>';
        if (window.soundEngine.soundEnabled) window.soundEngine.playPop(750);
    });

    const musicToggle = document.getElementById('music-toggle');
    musicToggle.addEventListener('click', () => {
        const isPlaying = window.soundEngine.toggleMusic();
        musicToggle.classList.toggle('active', isPlaying);
        musicToggle.innerHTML = isPlaying ? 
            '<i class="fa-solid fa-music"></i>' : 
            '<i class="fa-solid fa-music-slash" style="opacity:0.6;"></i>';
    });

    // Fullscreen Toggle
    const fullscreenToggle = document.getElementById('fullscreen-toggle');
    fullscreenToggle.addEventListener('click', () => {
        window.soundEngine.playPop(500);
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    });

    // 8. "Look Aleatório" (Random Outfit)
    const btnRandom = document.getElementById('btn-random');
    btnRandom.addEventListener('click', () => {
        window.soundEngine.playFanfare();

        // Confetti burst
        if (window.confetti) {
            window.confetti({
                particleCount: 50,
                spread: 70,
                origin: { y: 0.6 }
            });
        }

        const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

        doll.setHair(getRandomItem(CATEGORIES.hair.items).id);
        doll.state.hairColor = getRandomItem(CATEGORIES.hair.palette);
        
        doll.setOutfit(getRandomItem(CATEGORIES.outfit.items).id);
        doll.state.outfitColor1 = getRandomItem(CATEGORIES.outfit.palette);
        doll.state.outfitColor2 = getRandomItem(CATEGORIES.outfit.palette);

        doll.setShoes(getRandomItem(CATEGORIES.shoes.items).id);
        doll.state.shoesColor = getRandomItem(CATEGORIES.shoes.palette);

        const headwears = ['tiara', 'catears', 'bunnyears', 'bigbow', 'halo'];
        doll.setHeadwear(getRandomItem(headwears));

        const wings = ['none', 'fairy', 'angel'];
        doll.setWings(getRandomItem(wings));

        const pets = ['bunny', 'kitten', 'cloud'];
        doll.setPet(getRandomItem(pets));

        doll.updateColors();
        doll.setPose('spin');
        renderCategoryContent();
    });

    // 9. "Salvar no Closet" (LocalStorage)
    const btnSave = document.getElementById('btn-save');
    btnSave.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        const lookData = {
            hairStyle: doll.state.hairStyle,
            hairColor: doll.state.hairColor,
            outfit: doll.state.outfit,
            outfitColor1: doll.state.outfitColor1,
            outfitColor2: doll.state.outfitColor2,
            shoes: doll.state.shoes,
            shoesColor: doll.state.shoesColor,
            headwear: doll.state.headwear,
            wings: doll.state.wings,
            pet: doll.state.pet,
            skinColor: doll.state.skinColor,
            date: new Date().toLocaleDateString('pt-BR')
        };

        try {
            localStorage.setItem('helloa_saved_doll_look', JSON.stringify(lookData));
            showNotification('💖 Look salvo no seu closet com sucesso!');
        } catch (e) {
            showNotification('Look salvo!');
        }
    });

    // Quick Toast Notification
    function showNotification(msg) {
        const toast = document.createElement('div');
        toast.textContent = msg;
        toast.style.cssText = `
            position: fixed;
            top: 24px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #FF6584, #B388FF);
            color: white;
            font-family: var(--font-heading);
            font-weight: 700;
            padding: 12px 28px;
            border-radius: 50px;
            box-shadow: 0 10px 30px rgba(255, 101, 132, 0.4);
            z-index: 999;
            animation: fadeIn 0.3s ease;
        `;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.4s ease';
            setTimeout(() => toast.remove(), 400);
        }, 2200);
    }

    // 10. Photo Mode (Polaroid Snapshot Generator)
    const btnPhoto = document.getElementById('btn-photo');
    const photoModal = document.getElementById('photo-modal');
    const photoPreview = document.getElementById('photo-canvas-preview');
    const btnDownloadPhoto = document.getElementById('btn-download-photo');
    const btnCloseModal = document.getElementById('btn-close-modal');

    let capturedDataUrl = null;

    btnPhoto.addEventListener('click', () => {
        window.soundEngine.playCameraShutter();

        // Flash screen effect
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: white;
            z-index: 9999;
            pointer-events: none;
            opacity: 0.9;
            transition: opacity 0.4s ease-out;
        `;
        document.body.appendChild(flash);
        setTimeout(() => {
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 400);
        }, 80);

        // Render current 3D frame and create polaroid artwork
        setTimeout(() => {
            sceneMgr.renderer.render(sceneMgr.scene, sceneMgr.camera);
            const sourceCanvas = sceneMgr.renderer.domElement;

            // Composite Polaroid Canvas
            const polCanvas = document.createElement('canvas');
            polCanvas.width = 1000;
            polCanvas.height = 1250;
            const pCtx = polCanvas.getContext('2d');

            // White polaroid background
            pCtx.fillStyle = '#FFFFFF';
            pCtx.fillRect(0, 0, 1000, 1250);

            // Draw 3D Doll capture
            pCtx.save();
            pCtx.beginPath();
            pCtx.rect(60, 60, 880, 960);
            pCtx.clip();
            // Center crop image
            const sRatio = sourceCanvas.width / sourceCanvas.height;
            const tRatio = 880 / 960;
            let sx, sy, sw, sh;
            if (sRatio > tRatio) {
                sh = sourceCanvas.height;
                sw = sh * tRatio;
                sx = (sourceCanvas.width - sw) / 2;
                sy = 0;
            } else {
                sw = sourceCanvas.width;
                sh = sw / tRatio;
                sx = 0;
                sy = (sourceCanvas.height - sh) / 2;
            }
            pCtx.drawImage(sourceCanvas, sx, sy, sw, sh, 60, 60, 880, 960);
            pCtx.restore();

            // Polaroid Border Shadow inside
            pCtx.strokeStyle = 'rgba(0,0,0,0.06)';
            pCtx.lineWidth = 3;
            pCtx.strokeRect(60, 60, 880, 960);

            // Cute Decorative Stamps & Text
            pCtx.fillStyle = '#FF4D6D';
            pCtx.font = 'bold 44px "Fredoka", cursive, sans-serif';
            pCtx.textAlign = 'center';
            pCtx.fillText('✨ Helloa Doll Studio ✨', 500, 1100);

            pCtx.fillStyle = '#8E7D84';
            pCtx.font = '600 24px "Quicksand", sans-serif';
            pCtx.fillText('Look Fashion • ' + new Date().toLocaleDateString('pt-BR'), 500, 1155);

            // Little cute hearts in corners
            pCtx.fillStyle = '#FF8DA1';
            pCtx.font = '36px "Fredoka", cursive';
            pCtx.fillText('💖', 120, 1120);
            pCtx.fillText('💖', 880, 1120);

            capturedDataUrl = polCanvas.toDataURL('image/png');
            photoPreview.src = capturedDataUrl;
            photoModal.classList.add('open');

            if (window.confetti) {
                window.confetti({ particleCount: 35, spread: 60, origin: { y: 0.5 } });
            }
        }, 150);
    });

    btnDownloadPhoto.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        if (!capturedDataUrl) return;
        const link = document.createElement('a');
        link.download = `helloa_boneca_${Date.now()}.png`;
        link.href = capturedDataUrl;
        link.click();
    });

    btnCloseModal.addEventListener('click', () => {
        window.soundEngine.playPop(450);
        photoModal.classList.remove('open');
    });

    photoModal.addEventListener('click', (e) => {
        if (e.target === photoModal) {
            photoModal.classList.remove('open');
        }
    });

    // Initial render
    renderTabs();
    renderCategoryContent();
});
