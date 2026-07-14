/* ==========================================================================
   pins.js
   CRUD de pins dentro de um board, com upload de imagem via FileReader,
   favoritar e mover entre boards.
   ========================================================================== */

import { KEYS, getItem, setItem, generateId, todayISO, formatDate } from './storage.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHTML, imageDropFieldHTML, wireImageDropField } from '../components/card.js';
import { navigate } from './router.js';

const CATEGORIES = ['Inspiração', 'Fornecedor', 'Referência', 'Compra', 'Ideia'];

export function getAllPins(){
  return getItem(KEYS.PINS, []);
}

export function getPinsByBoard(boardId){
  return getAllPins().filter(p => p.boardId === boardId);
}

export function savePins(pins){
  setItem(KEYS.PINS, pins);
}

export function deletePinsByBoard(boardId){
  const remaining = getAllPins().filter(p => p.boardId !== boardId);
  savePins(remaining);
}

export function createPin(data){
  const pins = getAllPins();
  const pin = {
    id: generateId(),
    boardId: data.boardId,
    image: data.image || null,
    title: data.title,
    description: data.description || '',
    category: data.category || 'Ideia',
    date: data.date || todayISO(),
    favorite: false
  };
  pins.push(pin);
  savePins(pins);
  return pin;
}

export function updatePin(id, updates){
  const pins = getAllPins();
  const idx = pins.findIndex(p => p.id === id);
  if(idx === -1) return null;
  pins[idx] = { ...pins[idx], ...updates };
  savePins(pins);
  return pins[idx];
}

export function deletePin(id){
  savePins(getAllPins().filter(p => p.id !== id));
}

export function toggleFavorite(id){
  const pin = getAllPins().find(p => p.id === id);
  if(!pin) return;
  updatePin(id, { favorite: !pin.favorite });
}

/* ==========================================================================
   RENDER — Página de detalhe de um board (/board/:id)
   ========================================================================== */
