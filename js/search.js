/* ==========================================================================
   search.js
   Busca global entre boards, pins, diário, timeline e checklist.
   ========================================================================== */

import { formatDate } from './storage.js';
import { getBoards } from './boards.js';
import { getAllPins } from './pins.js';
import { getAllDiaryEntries } from './diary.js';
import { getAllMoments } from './timeline.js';
import { getAllTasks } from './checklist.js';
import { highlight } from '../components/card.js';
import { navigate } from './router.js';

function matches(text, query){
  return (text || '').toLowerCase().includes(query.toLowerCase());
}

export function renderSearchPage(container, params){
  const query = (params.get ? params.get('q') : '') || '';

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow">Busca global</span>
        <h2>Resultados para "${query}"</h2>
        <p class="page-sub">Pesquisando em boards, pins, diário, linha do tempo e checklist.</p>
      </div>
    </div>
    <div id="search-results"></div>
  `;

  const resultsEl = document.getElementById('search-results');
  if(!query.trim()){
    resultsEl.innerHTML = `<div class="empty-state"><span class="empty-icon">🔍</span><p>Digite algo na busca para começar.</p></div>`;
    return;
  }

  let totalResults = 0;
  let html = '';

  // Boards
  const boards = getBoards().filter(b => matches(b.name, query) || matches(b.description, query));
  if(boards.length){
    totalResults += boards.length;
    html += `<div class="search-results-group"><h3>Boards (${boards.length})</h3><div class="board-grid">`;
    boards.forEach(b => {
      html += `
        <div class="board-card" data-nav="/board/${b.id}">
          <div class="board-cover"><span class="board-cover-icon">🤍</span></div>
          <div class="board-body">
            <h3>${highlight(b.name, query)}</h3>
            <p>${highlight(b.description || '', query)}</p>
          </div>
        </div>`;
    });
    html += `</div></div>`;
  }

  // Pins
  const pins = getAllPins().filter(p => matches(p.title, query) || matches(p.description, query) || matches(p.category, query));
  if(pins.length){
    totalResults += pins.length;
    html += `<div class="search-results-group"><h3>Pins (${pins.length})</h3><div class="masonry">`;
    pins.forEach(p => {
      html += `
        <div class="pin-card" data-nav="/board/${p.boardId}">
          ${p.image ? `<div class="pin-image-wrap"><img src="${p.image}" /></div>` : ''}
          <div class="pin-body">
            <span class="pin-category">${highlight(p.category, query)}</span>
            <h4>${highlight(p.title, query)}</h4>
            <p>${highlight(p.description, query)}</p>
            <div class="pin-meta"><span>${formatDate(p.date)}</span></div>
          </div>
        </div>`;
    });
    html += `</div></div>`;
  }

  // Diary
  const diary = getAllDiaryEntries().filter(d => matches(d.title, query) || matches(d.text, query));
  if(diary.length){
    totalResults += diary.length;
    html += `<div class="search-results-group"><h3>Diário (${diary.length})</h3><div class="stack">`;
    diary.forEach(d => {
      html += `
        <div class="list-card" data-nav="/diary">
          <span class="list-card-date">${formatDate(d.date)}</span>
          <h4>${highlight(d.title, query)}</h4>
          <p>${highlight(d.text, query)}</p>
        </div>`;
    });
    html += `</div></div>`;
  }

  // Timeline
  const moments = getAllMoments().filter(m => matches(m.title, query) || matches(m.description, query));
  if(moments.length){
    totalResults += moments.length;
    html += `<div class="search-results-group"><h3>Linha do Tempo (${moments.length})</h3><div class="stack">`;
    moments.forEach(m => {
      html += `
        <div class="list-card" data-nav="/timeline">
          <span class="list-card-date">${formatDate(m.date)}</span>
          <h4>${m.icon} ${highlight(m.title, query)}</h4>
          <p>${highlight(m.description, query)}</p>
        </div>`;
    });
    html += `</div></div>`;
  }

  // Checklist
  const tasks = getAllTasks().filter(t => matches(t.task, query) || matches(t.category, query));
  if(tasks.length){
    totalResults += tasks.length;
    html += `<div class="search-results-group"><h3>Checklist (${tasks.length})</h3><div class="stack">`;
    tasks.forEach(t => {
      html += `
        <div class="checklist-item ${t.done ? 'done' : ''}" data-nav="/checklist">
          <span class="checklist-check">${t.done ? '✓' : ''}</span>
          <span class="checklist-text">${highlight(t.task, query)}</span>
          <span class="checklist-cat">${highlight(t.category, query)}</span>
        </div>`;
    });
    html += `</div></div>`;
  }

  if(totalResults === 0){
    resultsEl.innerHTML = `<div class="empty-state"><span class="empty-icon">🥀</span><h3>Nada encontrado</h3><p>Tente buscar por outro termo.</p></div>`;
    return;
  }

  resultsEl.innerHTML = html;
  resultsEl.querySelectorAll('[data-nav]').forEach(el => {
    el.style.cursor = 'pointer';
    el.addEventListener('click', () => navigate(el.dataset.nav));
  });
}
