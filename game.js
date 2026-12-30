import * as THREE from 'three';

// 1. SCENE, CAMERA & RENDERER
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050510, 0.014);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. LIGHTING
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const dirLight = new THREE.DirectionalLight(0xffaa44, 1.5);
dirLight.position.set(10, 20, 10);
scene.add(dirLight);

// 3. THE A406 ROAD & LANE LINES
const roadGeo = new THREE.PlaneGeometry(14, 1000);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
const road = new THREE.Mesh(roadGeo, roadMat);
road.rotation.x = -Math.PI / 2;
scene.add(road);

const roadLines = [];
const lineGeo = new THREE.PlaneGeometry(0.25, 3);
const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

for (let z = 10; z > -300; z -= 12) {
    [-2.3, 2.3].forEach(xPos => {
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(xPos, 0.02, z);
        scene.add(line);
        roadLines.push(line);
    });
}

// 3B. SOLID EDGE LINES & STEEL CRASH BARRIERS
[-6.7, 6.7].forEach(edgeX => {
    // Solid white shoulder line
    const edgeLine = new THREE.Mesh(
        new THREE.PlaneGeometry(0.25, 1000),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    edgeLine.rotation.x = -Math.PI / 2;
    edgeLine.position.set(edgeX, 0.02, -450);
    scene.add(edgeLine);

    // Steel Armco crash barrier
    const barrier = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.85, 1000),
        new THREE.MeshStandardMaterial({ color: 0x6c757d, metalness: 0.6, roughness: 0.4 })
    );
    barrier.position.set(edgeX > 0 ? 7.3 : -7.3, 0.45, -450);
    scene.add(barrier);
});

// 3C. LONDON STREETLAMPS & OVERHEAD A406 GANTRY SIGNS
const sceneryProps = [];

// Helper to paint a crisp green UK "A406 North Circular" road sign texture
function createA406SignTexture() {
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const ctx = signCanvas.getContext('2d');

    // Classic UK primary route green background + white border
    ctx.fillStyle = '#006633';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);

    // Yellow "A406" route number + white destination text
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 42px Arial';
    ctx.fillText('A406', 35, 78);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial';
    ctx.fillText('North Circular (W)', 165, 76);

    return new THREE.CanvasTexture(signCanvas);
}

const signTexture = createA406SignTexture();

// Spawn 10 pairs of streetlamps + 1 overhead gantry sign
for (let i = 0; i < 10; i++) {
    const zPos = -i * 35;
    const propGroup = new THREE.Group();
    propGroup.position.z = zPos;

    // Left & Right Streetlamps
    [-7.6, 7.6].forEach(sideX => {
        const isLeft = sideX < 0;
        // Vertical pole
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.16, 8.5),
            new THREE.MeshStandardMaterial({ color: 0x495057 })
        );
        pole.position.set(sideX, 4.25, 0);
        propGroup.add(pole);

        // Overhanging arm reaching over the lane
        const arm = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 0.12, 0.12),
            new THREE.MeshStandardMaterial({ color: 0x495057 })
        );
        arm.position.set(isLeft ? sideX + 1.1 : sideX - 1.1, 8.4, 0);
        propGroup.add(arm);

        // Glowing warm orange sodium bulb
        const bulb = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.15, 0.3),
            new THREE.MeshBasicMaterial({ color: 0xffaa33 })
        );
        bulb.position.set(isLeft ? sideX + 2.1 : sideX - 2.1, 8.3, 0);
        propGroup.add(bulb);
    });

    // Add a full-width green A406 gantry sign on every 10th lamp (every 350m)
    if (i === 5) {
        const gantryBar = new THREE.Mesh(
            new THREE.BoxGeometry(15.6, 0.3, 0.3),
            new THREE.MeshStandardMaterial({ color: 0x495057 })
        );
        gantryBar.position.set(0, 7.2, 0);
        propGroup.add(gantryBar);

        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(8.5, 2.1, 0.2),
            new THREE.MeshBasicMaterial({ map: signTexture })
        );
        signBoard.position.set(0, 7.2, 0.15);
        propGroup.add(signBoard);
    }

    scene.add(propGroup);
    sceneryProps.push(propGroup);
}



