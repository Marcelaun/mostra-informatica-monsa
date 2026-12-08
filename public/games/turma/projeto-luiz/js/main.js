import * as THREE from "../libs/three.module.js";
import { Stadium } from "./stadium.js";
import { SoccerBall } from "./ball.js";
import { Goalkeeper } from "./goalkeeper.js";
import { DefensiveWall } from "./wall.js";
import { GoalTargets } from "./targets.js";
import { GameManager } from "./game.js";

class FootballApp {
  constructor() {
    this.container = document.getElementById("canvas-container");
    this.clock = new THREE.Clock();

    this.initScene();
    this.initEntities();
    this.initEvents();

    this.animate();
  }

  initScene() {
    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070e17);
    this.scene.fog = new THREE.FogExp2(0x070e17, 0.016);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.camera.position.set(0, 2.7, 15.6);
    this.camera.lookAt(0, 1.3, 0);

    // 3. Renderer with premium visual settings
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.container.appendChild(this.renderer.domElement);
  }

  initEntities() {
    // 1. 3D Stadium
    this.stadium = new Stadium(this.scene);

    // 2. Soccer Ball
    this.ball = new SoccerBall(this.scene, this.stadium);

    // 3. Goalkeeper
    this.goalkeeper = new Goalkeeper(this.scene, this.stadium);

    // 4. Defensive Wall
    this.wall = new DefensiveWall(this.scene);

    // 5. Goal Targets
    this.targets = new GoalTargets(this.scene, this.stadium);

    // 6. Game Manager
    this.game = new GameManager(
      this.scene,
      this.camera,
      this.ball,
      this.goalkeeper,
      this.wall,
      this.targets
    );
  }

  initEvents() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(0.05, this.clock.getDelta());

    this.stadium.update(delta);
    this.game.update(delta);

    this.renderer.render(this.scene, this.camera);
  }
}

// Start application when DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  new FootballApp();
});
