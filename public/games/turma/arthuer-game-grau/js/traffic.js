/**
 * Sistema de Trânsito Urbano Brasileiro
 * - Veículos populares: Uno Mille com escada no teto, Golzinho, Sedã e Viatura com giroflex
 * - Circulam pelas faixas de trânsito em velocidades realistas
 * - Pontuação bônus por "Fazer Corredor" (passar no meio dos carros em alta velocidade)
 * - Detecção de colisão precisa
 */

class TrafficManager {
    constructor(scene) {
        this.scene = scene;
        this.vehicles = [];
        this.maxVehicles = 8;
        this.lanes = [-3.5, 3.5, 0]; // Faixas de rolamento

        this.materials = {
            unoWhite: new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.3 }),
            golSilver: new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.5, roughness: 0.3 }),
            sedanBlack: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.2 }),
            taxiYellow: new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.3 }),
            policeBody: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 }),
            glass: new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.9, roughness: 0.1 }),
            tire: new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.8 }),
            tailLight: new THREE.MeshBasicMaterial({ color: 0xff1100 }),
            headLight: new THREE.MeshBasicMaterial({ color: 0xffffff }),
            ladderAlu: new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.2 }),
            sirenBlue: new THREE.MeshBasicMaterial({ color: 0x0066ff }),
            sirenRed: new THREE.MeshBasicMaterial({ color: 0xff0022 })
        };

        this.initTraffic();
    }

    initTraffic() {
        const types = ['uno', 'gol', 'sedan', 'taxi', 'police'];
        for (let i = 0; i < this.maxVehicles; i++) {
            const type = types[i % types.length];
            const laneIndex = i % this.lanes.length;
            const z = 80 + i * 45;

            const vehicle = this.createVehicle(type);
            vehicle.mesh.position.set(this.lanes[laneIndex], 0, z);
            vehicle.lane = this.lanes[laneIndex];
            vehicle.speed = 10 + Math.random() * 8; // Velocidade em m/s (~40-65 km/h)
            vehicle.type = type;

            this.vehicles.push(vehicle);
            this.scene.add(vehicle.mesh);
        }
    }

    createVehicle(type) {
        const group = new THREE.Group();
        const m = this.materials;

        let bodyMat = m.unoWhite;
        let isUno = false;
        let isPolice = false;

        if (type === 'uno') {
            bodyMat = m.unoWhite;
            isUno = true;
        } else if (type === 'gol') {
            bodyMat = m.golSilver;
        } else if (type === 'sedan') {
            bodyMat = m.sedanBlack;
        } else if (type === 'taxi') {
            bodyMat = m.taxiYellow;
        } else if (type === 'police') {
            bodyMat = m.policeBody;
            isPolice = true;
        }

        // Chassi principal do carro
        const bodyGeo = new THREE.BoxGeometry(1.85, 0.8, 3.8);
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.set(0, 0.65, 0);
        group.add(body);

        // Cabine com vidros
        const cabinGeo = new THREE.BoxGeometry(1.65, 0.65, 2.0);
        const cabin = new THREE.Mesh(cabinGeo, m.glass);
        cabin.position.set(0, 1.25, -0.2);
        group.add(cabin);

        // Teto do carro
        const roofGeo = new THREE.BoxGeometry(1.68, 0.08, 1.95);
        const roof = new THREE.Mesh(roofGeo, bodyMat);
        roof.position.set(0, 1.6, -0.2);
        group.add(roof);

        // 4 Rodas
        const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
        wheelGeo.rotateZ(Math.PI / 2);
        const wheelPositions = [
            [-0.92, 0.32, 1.2],
            [0.92, 0.32, 1.2],
            [-0.92, 0.32, -1.2],
            [0.92, 0.32, -1.2]
        ];
        for (let pos of wheelPositions) {
            const wheel = new THREE.Mesh(wheelGeo, m.tire);
            wheel.position.set(pos[0], pos[1], pos[2]);
            group.add(wheel);
        }

        // Faróis dianteiros e lanternas traseiras
        const frontLightL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), m.headLight);
        frontLightL.position.set(-0.65, 0.7, 1.92);
        group.add(frontLightL);

        const frontLightR = frontLightL.clone();
        frontLightR.position.x = 0.65;
        group.add(frontLightR);

        const rearLightL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.05), m.tailLight);
        rearLightL.position.set(-0.65, 0.75, -1.92);
        group.add(rearLightL);

        const rearLightR = rearLightL.clone();
        rearLightR.position.x = 0.65;
        group.add(rearLightR);

        // MEME LENDÁRIO: Uno com escada no teto (adiciona escada de alumínio!)
        if (isUno) {
            const ladderGroup = new THREE.Group();
            ladderGroup.position.set(0, 1.75, -0.2);

            // Longarinas da escada
            for (let x of [-0.3, 0.3]) {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 2.6), m.ladderAlu);
                rail.position.set(x, 0, 0);
                ladderGroup.add(rail);
            }
            // Degraus da escada
            for (let z = -1.1; z <= 1.1; z += 0.3) {
                const step = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.03), m.ladderAlu);
                step.position.set(0, 0, z);
                ladderGroup.add(step);
            }
            group.add(ladderGroup);
        }

        // Viatura com giroflex no teto
        let sirenLights = null;
        if (isPolice) {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.22), m.ladderAlu);
            bar.position.set(0, 1.7, -0.2);
            group.add(bar);

            const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.2), m.sirenRed);
            sirenRed.position.set(-0.3, 1.75, -0.2);
            group.add(sirenRed);

            const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.2), m.sirenBlue);
            sirenBlue.position.set(0.3, 1.75, -0.2);
            group.add(sirenBlue);

            sirenLights = { red: sirenRed, blue: sirenBlue };
        }

        // Caixa delimitadora para colisões
        const boundingBox = new THREE.Box3();

        return {
            mesh: group,
            box: boundingBox,
            siren: sirenLights,
            width: 2.0,
            length: 4.2
        };
    }

    update(dt, playerZ) {
        for (let v of this.vehicles) {
            // Avança na direção Z positiva (mesmo sentido da moto)
            v.mesh.position.z += v.speed * dt;

            // Piscar giroflex da polícia
            if (v.siren) {
                const blink = Math.sin(Date.now() * 0.015) > 0;
                v.siren.red.visible = blink;
                v.siren.blue.visible = !blink;
            }

            // Atualiza bounding box
            v.box.setFromObject(v.mesh);

            // Reciclagem: se o carro ficou muito para trás do player, reposiciona na frente
            if (v.mesh.position.z < playerZ - 40) {
                // Encontra o carro mais à frente
                let maxZ = playerZ + 50;
                for (let other of this.vehicles) {
                    if (other.mesh.position.z > maxZ) maxZ = other.mesh.position.z;
                }
                v.mesh.position.z = maxZ + 40 + Math.random() * 30;
                // Troca de faixa aleatória
                v.mesh.position.x = this.lanes[Math.floor(Math.random() * this.lanes.length)];
                v.speed = 10 + Math.random() * 9;
            }

            // Se o carro for muito rápido e passar muito à frente
            if (v.mesh.position.z > playerZ + 350) {
                v.mesh.position.z = playerZ + 90 + Math.random() * 50;
            }
        }
    }

    // Checar colisão com a moto
    checkCollision(bikeBox) {
        for (let v of this.vehicles) {
            if (v.box.intersectsBox(bikeBox)) {
                return v;
            }
        }
        return null;
    }

    // Checar se o jogador está "tirando fininho" / no corredor
    checkNearMiss(bikePos) {
        let isNear = false;
        for (let v of this.vehicles) {
            const dz = Math.abs(bikePos.z - v.mesh.position.z);
            const dx = Math.abs(bikePos.x - v.mesh.position.x);

            // Se estiver lado a lado a menos de 1.8 metros
            if (dz < 3.0 && dx > 0.9 && dx < 2.1) {
                isNear = true;
                break;
            }
        }
        return isNear;
    }
}

window.TrafficManager = TrafficManager;

