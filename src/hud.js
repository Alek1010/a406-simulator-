export function createHud() {
    const mphEl = document.getElementById('mph');
    const scoreEl = document.getElementById('score');
    const multiEl = document.getElementById('multi');
    const popupEl = document.getElementById('popup');
    let popupTimer = null;

    return {
        update(mph, score, multiplier) {
            mphEl.innerText = Math.round(mph);
            scoreEl.innerText = Math.floor(score);
            multiEl.innerText = `${multiplier}x MULTIPLIER`;
        },
        showPopup(text, color) {
            popupEl.innerText = text;
            popupEl.style.color = color;
            popupEl.style.textShadow = `0 0 15px ${color}`;
            popupEl.style.opacity = '1';
            clearTimeout(popupTimer);
            popupTimer = setTimeout(() => { popupEl.style.opacity = '0'; }, 900);
        }
    };
}
