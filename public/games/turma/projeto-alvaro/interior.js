// Gerenciador de Interiores de Casas e Estabelecimentos (Entrar e Sair pelas Portas)

class InteriorManager {
    constructor(scene, game) {
        this.scene = scene;
        this.game = game;
        this.houseInteriorGroup = null;
        this.doors = []; // Portas das casas na cidade
        this.currentInterior = null; // 'house' ou 'pizzeria'
        this.returnPosition = new THREE.Vector3();
        this.returnRotation = 0;
        this.resident = null;
        this.residentWaved = false;
        this.activeHouseName = "";
        this.tvScreen = null;
    }

    init() {
        this.buildHouseInterior();
        this.collectCityDoors();
    }

    // Varre as casas geradas na cidade para registrar as portas de entrada
    collectCityDoors() {
        this.doors = [];
        const half = Math.floor(this.game.city.gridSize / 2);
        const bSize = this.game.city.blockSize;

        for (let gx = -half; gx <= half; gx++) {
            for (let gz = -half; gz <= half; gz++) {
                const blockCenterX = gx * bSize + bSize * 0.5;
                const blockCenterZ = gz * bSize + bSize * 0.5;

                const lots = [
                    { x: -16, z: -16 }, { x: 16, z: -16 },
                    { x: -16, z: 16 },  { x: 16, z: 16 }
                ];

                lots.forEach((lot, idx) => {
                    const bX = blockCenterX + lot.x;
                    const bZ = blockCenterZ + lot.z;
                    const isSouth = lot.z > 0;

                    // Posição exata da porta social da casa na calçada
                    const doorOffsetZ = isSouth ? 14.2 : -14.2;
                    const doorOffsetX = isSouth ? 4.8 : -4.8;
                    const doorPos = new THREE.Vector3(bX + doorOffsetX, 0.35, bZ + doorOffsetZ);

                    // Cria um tapete luminoso na entrada da porta (Capacho Neon)
                    const matGeo = new THREE.PlaneGeometry(1.8, 1.4);
                    matGeo.rotateX(-Math.PI / 2);
                    const matMaterial = new THREE.MeshStandardMaterial({
                        color: 0x00f5ff,
                        emissive: 0x00b4d8,
                        emissiveIntensity: 0.5,
                        roughness: 0.3
                    });
                    const doorMat = new THREE.Mesh(matGeo, matMaterial);
                    doorMat.position.copy(doorPos);
                    doorMat.position.y = 0.38;
                    this.scene.add(doorMat);

                    // Marcador 3D flutuante sobre a porta (Diamante Neon giratório)
                    const markerGeo = new THREE.OctahedronGeometry(0.35, 0);
                    const markerMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, wireframe: false });
                    const marker = new THREE.Mesh(markerGeo, markerMat);
                    marker.position.set(doorPos.x, 1.8, doorPos.z);
                    this.scene.add(marker);

                    // Feixe de luz cilíndrico suave na entrada
                    const beamGeo = new THREE.CylinderGeometry(0.55, 0.55, 2.2, 12, 1, true);
                    const beamMat = new THREE.MeshBasicMaterial({
                        color: 0x00f5ff,
                        transparent: true,
                        opacity: 0.18,
                        side: THREE.DoubleSide
                    });
                    const beam = new THREE.Mesh(beamGeo, beamMat);
                    beam.position.set(doorPos.x, 1.45, doorPos.z);
                    this.scene.add(beam);

                    this.doors.push({
                        pos: doorPos,
                        houseName: `Residência ${Math.abs(gx * 10 + gz + 1)} - Casa ${idx + 1}`,
                        type: (idx % 2 === 0 ? 'house' : 'pizzeria'),
                        meshMat: doorMat,
                        marker: marker,
                        beam: beam
                    });
                });
            }
        }
    }

    // Constrói a Sala de Estar e Cozinha Completa da Casa (Espaço 3D aconchegante)
    buildHouseInterior() {
        const root = new THREE.Group();
        root.name = "HouseInterior";
        // Posicionado no subsolo para não colidir com o mapa da cidade
        root.position.set(0, -120, 0);

        const roomW = 16;
        const roomD = 14;
        const roomH = 4.2;

        // Materiais do interior
        const floorMat = new THREE.MeshStandardMaterial({ color: 0x8d5b4c, roughness: 0.6 }); // Piso laminado de madeira
        const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4eee1, roughness: 0.9 });  // Paredes cor creme aconchegante
        const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
        const sofaMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.8 }); // Sofá azul escuro
        const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.7 });
        const rugMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.95 }); // Tapete persa vermelho
        const tvMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });

        // 1. Piso
        const floorGeo = new THREE.PlaneGeometry(roomW, roomD);
        floorGeo.rotateX(-Math.PI / 2);
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.receiveShadow = true;
        root.add(floor);

        // 2. Teto
        const ceiling = new THREE.Mesh(floorGeo, ceilingMat);
        ceiling.position.y = roomH;
        ceiling.rotation.x = Math.PI / 2;
        root.add(ceiling);

        // 3. Paredes
        // Parede do fundo (Z = -roomD/2)
        const wallBack = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, 0.3), wallMat);
        wallBack.position.set(0, roomH / 2, -roomD / 2);
        root.add(wallBack);

        // Parede frontal (com abertura da porta de saída)
        const wallFrontL = new THREE.Mesh(new THREE.BoxGeometry((roomW - 2.4) / 2, roomH, 0.3), wallMat);
        wallFrontL.position.set(-(roomW + 2.4) / 4, roomH / 2, roomD / 2);
        root.add(wallFrontL);

        const wallFrontR = new THREE.Mesh(new THREE.BoxGeometry((roomW - 2.4) / 2, roomH, 0.3), wallMat);
        wallFrontR.position.set((roomW + 2.4) / 4, roomH / 2, roomD / 2);
        root.add(wallFrontR);

        // Dintel acima da porta
        const wallFrontTop = new THREE.Mesh(new THREE.BoxGeometry(2.4, roomH - 2.5, 0.3), wallMat);
        wallFrontTop.position.set(0, 2.5 + (roomH - 2.5) / 2, roomD / 2);
        root.add(wallFrontTop);

        // Paredes laterais (X = -roomW/2 e +roomW/2)
        const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, roomH, roomD), wallMat);
        wallLeft.position.set(-roomW / 2, roomH / 2, 0);
        root.add(wallLeft);

        const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, roomH, roomD), wallMat);
        wallRight.position.set(roomW / 2, roomH / 2, 0);
        root.add(wallRight);

        // 4. Tapete na Sala
        const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 4.5), rugMat);
        rug.rotateX(-Math.PI / 2);
        rug.position.set(-1.5, 0.02, 0);
        root.add(rug);

        // 5. Sofá Confortável em "L"
        const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 1.8), sofaMat);
        sofaBase.position.set(-1.5, 0.3, 1.8);
        root.add(sofaBase);

        const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.7, 0.4), sofaMat);
        sofaBack.position.set(-1.5, 0.9, 2.5);
        root.add(sofaBack);

        const sofaL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 2.8), sofaMat);
        sofaL.position.set(-3.2, 0.3, 0.3);
        root.add(sofaL);

        // 6. Mesinha de Centro
        const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 1.2), woodMat);
        table.position.set(-1.5, 0.25, 0);
        root.add(table);

        // Caixa de pizza fumegante sobre a mesinha
        const pizzaBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), new THREE.MeshStandardMaterial({ color: 0xd35400 }));
        pizzaBox.position.set(-1.5, 0.5, 0);
        root.add(pizzaBox);

        // 7. Rack e Televisão Smart TV
        const rack = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.6, 0.9), woodMat);
        rack.position.set(-1.5, 0.3, -roomD / 2 + 0.6);
        root.add(rack);

        const tvBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.1, 0.1), this.game.city.beaconMesh ? Models.materials.blackMetal : woodMat);
        tvBody.position.set(-1.5, 1.9, -roomD / 2 + 0.2);
        root.add(tvBody);

        this.tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), tvMat);
        this.tvScreen.position.set(-1.5, 1.9, -roomD / 2 + 0.26);
        root.add(this.tvScreen);

        // 8. Cozinha Americana ao Lado (Balcão e Geladeira)
        const counter = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 6.0), new THREE.MeshStandardMaterial({ color: 0xecf0f1 }));
        counter.position.set(3.5, 0.55, -1.0);
        root.add(counter);

        // Banquetas na bancada
        for (let bz of [-2.5, -1.0, 0.5]) {
            const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.8, 12), woodMat);
            stool.position.set(2.4, 0.4, bz);
            root.add(stool);
        }

        // Geladeira moderna inox
        const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.8, 1.2), Models.materials.rimChrome);
        fridge.position.set(roomW / 2 - 1.0, 1.4, -roomD / 2 + 1.2);
        root.add(fridge);

        // 9. Iluminação Aconchegante da Casa (Pendant / Abajur)
        const houseLight = new THREE.PointLight(0xffecd2, 1.4, 20);
        houseLight.position.set(-1.5, 3.4, 0);
        root.add(houseLight);

        const kitchenLight = new THREE.PointLight(0xfff5e6, 1.2, 16);
        kitchenLight.position.set(4.5, 3.4, -2.0);
        root.add(kitchenLight);

        // 10. Porta e Tapete de Saída ("SAÍDA PARA A RUA")
        const exitMatGeo = new THREE.PlaneGeometry(2.2, 1.5);
        exitMatGeo.rotateX(-Math.PI / 2);
        const exitMat = new THREE.Mesh(exitMatGeo, new THREE.MeshStandardMaterial({
            color: 0x00f59b,
            emissive: 0x00a86b,
            emissiveIntensity: 0.45
        }));
        exitMat.position.set(0, 0.02, roomD / 2 - 0.9);
        root.add(exitMat);

        // Folha da porta de madeira de saída
        const exitDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 0.1), Models.materials.doorWood);
        exitDoorMesh.position.set(0, 1.3, roomD / 2 - 0.05);
        root.add(exitDoorMesh);

        // Maçaneta dourada da porta
        const exitHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), Models.materials.rimGold);
        exitHandle.position.set(-0.7, 1.3, roomD / 2 - 0.15);
        root.add(exitHandle);

        // Placa luminosa acima da porta: "SAÍDA 🚪"
        const signMat = new THREE.MeshBasicMaterial({ color: 0x00f59b });
        const exitSign = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.15), signMat);
        exitSign.position.set(0, 2.8, roomD / 2 - 0.15);
        root.add(exitSign);

        // 11. Morador / Cliente da Casa (Esperando o Motoboy)
        this.resident = this.createResidentNPC();
        this.resident.position.set(0.8, 0, -1.5);
        this.resident.rotation.y = -Math.PI * 0.4;
        root.add(this.resident);

        this.scene.add(root);
        this.houseInteriorGroup = root;
    }

    // Cria o NPC Morador da Casa
    createResidentNPC() {
        const npc = new THREE.Group();
        npc.name = "ResidentNPC";

        // Tronco (Roupa de ficar em casa)
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.22), new THREE.MeshStandardMaterial({ color: 0x3498db }));
        torso.position.y = 1.05;
        npc.add(torso);

        // Cabeça com cabelo
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffdbac }));
        head.position.y = 1.45;
        npc.add(head);

        // Pernas (bermuda)
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.14), new THREE.MeshStandardMaterial({ color: 0x7f8c8d }));
        legL.position.set(0.1, 0.42, 0);
        const legR = legL.clone();
        legR.position.x = -0.1;
        npc.add(legL);
        npc.add(legR);

        // Braço direito acenando alegremente
        const armWave = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.1), new THREE.MeshStandardMaterial({ color: 0xffdbac }));
        armWave.position.set(0.26, 1.35, 0.1);
        armWave.rotation.z = -Math.PI * 0.65;
        npc.add(armWave);

        return npc;
    }

    // Verifica se o jogador está na frente de qualquer porta para entrar ou sair
    update(dt, playerPos) {
        const timeNow = performance.now();
        const promptEl = document.getElementById('mount-prompt');
        const btnDismount = document.getElementById('btn-dismount');
        const btnTouchDismount = document.getElementById('btn-touch-dismount');

        // Animação dos marcadores de portas na cidade próximas ao jogador
        if (this.doors && this.doors.length > 0 && !this.game.isInsideInterior) {
            for (let i = 0; i < this.doors.length; i++) {
                const d = this.doors[i];
                if (d.marker) {
                    d.marker.rotation.y += 2.0 * dt;
                    d.marker.position.y = 1.8 + Math.sin(timeNow * 0.004 + i) * 0.12;
                }
                if (d.meshMat) {
                    d.meshMat.material.emissiveIntensity = 0.4 + Math.sin(timeNow * 0.005 + i) * 0.25;
                }
            }
        }

        if (!this.game.isDismounted) return;

        if (this.game.isInsideInterior) {
            // Se já está DENTRO da casa, verifica aproximação da porta de saída
            const exitDoorPos = new THREE.Vector3(0, -120, 14 / 2 - 1.0);
            const distToExit = this.game.character.position.distanceTo(exitDoorPos);

            if (distToExit < 3.2) {
                if (promptEl) {
                    promptEl.style.display = 'block';
                    promptEl.innerHTML = `🚪 Pressione <strong>[E]</strong> ou <strong>[F]</strong> para SAIR PARA A RUA`;
                }
                if (btnDismount) btnDismount.textContent = "🚪 Sair da Casa";
                if (btnTouchDismount) btnTouchDismount.textContent = "🚪";
            } else {
                if (promptEl) promptEl.style.display = 'none';
                if (btnDismount) btnDismount.textContent = "🚶 Andar na Casa";
            }

            // Animação da tela da TV (mudança sutil de tom como canal sintonizado)
            if (this.tvScreen) {
                const flicker = 0.8 + Math.sin(timeNow * 0.008) * 0.2;
                this.tvScreen.material.color.setRGB(0, 0.8 * flicker, flicker);
            }

            // Interação com o Morador (Recebe o pedido e paga gorjeta)
            if (this.resident && !this.residentWaved) {
                const distToResident = this.game.character.position.distanceTo(new THREE.Vector3(0.8, -120, -1.5));
                if (distToResident < 2.5) {
                    this.residentWaved = true;
                    this.game.cash += 50;
                    window.soundEngine.playDeliverySuccess();
                    this.game.showPopupNotice(`🎉 CLIENTE: "Opa, motoboy! Muito obrigado pela entrega!" <br><strong>+R$ 50 de Gorjeta em Dinheiro!</strong>`, "success");
                    this.game.updateHUD();

                    if (this.game.activeMission && this.game.activeMission.state === 'dropoff') {
                        this.game.completeDropoff();
                    }
                }
            }

        } else {
            // Se está NA RUA a pé, procura se está em frente a alguma porta de casa
            let nearDoor = null;
            let minDist = 3.5; // Raio confortável de 3.5 metros

            for (let door of this.doors) {
                const dist = playerPos.distanceTo(door.pos);
                if (dist < minDist) {
                    minDist = dist;
                    nearDoor = door;
                }
            }

            this.currentNearDoor = nearDoor;

            if (nearDoor) {
                if (promptEl) {
                    promptEl.style.display = 'block';
                    promptEl.innerHTML = `🚪 Pressione <strong>[E]</strong> ou <strong>[F]</strong> para ENTRAR NA PORTA (${nearDoor.houseName})`;
                }
                if (btnDismount) btnDismount.textContent = "🚪 Entrar na Porta";
                if (btnTouchDismount) btnTouchDismount.textContent = "🚪";
            } else {
                if (btnDismount) btnDismount.textContent = "🏍️ Subir na Moto";
                if (btnTouchDismount) btnTouchDismount.textContent = "🚶";
                const distToBike = this.game.character.position.distanceTo(this.game.bike.position);
                if (distToBike >= 3.2 && promptEl) {
                    promptEl.style.display = 'none';
                }
            }
        }
    }

    // Tenta entrar ou sair pela porta
    tryEnterDoor() {
        if (this.game.isInsideInterior) {
            // Está saindo da casa para a calçada da rua
            const exitDoorPos = new THREE.Vector3(0, -120, 14 / 2 - 1.0);
            if (this.game.character.position.distanceTo(exitDoorPos) < 3.5) {
                this.exitHouse();
                return true;
            }
        } else {
            // Está na calçada tentando entrar na casa
            let targetDoor = null;
            let minDist = 3.8;
            for (let door of this.doors) {
                const dist = this.game.character.position.distanceTo(door.pos);
                if (dist < minDist) {
                    minDist = dist;
                    targetDoor = door;
                }
            }
            if (targetDoor) {
                this.enterHouse(targetDoor);
                return true;
            }
        }
        return false;
    }

    // Entra na Casa do Morador
    enterHouse(door) {
        this.game.isInsideInterior = true;
        this.residentWaved = false;
        this.activeHouseName = door.houseName;

        // Salva onde o jogador estava na rua para poder voltar
        this.returnPosition.copy(this.game.character.position);
        this.returnRotation = this.game.character.rotation.y;

        window.soundEngine.playDoorbell();
        setTimeout(() => window.soundEngine.playDoorOpen(), 300);

        // Teleporta o personagem para a entrada da casa
        this.game.character.position.set(0, -120, 14 / 2 - 2.0);
        this.game.character.rotation.y = Math.PI;

        this.game.showPopupNotice(`🚪 VOCÊ ENTROU NA ${door.houseName}!<br><small>Fale com o morador para entregar o pedido</small>`, "info");
    }

    // Sai da Casa e volta para a rua
    exitHouse() {
        this.game.isInsideInterior = false;
        window.soundEngine.playDoorOpen();

        // Teleporta de volta para a calçada em frente à casa
        this.game.character.position.copy(this.returnPosition);
        this.game.character.rotation.y = this.returnRotation;

        this.game.showPopupNotice("🏙️ VOCÊ SAIU PARA A RUA! Sua moto está te esperando.", "info");

        const promptEl = document.getElementById('mount-prompt');
        if (promptEl) promptEl.style.display = 'none';
    }
}

window.InteriorManager = InteriorManager;