// 4. YOUR CAR (Nardo Grey RS3 + Red Rear LED Taillights)
const car = new THREE.Group(); // Group lets us attach taillights to the body
const bodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.3, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x7c8288 })
);
bodyMesh.position.y = 0.65;
car.add(bodyMesh);

// Glowing RS3 rear light bar
const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.18, 0.1),
    new THREE.MeshBasicMaterial({ color: 0xff1111 })
);
tailLight.position.set(0, 0.85, 2.11);
car.add(tailLight);
scene.add(car);

camera.position.set(0, 3.2, 6.5);
camera.lookAt(0, 1, -10);

// 5. A406 TRAFFIC GENERATOR (Priuses, White Vans & Lorries)
const trafficCars = [];
const lanes = [-4.5, 0, 4.5]; // Left, Middle, Right lanes
const vehicleTypes = [
    { name: 'Prius', w: 1.75, h: 1.4, l: 4.3, color: 0xd8dee9, speed: 40 },  // Silver Uber Prius
    { name: 'Transit', w: 2.0, h: 2.2, l: 5.2, color: 0xffffff, speed: 46 }, // White Transit Van
    { name: 'Lorry', w: 2.4, h: 3.4, l: 11.0, color: 0x2e4057, speed: 38 }   // Slow A406 HGV
];

function createTrafficCar(zPos) {
    const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
    const group = new THREE.Group();

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(type.w, type.h, type.l),
        new THREE.MeshStandardMaterial({ color: type.color })
    );
    mesh.position.y = type.h / 2;
    group.add(mesh);

    // Bright red taillights so you can spot them in the dark
    const lights = new THREE.Mesh(
        new THREE.BoxGeometry(type.w * 0.85, 0.22, 0.1),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    lights.position.set(0, 0.75, type.l / 2 + 0.02);
    group.add(lights);

    const laneX = lanes[Math.floor(Math.random() * lanes.length)];
    group.position.set(laneX, 0, zPos);
    scene.add(group);

    return { mesh: group, speed: type.speed, width: type.w, length: type.l, scored: false };
}

// Spawn 7 traffic cars spaced down the A406 ahead of you
for (let i = 1; i <= 7; i++) {
    trafficCars.push(createTrafficCar(-i * 45));
}

// 6. CONTROLS
const controls = { left: false, right: false, gas: false, brake: false };
window.addEventListener('keydown', (e) => {
    if (e.key === 'a' || e.key === 'ArrowLeft') controls.left = true;
    if (e.key === 'd' || e.key === 'ArrowRight') controls.right = true;
    if (e.key === 'w' || e.key === 'ArrowUp') controls.gas = true;
    if (e.key === 's' || e.key === 'ArrowDown') controls.brake = true;
});
window.addEventListener('keyup', (e) => {
    if (e.key === 'a' || e.key === 'ArrowLeft') controls.left = false;
    if (e.key === 'd' || e.key === 'ArrowRight') controls.right = false;
    if (e.key === 'w' || e.key === 'ArrowUp') controls.gas = false;
    if (e.key === 's' || e.key === 'ArrowDown') controls.brake = false;
});

function bindButton(id, action) {
    const btn = document.getElementById(id);
    btn.addEventListener('pointerdown', () => controls[action] = true);
    btn.addEventListener('pointerup', () => controls[action] = false);
    btn.addEventListener('pointerleave', () => controls[action] = false);
}
bindButton('btnLeft', 'left');
bindButton('btnRight', 'right');
bindButton('btnGas', 'gas');
bindButton('btnBrake', 'brake');

// 7. HUD & POPUP HELPERS
let speedMph = 40;
const maxSpeed = 155;
let score = 0;
let multiplier = 1;
let popupTimer = null;

const mphDisplay = document.getElementById('mph');
const scoreDisplay = document.getElementById('score');
const multiDisplay = document.getElementById('multi');
const popup = document.getElementById('popup');

