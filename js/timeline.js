/* ==========================================================================
   timeline.js
   Linha do tempo do relacionamento.
   ========================================================================== */

import { KEYS, getItem, setItem, generateId, todayISO, formatDate } from './storage.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHTML } from '../components/card.js';

const ICONS = ['💛','💍','💐','⛪','✈️','🥂','🏡','📸'];

export function getAllMoments(){
  return getItem(KEYS.TIMELINE, []);
}

function saveMoments(moments){
  setItem(KEYS.TIMELINE, moments);
}

export function createMoment(data){
  const moments = getAllMoments();
  const moment = {
    id: generateId(),
    title: data.title,
    description: data.description || '',
    date: data.date || todayISO(),
    icon: data.icon || '💛'
  };
  moments.push(moment);
  saveMoments(moments);
  return moment;
}

export function updateMoment(id, updates){
  const moments = getAllMoments();
  const idx = moments.findIndex(m => m.id === id);
  if(idx === -1) return null;
  moments[idx] = { ...moments[idx], ...updates };
  saveMoments(moments);
  return moments[idx];
}

export function deleteMoment(id){
  saveMoments(getAllMoments().filter(m => m.id !== id));
}

/* ==========================================================================
   RENDER — Página da Linha do Tempo (/timeline)
   ========================================================================== */
export function renderTimelinePage(container){
  const moments = getAllMoments().slice().sort((a,b) => a.date.localeCompare(b.date));

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow">A nossa história</span>
        <h2>Linha do Tempo</h2>
        <p class="page-sub">Do primeiro encontro ao "sim" — cada marco da caminhada de Ana &amp; Isaque.</p>
      </div>
      <button class="btn btn-primary" id="add-moment-btn">+ Novo momento</button>
    </div>
    <div id="timeline-wrap"></div>
  `;

  document.getElementById('add-moment-btn').addEventListener('click', () => {
    openMomentFormModal(null, () => renderTimelinePage(container));
  });

  const wrap = document.getElementById('timeline-wrap');

  if(moments.length === 0){
    wrap.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">💫</span>
        <h3>A linha do tempo está esperando o primeiro marco</h3>
        <p>Adicione o primeiro encontro, o pedido de namoro ou o noivado.</p>
      </div>
    `;
    return;
  }

  const timeline = document.createElement('div');
  timeline.className = 'timeline';
  wrap.appendChild(timeline);

  moments.forEach(moment => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <div class="list-card">
        <div class="list-card-head">
          <div>
            <span class="list-card-date">${formatDate(moment.date)}</span>
            <h4>${moment.icon} ${escapeHTML(moment.title)}</h4>
          </div>
          <div class="list-card-actions">
            <button class="btn-icon" data-action="edit" title="Editar">✎</button>
            <button class="btn-icon" data-action="delete" title="Excluir">🗑</button>
          </div>
        </div>
        <p>${escapeHTML(moment.description)}</p>
      </div>
    `;
    item.querySelector('[data-action="edit"]').addEventListener('click', () => openMomentFormModal(moment, () => renderTimelinePage(container)));
    item.querySelector('[data-action="delete"]').addEventListener('click', () => confirmDeleteMoment(moment, () => renderTimelinePage(container)));
    timeline.appendChild(item);
  });
}

function openMomentFormModal(moment, onSaved){
  const isEdit = !!moment;
  openModal({
    title: isEdit ? 'Editar momento' : 'Novo momento da história',
    bodyHTML: `
      <form id="moment-form">
        <label class="field">
          <span>Título</span>
          <input type="text" id="moment-title" required maxlength="60" value="${isEdit ? escapeHTML(moment.title) : ''}" placeholder="Ex: Pedido de namoro" />
        </label>
        <label class="field">
          <span>Data</span>
          <input type="date" id="moment-date" value="${isEdit ? moment.date : todayISO()}" />
        </label>
        <label class="field">
          <span>Ícone</span>
          <select id="moment-icon">
            ${ICONS.map(icon => `<option value="${icon}" ${isEdit && moment.icon === icon ? 'selected' : ''}>${icon}</option>`).join('')}
          </select>
        </label>
        <label class="field">
          <span>Descrição</span>
          <textarea id="moment-description" rows="3" placeholder="Conte como foi esse momento...">${isEdit ? escapeHTML(moment.description) : ''}</textarea>
        </label>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="moment-cancel">Cancelar</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Salvar alterações' : 'Adicionar à linha do tempo'}</button>
        </div>
      </form>
    `,
    onMount: (overlay) => {
      overlay.querySelector('#moment-cancel').addEventListener('click', closeModal);
      overlay.querySelector('#moment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = overlay.querySelector('#moment-title').value.trim();
        const description = overlay.querySelector('#moment-description').value.trim();
        const date = overlay.querySelector('#moment-date').value || todayISO();
        const icon = overlay.querySelector('#moment-icon').value;
        if(!title) return;

        if(isEdit){
          updateMoment(moment.id, { title, description, date, icon });
          showToast('Momento atualizado.', 'success');
        }else{
          createMoment({ title, description, date, icon });
          showToast('Novo marco na história de vocês! 💫', 'success');
        }
        closeModal();
        onSaved();
      });
    }
  });
}

function confirmDeleteMoment(moment, onDeleted){
  openModal({
    title: 'Excluir momento?',
    bodyHTML: `
      <p>Tem certeza que deseja excluir <strong>${escapeHTML(moment.title)}</strong>?</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="cancel-delete">Cancelar</button>
        <button type="button" class="btn btn-danger" id="confirm-delete">Excluir</button>
      </div>
    `,
    onMount: (overlay) => {
      overlay.querySelector('#cancel-delete').addEventListener('click', closeModal);
      overlay.querySelector('#confirm-delete').addEventListener('click', () => {
        deleteMoment(moment.id);
        showToast('Momento excluído.', 'info');
        closeModal();
        onDeleted();
      });
    }
  });
}
