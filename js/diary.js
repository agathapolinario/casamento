/* ==========================================================================
   diary.js
   Diário do casal: entradas com título, texto, data e imagem opcional.
   ========================================================================== */

import { KEYS, getItem, setItem, generateId, todayISO, formatDate } from './storage.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHTML, imageDropFieldHTML, wireImageDropField } from '../components/card.js';
import { getSession } from './auth.js';

export function getAllDiaryEntries(){
  return getItem(KEYS.DIARY, []);
}

function saveDiaryEntries(entries){
  setItem(KEYS.DIARY, entries);
}

export function createDiaryEntry(data){
  const entries = getAllDiaryEntries();
  const entry = {
    id: generateId(),
    title: data.title,
    text: data.text,
    date: data.date || todayISO(),
    image: data.image || null,
    author: getSession()?.user || ''
  };
  entries.push(entry);
  saveDiaryEntries(entries);
  return entry;
}

export function updateDiaryEntry(id, updates){
  const entries = getAllDiaryEntries();
  const idx = entries.findIndex(e => e.id === id);
  if(idx === -1) return null;
  entries[idx] = { ...entries[idx], ...updates };
  saveDiaryEntries(entries);
  return entries[idx];
}

export function deleteDiaryEntry(id){
  saveDiaryEntries(getAllDiaryEntries().filter(e => e.id !== id));
}

/* ==========================================================================
   RENDER — Página do Diário (/diary)
   ========================================================================== */
export function renderDiaryPage(container){
  const entries = getAllDiaryEntries().slice().sort((a,b) => b.date.localeCompare(a.date));

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow">Momentos a dois</span>
        <h2>Diário do Casal</h2>
        <p class="page-sub">Registrem pensamentos, memórias e sentimentos ao longo da jornada até o altar.</p>
      </div>
      <button class="btn btn-primary" id="add-diary-btn">+ Nova entrada</button>
    </div>
    <div class="stack" id="diary-list"></div>
  `;

  document.getElementById('add-diary-btn').addEventListener('click', () => {
    openDiaryFormModal(null, () => renderDiaryPage(container));
  });

  const list = document.getElementById('diary-list');

  if(entries.length === 0){
    list.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📓</span>
        <h3>O diário está em branco</h3>
        <p>Escrevam a primeira página da vida a dois.</p>
      </div>
    `;
    return;
  }

  entries.forEach(entry => {
    const card = document.createElement('div');
    card.className = 'list-card';
    card.innerHTML = `
      <div class="list-card-head">
        <div>
          <span class="list-card-date">${formatDate(entry.date)} ${entry.author ? '· ' + escapeHTML(entry.author) : ''}</span>
          <h4>${escapeHTML(entry.title)}</h4>
        </div>
        <div class="list-card-actions">
          <button class="btn-icon" data-action="edit" title="Editar">✎</button>
          <button class="btn-icon" data-action="delete" title="Excluir">🗑</button>
        </div>
      </div>
      ${entry.image ? `<img class="diary-img" src="${entry.image}" alt="${escapeHTML(entry.title)}" />` : ''}
      <p>${escapeHTML(entry.text)}</p>
    `;
    card.querySelector('[data-action="edit"]').addEventListener('click', () => openDiaryFormModal(entry, () => renderDiaryPage(container)));
    card.querySelector('[data-action="delete"]').addEventListener('click', () => confirmDeleteDiary(entry, () => renderDiaryPage(container)));
    list.appendChild(card);
  });
}

function openDiaryFormModal(entry, onSaved){
  const isEdit = !!entry;
  let selectedImage = isEdit ? entry.image : null;

  openModal({
    title: isEdit ? 'Editar entrada' : 'Nova entrada do diário',
    bodyHTML: `
      <form id="diary-form">
        <label class="field">
          <span>Título</span>
          <input type="text" id="diary-title" required maxlength="70" value="${isEdit ? escapeHTML(entry.title) : ''}" placeholder="Ex: Um domingo especial" />
        </label>
        <label class="field">
          <span>Data</span>
          <input type="date" id="diary-date" value="${isEdit ? entry.date : todayISO()}" />
        </label>
        <label class="field">
          <span>Texto</span>
          <textarea id="diary-text" rows="5" required placeholder="Escreva o que aconteceu, o que sentiram...">${isEdit ? escapeHTML(entry.text) : ''}</textarea>
        </label>
        ${imageDropFieldHTML('diary-image', isEdit ? entry.image : null)}
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="diary-cancel">Cancelar</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Salvar alterações' : 'Adicionar entrada'}</button>
        </div>
      </form>
    `,
    onMount: (overlay) => {
      wireImageDropField(overlay, 'diary-image', (base64) => { selectedImage = base64; });
      overlay.querySelector('#diary-cancel').addEventListener('click', closeModal);
      overlay.querySelector('#diary-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = overlay.querySelector('#diary-title').value.trim();
        const text = overlay.querySelector('#diary-text').value.trim();
        const date = overlay.querySelector('#diary-date').value || todayISO();
        if(!title || !text) return;

        if(isEdit){
          updateDiaryEntry(entry.id, { title, text, date, image: selectedImage });
          showToast('Entrada atualizada.', 'success');
        }else{
          createDiaryEntry({ title, text, date, image: selectedImage });
          showToast('Nova página escrita no diário. 📓', 'success');
        }
        closeModal();
        onSaved();
      });
    }
  });
}

function confirmDeleteDiary(entry, onDeleted){
  openModal({
    title: 'Excluir entrada?',
    bodyHTML: `
      <p>Tem certeza que deseja excluir <strong>${escapeHTML(entry.title)}</strong>? Esta ação não pode ser desfeita.</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="cancel-delete">Cancelar</button>
        <button type="button" class="btn btn-danger" id="confirm-delete">Excluir</button>
      </div>
    `,
    onMount: (overlay) => {
      overlay.querySelector('#cancel-delete').addEventListener('click', closeModal);
      overlay.querySelector('#confirm-delete').addEventListener('click', () => {
        deleteDiaryEntry(entry.id);
        showToast('Entrada excluída.', 'info');
        closeModal();
        onDeleted();
      });
    }
  });
}
