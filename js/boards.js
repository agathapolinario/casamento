/* ==========================================================================
   boards.js
   CRUD de boards (estilo Pinterest) + tela de listagem de boards.
   ========================================================================== */

import { KEYS, getItem, setItem, generateId, todayISO } from './storage.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHTML } from '../components/card.js';
import { navigate } from './router.js';
import { getPinsByBoard, deletePinsByBoard } from './pins.js';

export function getBoards(){
  return getItem(KEYS.BOARDS, []);
}

export function getBoardById(id){
  return getBoards().find(b => b.id === id) || null;
}

export function saveBoards(boards){
  setItem(KEYS.BOARDS, boards);
}

export function createBoard({ name, description }){
  const boards = getBoards();
  const board = { id: generateId(), name, description, cover: null, createdAt: todayISO() };
  boards.push(board);
  saveBoards(boards);
  return board;
}

export function updateBoard(id, updates){
  const boards = getBoards();
  const idx = boards.findIndex(b => b.id === id);
  if(idx === -1) return null;
  boards[idx] = { ...boards[idx], ...updates };
  saveBoards(boards);
  return boards[idx];
}

export function deleteBoard(id){
  const boards = getBoards().filter(b => b.id !== id);
  saveBoards(boards);
  deletePinsByBoard(id);
}

/* ==========================================================================
   RENDER — Página de listagem de boards (/boards)
   ========================================================================== */
export function renderBoardsPage(container){
  const boards = getBoards();

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow">O nosso Pinterest</span>
        <h2>Boards de Casamento</h2>
        <p class="page-sub">Organize inspirações, fotos e ideias por tema. Um cantinho para cada sonho do grande dia.</p>
      </div>
    </div>
    <div class="board-grid" id="board-grid"></div>
  `;

  const grid = document.getElementById('board-grid');

  boards.forEach(board => {
    const pinCount = getPinsByBoard(board.id).length;
    const cover = board.cover || getPinsByBoard(board.id).find(p => p.image)?.image || null;

    const card = document.createElement('div');
    card.className = 'board-card';
    card.innerHTML = `
      <div class="board-cover">
        ${cover ? `<img src="${cover}" alt="${escapeHTML(board.name)}" />` : `<span class="board-cover-icon">🤍</span>`}
        <span class="board-count">${pinCount} ${pinCount === 1 ? 'pin' : 'pins'}</span>
      </div>
      <div class="board-body">
        <h3>${escapeHTML(board.name)}</h3>
        <p>${escapeHTML(board.description || 'Sem descrição.')}</p>
        <div class="board-actions">
          <button class="btn btn-ghost btn-small" data-action="edit">✎ Editar</button>
          <button class="btn btn-ghost btn-small" data-action="delete">🗑 Excluir</button>
        </div>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if(e.target.closest('[data-action]')) return;
      navigate(`/board/${board.id}`);
    });
    card.querySelector('[data-action="edit"]').addEventListener('click', (e) => {
      e.stopPropagation();
      openBoardFormModal(board, () => renderBoardsPage(container));
    });
    card.querySelector('[data-action="delete"]').addEventListener('click', (e) => {
      e.stopPropagation();
      confirmDeleteBoard(board, () => renderBoardsPage(container));
    });

    grid.appendChild(card);
  });

  // Card de adicionar novo board
  const addCard = document.createElement('button');
  addCard.className = 'add-board-card';
  addCard.innerHTML = `<span class="plus">+</span><span>Criar novo board</span>`;
  addCard.addEventListener('click', () => openBoardFormModal(null, () => renderBoardsPage(container)));
  grid.appendChild(addCard);

  if(boards.length === 0){
    grid.insertAdjacentHTML('afterbegin', `
      <div class="empty-state" style="grid-column: 1/-1;">
        <span class="empty-icon">🤍</span>
        <h3>Nenhum board ainda</h3>
        <p>Crie o primeiro board para começar a colecionar inspirações.</p>
      </div>
    `);
  }
}

function openBoardFormModal(board, onSaved){
  const isEdit = !!board;
  openModal({
    title: isEdit ? 'Editar Board' : 'Novo Board',
    bodyHTML: `
      <form id="board-form">
        <label class="field">
          <span>Nome do board</span>
          <input type="text" id="board-name" required maxlength="40" value="${isEdit ? escapeHTML(board.name) : ''}" placeholder="Ex: Vestido, Decoração..." />
        </label>
        <label class="field">
          <span>Descrição</span>
          <textarea id="board-description" rows="3" placeholder="Uma frase sobre este board...">${isEdit ? escapeHTML(board.description || '') : ''}</textarea>
        </label>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="board-cancel">Cancelar</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Salvar alterações' : 'Criar board'}</button>
        </div>
      </form>
    `,
    onMount: (overlay) => {
      overlay.querySelector('#board-cancel').addEventListener('click', closeModal);
      overlay.querySelector('#board-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = overlay.querySelector('#board-name').value.trim();
        const description = overlay.querySelector('#board-description').value.trim();
        if(!name) return;

        if(isEdit){
          updateBoard(board.id, { name, description });
          showToast('Board atualizado.', 'success');
        }else{
          createBoard({ name, description });
          showToast('Board criado com sucesso! 🤍', 'success');
        }
        closeModal();
        onSaved();
      });
    }
  });
}

function confirmDeleteBoard(board, onDeleted){
  openModal({
    title: 'Excluir board?',
    bodyHTML: `
      <p>Tem certeza que deseja excluir <strong>${escapeHTML(board.name)}</strong>? Todos os pins dentro dele também serão removidos. Esta ação não pode ser desfeita.</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="cancel-delete">Cancelar</button>
        <button type="button" class="btn btn-danger" id="confirm-delete">Excluir</button>
      </div>
    `,
    onMount: (overlay) => {
      overlay.querySelector('#cancel-delete').addEventListener('click', closeModal);
      overlay.querySelector('#confirm-delete').addEventListener('click', () => {
        deleteBoard(board.id);
        showToast('Board excluído.', 'info');
        closeModal();
        onDeleted();
      });
    }
  });
}
