/* ==========================================================================
   prayer.js
   Mural de orações do casal — pedidos, respondidos e histórico.
   ========================================================================== */

import { KEYS, getItem, setItem, generateId, todayISO, formatDate } from './storage.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHTML } from '../components/card.js';
import { getSession } from './auth.js';

export function getAllPrayers(){
  return getItem(KEYS.PRAYERS, []);
}

function savePrayers(prayers){
  setItem(KEYS.PRAYERS, prayers);
}

export function createPrayer(text){
  const prayers = getAllPrayers();
  const prayer = {
    id: generateId(),
    text,
    date: todayISO(),
    answered: false,
    answeredDate: null,
    createdBy: getSession()?.user || ''
  };
  prayers.push(prayer);
  savePrayers(prayers);
  return prayer;
}

export function togglePrayerAnswered(id){
  const prayers = getAllPrayers();
  const idx = prayers.findIndex(p => p.id === id);
  if(idx === -1) return;
  const isAnswered = !prayers[idx].answered;
  prayers[idx].answered = isAnswered;
  prayers[idx].answeredDate = isAnswered ? todayISO() : null;
  savePrayers(prayers);
}

export function deletePrayer(id){
  savePrayers(getAllPrayers().filter(p => p.id !== id));
}

/* ==========================================================================
   RENDER — Página do Mural de Orações (/prayer)
   ========================================================================== */
export function renderPrayerPage(container){
  const prayers = getAllPrayers().slice().sort((a,b) => b.date.localeCompare(a.date));
  const pending = prayers.filter(p => !p.answered);
  const answered = prayers.filter(p => p.answered);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow">Fé a dois</span>
        <h2>Mural de Orações</h2>
        <p class="page-sub">Um espaço para entregar juntos os pedidos do coração e celebrar as respostas.</p>
      </div>
    </div>

    <form class="inline-form" id="prayer-form">
      <label class="field">
        <span>Novo pedido de oração</span>
        <input type="text" id="prayer-text" required maxlength="200" placeholder="Escreva o pedido..." />
      </label>
      <button type="submit" class="btn btn-primary">+ Adicionar</button>
    </form>

    <h3 style="font-size:18px;margin-bottom:14px;">Pedidos em aberto (${pending.length})</h3>
    <div class="stack" id="pending-list" style="margin-bottom:34px;"></div>

    <h3 style="font-size:18px;margin-bottom:14px;">Histórico de respondidos (${answered.length})</h3>
    <div class="stack" id="answered-list"></div>
  `;

  document.getElementById('prayer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('prayer-text');
    const text = input.value.trim();
    if(!text) return;
    createPrayer(text);
    showToast('Pedido adicionado ao mural. 🙏', 'success');
    renderPrayerPage(container);
  });

  const pendingList = document.getElementById('pending-list');
  const answeredList = document.getElementById('answered-list');

  if(pending.length === 0){
    pendingList.innerHTML = `<div class="empty-state"><span class="empty-icon">🕊️</span><p>Nenhum pedido em aberto no momento.</p></div>`;
  }else{
    pending.forEach(p => pendingList.appendChild(buildPrayerCard(p, container)));
  }

  if(answered.length === 0){
    answeredList.innerHTML = `<div class="empty-state"><span class="empty-icon">✨</span><p>Ainda não há orações respondidas registradas.</p></div>`;
  }else{
    answered.forEach(p => answeredList.appendChild(buildPrayerCard(p, container)));
  }
}

function buildPrayerCard(prayer, container){
  const card = document.createElement('div');
  card.className = `list-card prayer-card ${prayer.answered ? 'answered' : ''}`;
  card.innerHTML = `
    <div class="list-card-head">
      <div>
        <span class="list-card-date">${formatDate(prayer.date)} ${prayer.createdBy ? '· ' + escapeHTML(prayer.createdBy) : ''}</span>
        <p style="margin: 6px 0 8px;color:var(--ink);">${escapeHTML(prayer.text)}</p>
        <span class="badge ${prayer.answered ? 'badge-answered' : 'badge-waiting'}">
          ${prayer.answered ? '✓ Respondida em ' + formatDate(prayer.answeredDate) : 'Aguardando'}
        </span>
      </div>
      <div class="list-card-actions">
        <button class="btn-icon" data-action="toggle" title="${prayer.answered ? 'Marcar como pendente' : 'Marcar como respondida'}">${prayer.answered ? '↺' : '✓'}</button>
        <button class="btn-icon" data-action="delete" title="Excluir">🗑</button>
      </div>
    </div>
  `;
  card.querySelector('[data-action="toggle"]').addEventListener('click', () => {
    togglePrayerAnswered(prayer.id);
    showToast(prayer.answered ? 'Marcado como pendente.' : 'Que alegria — oração respondida! 🕊️', 'success');
    renderPrayerPage(container);
  });
  card.querySelector('[data-action="delete"]').addEventListener('click', () => {
    openModal({
      title: 'Excluir pedido?',
      bodyHTML: `
        <p>Tem certeza que deseja excluir este pedido de oração?</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="cancel-delete">Cancelar</button>
          <button type="button" class="btn btn-danger" id="confirm-delete">Excluir</button>
        </div>
      `,
      onMount: (overlay) => {
        overlay.querySelector('#cancel-delete').addEventListener('click', closeModal);
        overlay.querySelector('#confirm-delete').addEventListener('click', () => {
          deletePrayer(prayer.id);
          showToast('Pedido excluído.', 'info');
          closeModal();
          renderPrayerPage(container);
        });
      }
    });
  });
  return card;
}
