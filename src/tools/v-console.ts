let count = 0;
let lastTime = 0;

export function monitorVConsole() {
  window.addEventListener('click', vConsoleClickHandle);
}

function vConsoleClickHandle() {
  const now = new Date().getTime();
  count = now - lastTime > 500 ? 0:count + 1;
  lastTime = now;
  if (count >= 4) {
    showVConsole();
    window.removeEventListener('click', vConsoleClickHandle);
  }
}

function showVConsole() {
  import('vconsole').then(x => {
    new x.default();
  });
}