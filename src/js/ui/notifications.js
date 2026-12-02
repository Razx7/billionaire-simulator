/* === STACKED TOAST NOTIFICATIONS === */
function notice(message, tone='info'){
 const stack = byId('toast-stack');
 if (!stack) return;
 if (tone === 'bad') sfx.play('alert');
 else if (tone === 'good') sfx.play('cash');
 const key = tone + '|' + message;
 const dup = [...stack.children].find(el => el.dataset.k === key);
 if (dup) {
  dup.dataset.n = String((+dup.dataset.n || 1) + 1);
  dup.querySelector('span').textContent = message + ' (×' + dup.dataset.n + ')';
  clearTimeout(dup._t); dup._t = setTimeout(() => dup.remove(), 5200);
  return;
 }
 const toast = document.createElement('div');
 toast.dataset.k = key;
 toast.className = 'toast ' + tone;
 toast.innerHTML = '<span>' + esc(message) + '</span><button aria-label="Fermer">✕</button>';
 toast.querySelector('button').onclick = () => toast.remove();
 stack.appendChild(toast);
 while (stack.children.length > 3) stack.firstChild.remove();
 toast._t = setTimeout(() => { if (toast.parentNode) toast.remove(); }, 5200);
}

