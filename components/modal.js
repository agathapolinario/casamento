/* ==========================================================================
   components/modal.js
   Modal genérico e reutilizável para formulários (criar/editar).
   ========================================================================== */

/**
 * Abre um modal.
 * @param {Object} opts
 * @param {string} opts.title - Título exibido no topo do modal.
 * @param {string} opts.bodyHTML - HTML do corpo (formulário) do modal.
 * @param {Function} opts.onMount - Callback chamado após o modal ser inserido no DOM, recebe o elemento do modal.
 */
export function openModal({ title, bodyHTML, onMount }){
  closeModal(); // garante que só exista um modal por vez

  const root = document.getElementById('modal-root');
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'active-modal-overlay';

  overlay.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-label="${title}">
      <button class="modal-close" type="button" aria-label="Fechar">✕</button>
      <h3>${title}</h3>
      <div class="modal-body">${bodyHTML}</div>
    </div>
  `;

  root.appendChild(overlay);

  overlay.querySelector('.modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if(e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', escListener);

  if(typeof onMount === 'function'){
    onMount(overlay);
  }
}

function escListener(e){
  if(e.key === 'Escape') closeModal();
}

export function closeModal(){
  const existing = document.getElementById('active-modal-overlay');
  if(existing) existing.remove();
  document.removeEventListener('keydown', escListener);
}
