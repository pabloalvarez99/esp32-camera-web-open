const frame = document.querySelector('#frame');
const status = document.querySelector('#status');
let paused = false;
let timer;
let objectUrl;

async function update() {
  if (paused || document.hidden) return;
  try {
    const response = await fetch(`/api/frame?t=${Date.now()}`, {cache:'no-store', signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw new Error('No llega imagen de la cámara. Revisa el PC y el Wi-Fi.');
    const next = URL.createObjectURL(await response.blob());
    frame.src = next;
    frame.hidden = false;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = next;
    status.textContent = 'Cámara conectada';
  } catch (error) {
    status.textContent = error.message;
  }
  if (!paused && !document.hidden) timer = setTimeout(update, 1000);
}

document.querySelector('#pause').addEventListener('click', event => {
  paused = !paused;
  event.currentTarget.textContent = paused ? 'Reanudar' : 'Pausar';
  clearTimeout(timer);
  if (!paused) update();
});

document.addEventListener('visibilitychange', () => {
  clearTimeout(timer);
  if (!document.hidden && !paused) update();
});
update();
