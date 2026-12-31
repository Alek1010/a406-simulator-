import * as THREE from 'three';

const LANES = [-4.5, 0, 4.5];
const VEHICLE_TYPES = [
    { w: 1.75, h: 1.4, l: 4.3, color: 0xd8dee9, speed: 40 }, // Prius
    { w: 2.0, h: 2.2, l: 5.2, color: 0xffffff, speed: 46 },  // Transit
    { w: 2.4, h: 3.4, l: 11.0, color: 0x2e4057, speed: 38 }  // Lorry
];

export function createTrafficManager(scene) {
    const cars = [];

    function spawnCar(zPos) {
        const type = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)];
        const group = new THREE.Group();

        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(type.w, type.h, type.l),
            new THREE.MeshStandardMaterial({ color: type.color })
        );
        mesh.position.y = type.h / 2;
        group.add(mesh);

        const lights = new THREE.Mesh(
            new THREE.BoxGeometry(type.w * 0.85, 0.22, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xff0000 })
        );
        lights.position.set(0, 0.75, type.l / 2 + 0.02);
        group.add(lights);

        group.position.set(LANES[Math.floor(Math.random() * LANES.length)], 0, zPos);
        scene.add(group);

        return { mesh: group, speed: type.speed, width: type.w, length: type.l, scored: false };
    }

    for (let i = 1; i <= 7; i++) cars.push(spawnCar(-i * 45));

    return {
        update(playerState, gameState, hud) {
            const playerX = playerState.mesh.position.x;
            const playerZ = playerState.mesh.position.z;

            cars.forEach(t => {
                t.mesh.position.z += (playerState.speedMph - t.speed) * 0.0075;

                const dx = Math.abs(playerX - t.mesh.position.x);
                const dz = Math.abs(playerZ - t.mesh.position.z);
                const hitWidth = (1.8 + t.width) * 0.46;
                const hitLength = (4.2 + t.length) * 0.48;

                // Crash check
                if (dx < hitWidth && dz < hitLength) {
                    playerState.speedMph = 25;
                    gameState.multiplier = 1;
                    hud.showPopup('CRASH! MULTIPLIER RESET', '#ff3333');
                    t.mesh.position.z = -180 - Math.random() * 40;
                    t.mesh.position.x = LANES[Math.floor(Math.random() * LANES.length)];
                }

                // Near-miss check
                if (!t.scored && t.mesh.position.z > 2.5 && t.mesh.position.z < 12) {
                    if (dx < hitWidth + 1.1 && playerState.speedMph >= 60) {
                        t.scored = true;
                        gameState.multiplier = Math.min(10, gameState.multiplier + 1);
                        const bonus = 250 * gameState.multiplier;
                        gameState.score += bonus;
                        hud.showPopup(`CLOSE SWIM! +${bonus}`, '#00ff88');
                    }
                }

                // Recycle ahead
                if (t.mesh.position.z > 20) {
                    t.mesh.position.z = -160 - Math.random() * 60;
                    t.mesh.position.x = LANES[Math.floor(Math.random() * LANES.length)];
                    t.scored = false;
                }
            });
        }
    };
}
