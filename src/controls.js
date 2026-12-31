export function setupControls() {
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

    const bind = (id, action) => {
        const btn = document.getElementById(id);
        btn.addEventListener('pointerdown', () => controls[action] = true);
        btn.addEventListener('pointerup', () => controls[action] = false);
        btn.addEventListener('pointerleave', () => controls[action] = false);
    };

    bind('btnLeft', 'left');
    bind('btnRight', 'right');
    bind('btnGas', 'gas');
    bind('btnBrake', 'brake');

    return controls;
}
