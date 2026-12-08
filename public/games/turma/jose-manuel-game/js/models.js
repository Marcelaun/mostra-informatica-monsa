/**
 * O LADRÃO DE OVOS 3D - GERADOR DE MODELOS E CENÁRIO EM THREE.JS
 * Modelos 3D estilizados e texturas procedurais geradas via Canvas 2D
 */

const GameModels = {
  // Criação de Texturas Procedurais via Canvas 2D
  textures: {
    createGrassTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Fundo verde estilizado
      ctx.fillStyle = '#2d6a4f';
      ctx.fillRect(0, 0, 512, 512);

      // Manchas sutis de relevo
      for (let i = 0; i < 400; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = 2 + Math.random() * 4;
        ctx.fillStyle = Math.random() > 0.5 ? '#1b4332' : '#40916c';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pequenas florzinhas brancas e amarelas
      for (let i = 0; i < 45; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(12, 12);
      return texture;
    },

    createWoodTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 4;
      for (let y = 0; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }

      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.beginPath();
        ctx.moveTo(Math.random() * 256, Math.random() * 256);
        ctx.lineTo(Math.random() * 256, Math.random() * 256);
        ctx.stroke();
      }

      const texture = new THREE.CanvasTexture(canvas);
      return texture;
    },

    createHayTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = '#fef08a';
      for (let i = 0; i < 200; i++) {
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.beginPath();
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 20);
        ctx.stroke();
      }

      return new THREE.CanvasTexture(canvas);
    }
  },

  // 1. Criação do Personagem Jogador (Finn, o Guaxinim / Raposa Ladra)
  createPlayer() {
    const group = new THREE.Group();

    // Materiais
    const furDarkMat = new THREE.MeshLambertMaterial({ color: 0x334155 }); // Cinza escuro / Pelagem
    const furLightMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }); // Branco da barriga/focinho
    const cloakMat = new THREE.MeshLambertMaterial({ color: 0x065f46 }); // Manto furtivo verde musgo
    const maskMat = new THREE.MeshLambertMaterial({ color: 0x0f172a }); // Máscara de bandido
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const leatherMat = new THREE.MeshLambertMaterial({ color: 0x78350f }); // Mochila de couro
    const noseMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

    // Tronco / Corpo
    const bodyGeo = new THREE.CylinderGeometry(0.35, 0.45, 0.8, 8);
    const body = new THREE.Mesh(bodyGeo, furDarkMat);
    body.position.y = 0.55;
    body.castShadow = true;
    group.add(body);

    // Barriga Clara
    const bellyGeo = new THREE.CylinderGeometry(0.36, 0.46, 0.7, 8, 1, false, 0, Math.PI * 0.8);
    const belly = new THREE.Mesh(bellyGeo, furLightMat);
    belly.position.set(0, 0.55, 0.05);
    belly.rotation.y = -Math.PI * 0.4;
    group.add(belly);

    // Manto / Capuz nas Costas
    const cloakGeo = new THREE.ConeGeometry(0.48, 0.6, 7);
    const cloak = new THREE.Mesh(cloakGeo, cloakMat);
    cloak.position.set(0, 0.65, -0.15);
    cloak.rotation.x = 0.3;
    group.add(cloak);

    // Cabeça
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.05, 0.05);

    const headGeo = new THREE.SphereGeometry(0.38, 10, 10);
    const head = new THREE.Mesh(headGeo, furDarkMat);
    head.castShadow = true;
    headGroup.add(head);

    // Focinho
    const snoutGeo = new THREE.ConeGeometry(0.18, 0.32, 6);
    const snout = new THREE.Mesh(snoutGeo, furLightMat);
    snout.rotation.x = Math.PI * 0.5;
    snout.position.set(0, -0.05, 0.38);
    headGroup.add(snout);

    // Narizinho preto
    const noseGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const nose = new THREE.Mesh(noseGeo, noseMat);
    nose.position.set(0, 0.03, 0.53);
    headGroup.add(nose);

    // Máscara de Ladrão (Faixa escura nos olhos)
    const maskGeo = new THREE.BoxGeometry(0.55, 0.16, 0.4);
    const mask = new THREE.Mesh(maskGeo, maskMat);
    mask.position.set(0, 0.05, 0.2);
    headGroup.add(mask);

    // Olhos
    [-0.14, 0.14].forEach(x => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), eyeMat);
      eye.position.set(x, 0.06, 0.36);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), pupilMat);
      pupil.position.set(x, 0.06, 0.41);
      headGroup.add(eye);
      headGroup.add(pupil);
    });

    // Orelhas pontudas
    [-0.22, 0.22].forEach((x, idx) => {
      const earGeo = new THREE.ConeGeometry(0.14, 0.3, 4);
      const ear = new THREE.Mesh(earGeo, furDarkMat);
      ear.position.set(x, 0.35, -0.05);
      ear.rotation.z = idx === 0 ? 0.3 : -0.3;
      headGroup.add(ear);

      const innerEarGeo = new THREE.ConeGeometry(0.08, 0.2, 4);
      const innerEar = new THREE.Mesh(innerEarGeo, new THREE.MeshLambertMaterial({ color: 0xf472b6 }));
      innerEar.position.set(x, 0.35, -0.02);
      innerEar.rotation.z = idx === 0 ? 0.3 : -0.3;
      headGroup.add(innerEar);
    });

    group.add(headGroup);

    // Mochila nas costas (Carregador de Ovos)
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 0.65, -0.4);

    const packGeo = new THREE.BoxGeometry(0.5, 0.5, 0.32);
    const pack = new THREE.Mesh(packGeo, leatherMat);
    pack.castShadow = true;
    packGroup.add(pack);

    // Fivelas douradas
    const buckleMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.04), buckleMat);
    buckle.position.set(0, 0.05, -0.17);
    packGroup.add(buckle);

    // Suportes para ovos roubados (visíveis na mochila!)
    const carriedEggsGroup = new THREE.Group();
    carriedEggsGroup.position.set(0, 0.25, 0);
    packGroup.add(carriedEggsGroup);

    group.add(packGroup);

    // Cauda felpuda com anéis
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.3, -0.35);

    const tailPart1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.35, 6), furDarkMat);
    tailPart1.rotation.x = -0.7;
    tailPart1.position.set(0, 0.1, -0.12);
    tailGroup.add(tailPart1);

    const tailPart2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), furLightMat);
    tailPart2.position.set(0, 0.25, -0.28);
    tailGroup.add(tailPart2);

    group.add(tailGroup);

    // Pernas / Patas
    const legs = [];
    [-0.18, 0.18].forEach(x => {
      const legGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.35, 6);
      const leg = new THREE.Mesh(legGeo, furDarkMat);
      leg.position.set(x, 0.18, 0);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);
    });

    // Posição base e propriedades para animação
    return {
      mesh: group,
      head: headGroup,
      tail: tailGroup,
      legs: legs,
      pack: packGroup,
      carriedEggsGroup: carriedEggsGroup,
      animTime: 0,

      updateAnimation(speed, isCrouching, delta) {
        this.animTime += delta * (speed > 0.1 ? speed * 12 : 2);

        // Movimento das pernas
        if (speed > 0.1) {
          this.legs[0].rotation.x = Math.sin(this.animTime) * 0.7;
          this.legs[1].rotation.x = -Math.sin(this.animTime) * 0.7;
          this.tail.rotation.y = Math.sin(this.animTime * 0.8) * 0.5;
          this.tail.rotation.z = Math.cos(this.animTime * 0.5) * 0.2;
          this.head.position.y = 1.05 + Math.abs(Math.sin(this.animTime * 2)) * 0.05;
        } else {
          this.legs[0].rotation.x = 0;
          this.legs[1].rotation.x = 0;
          this.tail.rotation.y = Math.sin(this.animTime * 0.5) * 0.2;
          this.head.position.y = 1.05 + Math.sin(this.animTime * 0.8) * 0.02;
        }

        // Postura furtiva ao agachar
        if (isCrouching) {
          group.scale.set(1.05, 0.7, 1.05);
          group.position.y = -0.15;
        } else {
          group.scale.set(1, 1, 1);
          group.position.y = 0;
        }
      },

      // Atualiza visualmente os ovos que o jogador carrega
      setCarriedEggs(eggs) {
        while (carriedEggsGroup.children.length > 0) {
          carriedEggsGroup.remove(carriedEggsGroup.children[0]);
        }

        eggs.forEach((eggData, idx) => {
          const miniEgg = GameModels.createMiniEgg(eggData.type);
          miniEgg.position.set((idx === 0 ? -0.15 : 0.15), 0.1 + idx * 0.08, 0);
          miniEgg.scale.set(0.45, 0.45, 0.45);
          miniEgg.rotation.z = (idx === 0 ? 0.2 : -0.2);
          carriedEggsGroup.add(miniEgg);
        });
      }
    };
  },

  // 2. Criação do Guardião Titã (Barnaby, o Galo Titã / Guardião dos Ninhos)
  createGuardian(type = 'rooster') {
    const group = new THREE.Group();

    // Materiais
    const bodyColor = type === 'dragon' ? 0xb91c1c : 0x0f766e; // Dragão rubro ou Galo esmeralda
    const featherMat = new THREE.MeshLambertMaterial({ color: bodyColor });
    const wingMat = new THREE.MeshLambertMaterial({ color: type === 'dragon' ? 0x991b1b : 0x115e59 });
    const crestMat = new THREE.MeshLambertMaterial({ color: 0xef4444 }); // Crista vermelha
    const beakMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b }); // Bico dourado
    const legMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyePupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const angryPupilMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });

    // Corpo redondo gigante
    const bodyGeo = new THREE.SphereGeometry(1.4, 12, 12);
    const body = new THREE.Mesh(bodyGeo, featherMat);
    body.position.y = 1.8;
    body.scale.set(1, 1.15, 1.25);
    body.castShadow = true;
    group.add(body);

    // Asas
    const wings = [];
    [-1.3, 1.3].forEach((x, idx) => {
      const wingGeo = new THREE.BoxGeometry(0.2, 1.1, 1.4);
      const wing = new THREE.Mesh(wingGeo, wingMat);
      wing.position.set(x, 1.9, 0);
      wing.rotation.z = idx === 0 ? 0.15 : -0.15;
      group.add(wing);
      wings.push(wing);
    });

    // Pescoço e Cabeça
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.8, 0.8);

    const headGeo = new THREE.SphereGeometry(0.8, 10, 10);
    const head = new THREE.Mesh(headGeo, featherMat);
    head.castShadow = true;
    headGroup.add(head);

    // Crista no topo
    const crestGeo = new THREE.ConeGeometry(0.25, 0.7, 5);
    const crest = new THREE.Mesh(crestGeo, crestMat);
    crest.position.set(0, 0.85, -0.1);
    crest.rotation.x = -0.3;
    headGroup.add(crest);

    // Bico Afiado
    const beakGeo = new THREE.ConeGeometry(0.3, 0.85, 4);
    const beak = new THREE.Mesh(beakGeo, beakMat);
    beak.position.set(0, -0.1, 0.95);
    beak.rotation.x = Math.PI * 0.5;
    headGroup.add(beak);

    // Olhos Expressivos
    const eyes = [];
    const pupils = [];
    [-0.45, 0.45].forEach(x => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), eyeWhiteMat);
      eye.position.set(x, 0.2, 0.6);
      headGroup.add(eye);
      eyes.push(eye);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), eyePupilMat);
      pupil.position.set(x, 0.2, 0.78);
      headGroup.add(pupil);
      pupils.push(pupil);
    });

    group.add(headGroup);

    // Pernas e Garras
    const legs = [];
    [-0.6, 0.6].forEach(x => {
      const legGeo = new THREE.CylinderGeometry(0.15, 0.18, 1.2, 6);
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(x, 0.6, 0);
      leg.castShadow = true;
      group.add(leg);
      legs.push(leg);

      // Garra / Pata no chão
      const footGeo = new THREE.BoxGeometry(0.45, 0.12, 0.65);
      const foot = new THREE.Mesh(footGeo, legMat);
      foot.position.set(x, 0.06, 0.15);
      group.add(foot);
    });

    // Cauda de penas altas
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 2.1, -1.3);

    for (let i = 0; i < 3; i++) {
      const featherGeo = new THREE.ConeGeometry(0.25, 1.6, 4);
      const feather = new THREE.Mesh(featherGeo, wingMat);
      feather.position.set((i - 1) * 0.35, 0.5, 0);
      feather.rotation.x = -0.6;
      feather.rotation.z = (i - 1) * 0.25;
      tailGroup.add(feather);
    }
    group.add(tailGroup);

    // Cone de Visão Volumétrico 3D (Lanterna dos olhos até o chão)
    const coneAngle = Math.PI * 0.35; // ~63 graus
    const coneLength = 16;
    const coneRadius = Math.tan(coneAngle * 0.5) * coneLength;

    const visionConeGeo = new THREE.ConeGeometry(coneRadius, coneLength, 16, 1, true);
    // Orientar o cone para a frente
    visionConeGeo.rotateX(Math.PI * 0.5);
    visionConeGeo.translate(0, 0, coneLength * 0.5);

    const visionMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const visionCone = new THREE.Mesh(visionConeGeo, visionMat);
    visionCone.position.set(0, 1.8, 0.5);
    group.add(visionCone);

    // Indicador Flutuante 3D (Status: Zzz, ?, !)
    const statusSprite = GameModels.createStatusSprite('Zzz');
    statusSprite.position.set(0, 4.4, 0.5);
    group.add(statusSprite);

    return {
      mesh: group,
      head: headGroup,
      wings: wings,
      legs: legs,
      tail: tailGroup,
      visionCone: visionCone,
      visionMat: visionMat,
      statusSprite: statusSprite,
      pupils: pupils,
      animTime: 0,

      updateVisualState(state, delta, speed = 0) {
        this.animTime += delta * 4;

        if (state === 'SLEEPING') {
          this.head.position.y = 2.4;
          this.head.rotation.x = 0.4;
          this.visionCone.visible = false;
          statusSprite.visible = true;
          this.updateSpriteText('Zzz');

          // Respiração suave
          group.scale.y = 1 + Math.sin(this.animTime * 0.5) * 0.04;
        } else if (state === 'PATROLLING') {
          this.visionCone.visible = true;
          this.visionMat.color.setHex(0x10b981); // Verde calmo
          this.visionMat.opacity = 0.15;
          statusSprite.visible = false;

          // Caminhada com balanço de cabeça e passos
          this.head.position.y = 2.8 + Math.sin(this.animTime) * 0.1;
          this.head.position.z = 0.8 + Math.cos(this.animTime) * 0.1;
          this.legs[0].rotation.x = Math.sin(this.animTime) * 0.45;
          this.legs[1].rotation.x = -Math.sin(this.animTime) * 0.45;
          group.scale.y = 1;
        } else if (state === 'SUSPICIOUS') {
          this.visionCone.visible = true;
          this.visionMat.color.setHex(0xf59e0b); // Amarelo de alerta
          this.visionMat.opacity = 0.25;
          statusSprite.visible = true;
          this.updateSpriteText('❓');

          // Cabeça inquisitiva balançando
          this.head.rotation.y = Math.sin(this.animTime * 1.5) * 0.4;
        } else if (state === 'CHASING') {
          this.visionCone.visible = true;
          this.visionMat.color.setHex(0xef4444); // Vermelho furioso
          this.visionMat.opacity = 0.35 + Math.sin(this.animTime * 3) * 0.1;
          statusSprite.visible = true;
          this.updateSpriteText('❗');

          // Asas batendo e pernas correndo rápido
          this.wings[0].rotation.z = 0.3 + Math.sin(this.animTime * 2) * 0.4;
          this.wings[1].rotation.z = -0.3 - Math.sin(this.animTime * 2) * 0.4;
          this.legs[0].rotation.x = Math.sin(this.animTime * 2) * 0.8;
          this.legs[1].rotation.x = -Math.sin(this.animTime * 2) * 0.8;
        }
      },

      updateSpriteText(text) {
        GameModels.updateStatusSprite(this.statusSprite, text);
      }
    };
  },

  // Sprite Billboard para Status (?, !, Zzz)
  createStatusSprite(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, depthTest: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(1.4, 1.4, 1.4);
    sprite.userData = { canvas, ctx, texture, currentText: '' };

    GameModels.updateStatusSprite(sprite, text);
    return sprite;
  },

  updateStatusSprite(sprite, text) {
    if (!sprite.userData || sprite.userData.currentText === text) return;
    sprite.userData.currentText = text;
    const { canvas, ctx, texture } = sprite.userData;

    ctx.clearRect(0, 0, 128, 128);

    // Fundo circular com borda brilhante
    ctx.fillStyle = text === '❗' ? '#ef4444' : (text === '❓' ? '#f59e0b' : '#38bdf8');
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Texto centralizado
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 66);

    texture.needsUpdate = true;
  },

  // 3. Criação dos Ovos Místicos
  createEggModel(type = 'common') {
    const group = new THREE.Group();

    // Geometria clássica do ovo (Esfera com escala cônica)
    const eggGeo = new THREE.SphereGeometry(0.45, 16, 16);
    eggGeo.scale(1, 1.35, 1);

    let mat, glowColor;
    if (type === 'golden') {
      mat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        metalness: 0.85,
        roughness: 0.2,
        emissive: 0x78350f,
        emissiveIntensity: 0.4
      });
      glowColor = 0xfbbf24;
    } else if (type === 'emerald') {
      mat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.15,
        emissive: 0x064e3b,
        emissiveIntensity: 0.5
      });
      glowColor = 0x10b981;
    } else if (type === 'ruby') {
      mat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        roughness: 0.2,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.55
      });
      glowColor = 0xef4444;
    } else {
      mat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        roughness: 0.5
      });
      glowColor = 0xfef9c3;
    }

    const eggMesh = new THREE.Mesh(eggGeo, mat);
    eggMesh.position.y = 0.55;
    eggMesh.castShadow = true;
    group.add(eggMesh);

    // Anel de runas flutuante para ovos raros/dourados
    if (type === 'golden' || type === 'ruby') {
      const ringGeo = new THREE.TorusGeometry(0.65, 0.03, 8, 24);
      const ringMat = new THREE.MeshBasicMaterial({ color: glowColor, wireframe: true });
      const runeRing = new THREE.Mesh(ringGeo, ringMat);
      runeRing.rotation.x = Math.PI * 0.5;
      runeRing.position.y = 0.55;
      group.add(runeRing);
      group.userData.runeRing = runeRing;
    }

    // Luz de aura suave
    const eggLight = new THREE.PointLight(glowColor, 0.8, 4);
    eggLight.position.y = 0.8;
    group.add(eggLight);

    group.userData.type = type;
    group.userData.baseY = 0.55;
    return group;
  },

  // Versão miniatura do ovo para a mochila
  createMiniEgg(type = 'common') {
    const eggGeo = new THREE.SphereGeometry(0.35, 10, 10);
    eggGeo.scale(1, 1.35, 1);
    const color = type === 'golden' ? 0xfbbf24 : (type === 'emerald' ? 0x10b981 : (type === 'ruby' ? 0xef4444 : 0xfef08a));
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3 });
    return new THREE.Mesh(eggGeo, mat);
  },

  // 4. Ninho de Palha
  createNest(isBoss = false) {
    const group = new THREE.Group();

    // Borda circular do ninho (Torus estilizado de gravetos)
    const radius = isBoss ? 2.2 : 1.3;
    const nestRingGeo = new THREE.TorusGeometry(radius, isBoss ? 0.45 : 0.3, 8, 20);
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x5a2d0c });
    const nestRing = new THREE.Mesh(nestRingGeo, woodMat);
    nestRing.rotation.x = Math.PI * 0.5;
    nestRing.position.y = 0.25;
    nestRing.castShadow = true;
    group.add(nestRing);

    // Camada interna de palha fofa
    const strawGeo = new THREE.CylinderGeometry(radius * 0.9, radius * 0.8, 0.2, 16);
    const strawMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const straw = new THREE.Mesh(strawGeo, strawMat);
    straw.position.y = 0.15;
    group.add(straw);

    // Altar de pedra para o ninho de chefe
    if (isBoss) {
      const altarGeo = new THREE.CylinderGeometry(3.2, 3.6, 0.5, 16);
      const stoneMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
      const altar = new THREE.Mesh(altarGeo, stoneMat);
      altar.position.y = -0.25;
      altar.receiveShadow = true;
      group.add(altar);

      // 4 Tochas místicas nos cantos
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI * 0.5) {
        const pillarGeo = new THREE.BoxGeometry(0.3, 1.4, 0.3);
        const pillar = new THREE.Mesh(pillarGeo, stoneMat);
        const px = Math.cos(angle) * 3.1;
        const pz = Math.sin(angle) * 3.1;
        pillar.position.set(px, 0.45, pz);
        group.add(pillar);

        const flameLight = new THREE.PointLight(0xf59e0b, 1.2, 6);
        flameLight.position.set(px, 1.3, pz);
        group.add(flameLight);
      }
    }

    return group;
  },

  // 5. Moita de Esconderijo (Hiding Spot)
  createBush(radius = 1.6) {
    const group = new THREE.Group();
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x166534 });

    // Grupo de esferas sobrepostas para formar uma moita densa e fofa
    const mainSphere = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.8, 8, 8), leafMat);
    mainSphere.position.y = radius * 0.6;
    mainSphere.castShadow = true;
    group.add(mainSphere);

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const subSphere = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.55, 7, 7), leafMat);
      subSphere.position.set(Math.cos(angle) * radius * 0.5, radius * 0.45, Math.sin(angle) * radius * 0.5);
      group.add(subSphere);
    }

    group.userData.radius = radius;
    group.userData.isHidingSpot = true;
    return group;
  },

  // 6. Árvores Estilizadas
  createTree() {
    const group = new THREE.Group();

    // Tronco
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 2.5, 6);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x451a03 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    group.add(trunk);

    // Folhagem cônica em camadas
    const foliageMat = new THREE.MeshLambertMaterial({ color: 0x1e3a1e });
    [
      { r: 2.2, h: 2.2, y: 3.0 },
      { r: 1.7, h: 2.0, y: 4.2 },
      { r: 1.1, h: 1.6, y: 5.2 }
    ].forEach(layer => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(layer.r, layer.h, 7), foliageMat);
      cone.position.y = layer.y;
      cone.castShadow = true;
      group.add(cone);
    });

    return group;
  },

  // 7. Fardo de Palha
  createHayBale() {
    const group = new THREE.Group();
    const baleGeo = new THREE.CylinderGeometry(0.9, 0.9, 1.8, 12);
    const baleMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const bale = new THREE.Mesh(baleGeo, baleMat);
    bale.rotation.z = Math.PI * 0.5;
    bale.position.y = 0.9;
    bale.castShadow = true;
    group.add(bale);

    // Faixas de amarra
    const bandMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
    [-0.5, 0.5].forEach(x => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 6, 16), bandMat);
      band.rotation.y = Math.PI * 0.5;
      band.position.set(x, 0.9, 0);
      group.add(band);
    });

    return group;
  },

  // 8. Cerca Rústica de Madeira
  createFence(length = 3) {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x78350f });

    // Postes verticais
    [-length * 0.5, length * 0.5].forEach(x => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 0.2), woodMat);
      post.position.set(x, 0.65, 0);
      post.castShadow = true;
      group.add(post);
    });

    // Tábuas horizontais
    [0.4, 0.9].forEach(y => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.15, 0.1), woodMat);
      rail.position.set(0, y, 0);
      rail.castShadow = true;
      group.add(rail);
    });

    return group;
  },

  // 9. Base / Carrinho de Fuga (Zona Segura de Entrega)
  createSafeCart() {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x854d0e });
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x334155 });

    // Caixa do carrinho
    const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 1.6), woodMat);
    cartBody.position.y = 0.9;
    cartBody.castShadow = true;
    group.add(cartBody);

    // Rodas
    [
      { x: -0.9, z: 0.9 },
      { x: 0.9, z: 0.9 },
      { x: -0.9, z: -0.9 },
      { x: 0.9, z: -0.9 }
    ].forEach(pos => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.15, 12), metalMat);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.set(pos.x, 0.4, pos.z);
      group.add(wheel);
    });

    // Lanterna de fuga / Farol azul
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    lantern.position.set(-1.1, 1.5, 0.6);
    group.add(lantern);

    const safeLight = new THREE.PointLight(0x38bdf8, 1.5, 7);
    safeLight.position.set(-1.1, 1.6, 0.6);
    group.add(safeLight);

    // Anel de Entrega Seguro no Chão
    const safeRingGeo = new THREE.RingGeometry(2.2, 2.5, 24);
    const safeRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6
    });
    const safeRing = new THREE.Mesh(safeRingGeo, safeRingMat);
    safeRing.rotation.x = -Math.PI * 0.5;
    safeRing.position.y = 0.05;
    group.add(safeRing);

    group.userData.safeRing = safeRing;
    return group;
  },

  // 10. Projétil de Isca (Milho / Pedra de Distração)
  createDistractionPebble() {
    const pebbleGeo = new THREE.DodecahedronGeometry(0.25);
    const pebbleMat = new THREE.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0x78350f });
    const mesh = new THREE.Mesh(pebbleGeo, pebbleMat);
    mesh.castShadow = true;
    return mesh;
  },

  // 11. Nuvem de Bomba de Fumaça
  createSmokeCloud() {
    const group = new THREE.Group();
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.65
    });

    for (let i = 0; i < 12; i++) {
      const r = 0.8 + Math.random() * 0.7;
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 6), smokeMat);
      sphere.position.set(
        (Math.random() - 0.5) * 2.5,
        0.5 + Math.random() * 1.5,
        (Math.random() - 0.5) * 2.5
      );
      group.add(sphere);
    }

    return group;
  }
};
