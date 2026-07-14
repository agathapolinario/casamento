/* ==========================================================================
   components/toast.js
   Notificações rápidas no canto da tela.
   ========================================================================== */

export function showToast(message, type = 'info'){
  const root = document.getElementById('toast-root');
  if(!root) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  root.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}
