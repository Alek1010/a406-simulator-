import * as THREE from 'three';

export function createPlayer(scene) {
    const car = new THREE.Group();
    const bodyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.3, 4.2),
        new THREE.MeshStandardMaterial({ color: 0x7c8288 })
    );
    bodyMesh.position.y = 0.65;
    car.add(bodyMesh);

    const tailLight = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.18, 0.1),
        new THREE.MeshBasicMaterial({ color: 0x660000 })
    );
    tailLight.position.set(0, 0.85, 2.11);
    car.add(tailLight);
    scene.add(car);

    const maxSpeed = 120;
    const state = { speedMph: 40, mesh: car };

    return {
        state,
        update(controls, camera) {
            // Gas, Brake & Coasting
            if (controls.gas) state.speedMph += 0.45;
            else if (controls.brake) state.speedMph -= 1.5;
            else state.speedMph -= 0.12;
            state.speedMph = Math.max(0, Math.min(maxSpeed, state.speedMph));

            // Brake light flare
            tailLight.material.color.setHex(controls.brake ? 0xff1111 : 0x660000);

            // Steering & Body Roll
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

            // Chase Camera + High-Speed FOV
            camera.position.x += (car.position.x * 0.7 - camera.position.x) * 0.1;
            camera.fov = 75 + (state.speedMph / maxSpeed) * 18;
            camera.updateProjectionMatrix();
        }
    };
}
