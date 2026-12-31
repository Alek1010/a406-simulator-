import * as THREE from 'three';

function createA406SignTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#006633';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 42px Arial';
    ctx.fillText('A406', 35, 78);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial';
    ctx.fillText('North Circular (W)', 165, 76);

    return new THREE.CanvasTexture(canvas);
}

export function createEnvironment(scene) {
    // Road tarmac
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 1000),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
    );
    road.rotation.x = -Math.PI / 2;
    scene.add(road);

    // Dashed lane dividers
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

    // Shoulder lines & Armco barriers
    [-6.7, 6.7].forEach(edgeX => {
        const edgeLine = new THREE.Mesh(
            new THREE.PlaneGeometry(0.25, 1000),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        edgeLine.rotation.x = -Math.PI / 2;
        edgeLine.position.set(edgeX, 0.02, -450);
        scene.add(edgeLine);

        const barrier = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.85, 1000),
            new THREE.MeshStandardMaterial({ color: 0x6c757d, metalness: 0.6, roughness: 0.4 })
        );
        barrier.position.set(edgeX > 0 ? 7.3 : -7.3, 0.45, -450);
        scene.add(barrier);
    });

    // Streetlamps & overhead gantry sign
    const sceneryProps = [];
    const signTexture = createA406SignTexture();

    for (let i = 0; i < 10; i++) {
        const propGroup = new THREE.Group();
        propGroup.position.z = -i * 35;

        [-7.6, 7.6].forEach(sideX => {
            const isLeft = sideX < 0;
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 8.5), new THREE.MeshStandardMaterial({ color: 0x495057 }));
            pole.position.set(sideX, 4.25, 0);
            propGroup.add(pole);

            const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0x495057 }));
            arm.position.set(isLeft ? sideX + 1.1 : sideX - 1.1, 8.4, 0);
            propGroup.add(arm);

            const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.3), new THREE.MeshBasicMaterial({ color: 0xffaa33 }));
            bulb.position.set(isLeft ? sideX + 2.1 : sideX - 2.1, 8.3, 0);
            propGroup.add(bulb);
        });

        if (i === 5) {
            const gantryBar = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: 0x495057 }));
            gantryBar.position.set(0, 7.2, 0);
            propGroup.add(gantryBar);

            const signBoard = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.1, 0.2), new THREE.MeshBasicMaterial({ map: signTexture }));
            signBoard.position.set(0, 7.2, 0.15);
            propGroup.add(signBoard);
        }

        scene.add(propGroup);
        sceneryProps.push(propGroup);
    }

    return {
        update(moveStep) {
            roadLines.forEach(line => {
                line.position.z += moveStep;
                if (line.position.z > 15) line.position.z -= 312;
            });
            sceneryProps.forEach(prop => {
                prop.position.z += moveStep;
                if (prop.position.z > 15) prop.position.z -= 350;
            });
        }
    };
}