export function renderBoardDetailPage(container, params){
  // Import tardio para evitar problemas de ciclo na inicialização do módulo
  import('./boards.js').then(({ getBoardById }) => {
    const boardId = params.id || (params.get && params.get('id'));
    const board = getBoardById(boardId);

    if(!board){
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🥀</span>
          <h3>Board não encontrado</h3>
          <p>Ele pode ter sido excluído.</p>
          <button class="btn btn-primary" id="back-to-boards">Voltar aos boards</button>
        </div>
      `;
      container.querySelector('#back-to-boards').addEventListener('click', () => navigate('/boards'));
      return;
    }

    let activeFilter = 'all';
    renderBoardDetail(container, board, activeFilter);
  });
}

function renderBoardDetail(container, board, activeFilter){
  const allPins = getPinsByBoard(board.id);
  const pins = activeFilter === 'all'
    ? allPins
    : activeFilter === 'favorites'
      ? allPins.filter(p => p.favorite)
      : allPins.filter(p => p.category === activeFilter);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow"><a href="#/boards" style="text-decoration:none;color:inherit;">← Boards</a></span>
        <h2>${escapeHTML(board.name)}</h2>
        <p class="page-sub">${escapeHTML(board.description || '')}</p>
      </div>
      <button class="btn btn-primary" id="add-pin-btn">+ Adicionar Pin</button>
    </div>

    <div class="pin-toolbar">
      <div class="pin-filters" id="pin-filters">
        <button class="chip ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">Todos (${allPins.length})</button>
        <button class="chip ${activeFilter === 'favorites' ? 'active' : ''}" data-filter="favorites">★ Favoritos</button>
        ${CATEGORIES.map(cat => `<button class="chip ${activeFilter === cat ? 'active' : ''}" data-filter="${cat}">${cat}</button>`).join('')}
      </div>
    </div>

    <div id="pins-container"></div>
  `;

  document.getElementById('add-pin-btn').addEventListener('click', () => {
    openPinFormModal(null, board, () => renderBoardDetail(container, board, activeFilter));
  });

  container.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => renderBoardDetail(container, board, btn.dataset.filter));
  });

  const pinsContainer = document.getElementById('pins-container');

  if(pins.length === 0){
    pinsContainer.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📌</span>
        <h3>Nenhum pin por aqui ainda</h3>
        <p>Adicione fotos, links ou ideias para este board.</p>
      </div>
    `;
    return;
  }

  const masonry = document.createElement('div');
  masonry.className = 'masonry';
  pinsContainer.appendChild(masonry);

  pins.slice().sort((a,b) => b.date.localeCompare(a.date)).forEach(pin => {
    masonry.appendChild(buildPinCard(pin, board, () => renderBoardDetail(container, board, activeFilter)));
  });
}

function buildPinCard(pin, board, onChange){
  const el = document.createElement('div');
  el.className = 'pin-card';
  el.innerHTML = `
    <div class="pin-image-wrap">
      ${pin.image
        ? `<img src="${pin.image}" alt="${escapeHTML(pin.title)}" />`
        : `<div class="pin-no-image">🤍</div>`}
      <button class="pin-fav-btn ${pin.favorite ? 'is-fav' : ''}" title="Favoritar">${pin.favorite ? '♥' : '♡'}</button>
    </div>
    <div class="pin-body">
      <span class="pin-category">${escapeHTML(pin.category)}</span>
      <h4>${escapeHTML(pin.title)}</h4>
      <p>${escapeHTML(pin.description)}</p>
      <div class="pin-meta">
        <span>${formatDate(pin.date)}</span>
        <div class="pin-actions">
          <button class="btn-icon" data-action="move" title="Mover">↔</button>
          <button class="btn-icon" data-action="edit" title="Editar">✎</button>
          <button class="btn-icon" data-action="delete" title="Excluir">🗑</button>
        </div>
      </div>
    </div>
  `;

  el.querySelector('.pin-fav-btn').addEventListener('click', () => {
    toggleFavorite(pin.id);
    onChange();
  });
  el.querySelector('[data-action="edit"]').addEventListener('click', () => openPinFormModal(pin, board, onChange));
  el.querySelector('[data-action="delete"]').addEventListener('click', () => confirmDeletePin(pin, onChange));
  el.querySelector('[data-action="move"]').addEventListener('click', () => openMovePinModal(pin, onChange));

  return el;
}

function openPinFormModal(pin, board, onSaved){
  const isEdit = !!pin;
  let selectedImage = isEdit ? pin.image : null;

  openModal({
    title: isEdit ? 'Editar Pin' : 'Novo Pin',
    bodyHTML: `
      <form id="pin-form">
        ${imageDropFieldHTML('pin-image', isEdit ? pin.image : null)}
        <label class="field">
          <span>Título</span>
          <input type="text" id="pin-title" required maxlength="60" value="${isEdit ? escapeHTML(pin.title) : ''}" placeholder="Ex: Buquê de peônias" />
        </label>
        <label class="field">
          <span>Descrição</span>
          <textarea id="pin-description" rows="3" placeholder="Detalhes, link, observações...">${isEdit ? escapeHTML(pin.description) : ''}</textarea>
        </label>
        <label class="field">
          <span>Categoria</span>
          <select id="pin-category">
            ${CATEGORIES.map(c => `<option value="${c}" ${isEdit && pin.category === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </label>
        <label class="field">
          <span>Data</span>
          <input type="date" id="pin-date" value="${isEdit ? pin.date : todayISO()}" />
        </label>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="pin-cancel">Cancelar</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Salvar alterações' : 'Adicionar Pin'}</button>
        </div>
      </form>
    `,
    onMount: (overlay) => {
      wireImageDropField(overlay, 'pin-image', (base64) => { selectedImage = base64; });
      overlay.querySelector('#pin-cancel').addEventListener('click', closeModal);
      overlay.querySelector('#pin-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = overlay.querySelector('#pin-title').value.trim();
        const description = overlay.querySelector('#pin-description').value.trim();
        const category = overlay.querySelector('#pin-category').value;
        const date = overlay.querySelector('#pin-date').value || todayISO();
        if(!title) return;

        if(isEdit){
          updatePin(pin.id, { title, description, category, date, image: selectedImage });
          showToast('Pin atualizado.', 'success');
        }else{
          createPin({ boardId: board.id, title, description, category, date, image: selectedImage });
          showToast('Pin adicionado! 📌', 'success');
        }
        closeModal();
        onSaved();
      });
    }
  });
}

function confirmDeletePin(pin, onDeleted){
  openModal({
    title: 'Excluir pin?',
    bodyHTML: `
      <p>Tem certeza que deseja excluir <strong>${escapeHTML(pin.title)}</strong>?</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="cancel-delete">Cancelar</button>
        <button type="button" class="btn btn-danger" id="confirm-delete">Excluir</button>
      </div>
    `,
    onMount: (overlay) => {
      overlay.querySelector('#cancel-delete').addEventListener('click', closeModal);
      overlay.querySelector('#confirm-delete').addEventListener('click', () => {
        deletePin(pin.id);
        showToast('Pin excluído.', 'info');
        closeModal();
        onDeleted();
      });
    }
  });
}

function openMovePinModal(pin, onMoved){
  import('./boards.js').then(({ getBoards }) => {
    const boards = getBoards().filter(b => b.id !== pin.boardId);
    if(boards.length === 0){
      showToast('Não há outros boards para mover este pin.', 'info');
      return;
    }
    openModal({
      title: 'Mover pin para outro board',
      bodyHTML: `
        <form id="move-form">
          <label class="field">
            <span>Board de destino</span>
            <select id="move-target">
              ${boards.map(b => `<option value="${b.id}">${escapeHTML(b.name)}</option>`).join('')}
            </select>
          </label>
          <div class="modal-actions">
            <button type="button" class="btn btn-ghost" id="move-cancel">Cancelar</button>
            <button type="submit" class="btn btn-primary">Mover</button>
          </div>
        </form>
      `,
      onMount: (overlay) => {
        overlay.querySelector('#move-cancel').addEventListener('click', closeModal);
        overlay.querySelector('#move-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const targetId = overlay.querySelector('#move-target').value;
          updatePin(pin.id, { boardId: targetId });
          showToast('Pin movido com sucesso.', 'success');
          closeModal();
          onMoved();
        });
      }
    });
  });
}
