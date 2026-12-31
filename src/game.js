import * as THREE from 'three';
import { setupControls } from './controls.js';
import { createHud } from './hud.js';
import { createEnvironment } from './environment.js';
import { createPlayer } from './player.js';
import { createTrafficManager } from './traffic.js';

// 1. Setup Scene, Camera, Renderer & Lights
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050510, 0.014);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3.2, 6.5);
camera.lookAt(0, 1, -10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const dirLight = new THREE.DirectionalLight(0xffaa44, 1.5);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

// 2. Initialize Game Modules
const controls = setupControls();
const hud = createHud();
const environment = createEnvironment(scene);
const player = createPlayer(scene);
const traffic = createTrafficManager(scene);

const gameState = { score: 0, multiplier: 1 };

// 3. Clean Main Game Loop
function animate() {
    requestAnimationFrame(animate);

    player.update(controls, camera);

    const moveStep = player.state.speedMph * 0.0075;
    environment.update(moveStep);
    traffic.update(player.state, gameState, hud);

    if (player.state.speedMph > 65) {
        gameState.score += (player.state.speedMph * 0.02) * gameState.multiplier;
    }

    hud.update(player.state.speedMph, gameState.score, gameState.multiplier);
    renderer.render(scene, camera);
}

animate();