function showPopup(text, color) {
    popup.innerText = text;
    popup.style.color = color;
    popup.style.textShadow = `0 0 15px ${color}`;
    popup.style.opacity = '1';
    clearTimeout(popupTimer);
    popupTimer = setTimeout(() => { popup.style.opacity = '0'; }, 900);
}

// 8. MAIN GAME LOOP
function animate() {
    requestAnimationFrame(animate);

    // Speed & Steering (capped at realistic 120 MPH for the A406)
    if (controls.gas) speedMph += 0.45;
    else if (controls.brake) speedMph -= 1.5;
    else speedMph -= 0.12;
    speedMph = Math.max(0, Math.min(120, speedMph));
    mphDisplay.innerText = Math.round(speedMph);

    // Light up brake lights when braking
    tailLight.material.color.setHex(controls.brake ? 0xff1111 : 0x660000);

    const steerSpeed = 0.14;
    if (controls.left && car.position.x > -5.2) {
        car.position.x -= steerSpeed;
        car.rotation.z = 0.06;
    } else if (controls.right && car.position.x < 5.2) {
        car.position.x += steerSpeed;
        car.rotation.z = -0.06;
    } else {
        car.rotation.z *= 0.85;
    }

    // Passive speed points when driving over 65 MPH
    if (speedMph > 65) {
        score += (speedMph * 0.02) * multiplier;
        scoreDisplay.innerText = Math.floor(score);
    }

    // Camera follow + FOV rush
    camera.position.x += (car.position.x * 0.7 - camera.position.x) * 0.1;
    camera.fov = 75 + (speedMph / 120) * 18;
    camera.updateProjectionMatrix();

    // True-to-scale road & scenery movement (0.0075 = real meters per frame)
    const moveStep = speedMph * 0.0075;

    roadLines.forEach(line => {
        line.position.z += moveStep;
        if (line.position.z > 15) line.position.z -= 312;
    });

    // Moved OUTSIDE the traffic loop so lamps scroll once per frame!
    sceneryProps.forEach(prop => {
        prop.position.z += moveStep;
        if (prop.position.z > 15) prop.position.z -= 350;
    });

    // Update Traffic, Near Misses & Crashes
    trafficCars.forEach(t => {
        const relativeStep = (speedMph - t.speed) * 0.0075;
        t.mesh.position.z += relativeStep;

        const dx = Math.abs(car.position.x - t.mesh.position.x);
        const dz = Math.abs(car.position.z - t.mesh.position.z);
        const hitWidth = (1.8 + t.width) * 0.46;
        const hitLength = (4.2 + t.length) * 0.48;

        // 1) Crash Check
        if (dx < hitWidth && dz < hitLength) {
            speedMph = 25;
            multiplier = 1;
            multiDisplay.innerText = '1x MULTIPLIER';
            showPopup('CRASH! MULTIPLIER RESET', '#ff3333');
            t.mesh.position.z = -180 - Math.random() * 40;
            t.mesh.position.x = lanes[Math.floor(Math.random() * lanes.length)];
        }

        // 2) Near-Miss ("Close Swim") Check
        if (!t.scored && t.mesh.position.z > 2.5 && t.mesh.position.z < 12) {
            if (dx < hitWidth + 1.1 && speedMph >= 60) {
                t.scored = true;
                multiplier = Math.min(10, multiplier + 1);
                const bonus = 250 * multiplier;
                score += bonus;
                scoreDisplay.innerText = Math.floor(score);
                multiDisplay.innerText = `${multiplier}x MULTIPLIER`;
                showPopup(`CLOSE SWIM! +${bonus}`, '#00ff88');
            }
        }

        // 3) Recycle traffic closer (-160m to -220m) so the A406 stays busy
        if (t.mesh.position.z > 20) {
            t.mesh.position.z = -160 - Math.random() * 60;
            t.mesh.position.x = lanes[Math.floor(Math.random() * lanes.length)];
            t.scored = false;
        }
    });

    renderer.render(scene, camera);
}
animate();

