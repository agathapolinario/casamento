/* ==========================================================================
   checklist.js
   Checklist de tarefas do casamento.
   ========================================================================== */

import { KEYS, getItem, setItem, generateId } from './storage.js';
import { showToast } from '../components/toast.js';
import { escapeHTML } from '../components/card.js';

const CATEGORIES = ['Planejamento', 'Fornecedores', 'Documentação', 'Convidados', 'Vestuário', 'Outros'];

export function getAllTasks(){
  return getItem(KEYS.CHECKLIST, []);
}

function saveTasks(tasks){
  setItem(KEYS.CHECKLIST, tasks);
}

export function createTask(task, category){
  const tasks = getAllTasks();
  const item = { id: generateId(), task, done: false, category: category || 'Outros' };
  tasks.push(item);
  saveTasks(tasks);
  return item;
}

export function toggleTask(id){
  const tasks = getAllTasks();
  const idx = tasks.findIndex(t => t.id === id);
  if(idx === -1) return;
  tasks[idx].done = !tasks[idx].done;
  saveTasks(tasks);
}

export function deleteTask(id){
  saveTasks(getAllTasks().filter(t => t.id !== id));
}

/* ==========================================================================
   RENDER — Página da Checklist (/checklist)
   ========================================================================== */
export function renderChecklistPage(container){
  const tasks = getAllTasks();
  const done = tasks.filter(t => t.done).length;
  const total = tasks.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <span class="page-eyebrow">Tudo nos conformes</span>
        <h2>Checklist do Casamento</h2>
        <p class="page-sub">Acompanhem juntos cada tarefa até o grande dia.</p>
      </div>
    </div>

    <div class="checklist-progress-wrap"><div class="checklist-progress-bar" style="width:${percent}%"></div></div>
    <p class="checklist-progress-label">${done} de ${total} tarefas concluídas (${percent}%)</p>

    <form class="inline-form" id="task-form">
      <label class="field">
        <span>Nova tarefa</span>
        <input type="text" id="task-text" required maxlength="120" placeholder="Ex: Enviar convites" />
      </label>
      <label class="field" style="flex:0 0 200px;">
        <span>Categoria</span>
        <select id="task-category">
          ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </label>
      <button type="submit" class="btn btn-primary">+ Adicionar</button>
    </form>

    <div class="stack" id="task-list"></div>
  `;

  document.getElementById('task-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('task-text');
    const category = document.getElementById('task-category').value;
    const text = input.value.trim();
    if(!text) return;
    createTask(text, category);
    showToast('Tarefa adicionada à checklist.', 'success');
    renderChecklistPage(container);
  });

  const list = document.getElementById('task-list');

  if(tasks.length === 0){
    list.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">✅</span>
        <h3>Nenhuma tarefa ainda</h3>
        <p>Comecem adicionando os primeiros passos do planejamento.</p>
      </div>
    `;
    return;
  }

  tasks.slice().sort((a,b) => Number(a.done) - Number(b.done)).forEach(task => {
    const row = document.createElement('div');
    row.className = `checklist-item ${task.done ? 'done' : ''}`;
    row.innerHTML = `
      <button class="checklist-check" data-action="toggle" title="Concluir">${task.done ? '✓' : ''}</button>
      <span class="checklist-text">${escapeHTML(task.task)}</span>
      <span class="checklist-cat">${escapeHTML(task.category)}</span>
      <button class="btn-icon" data-action="delete" title="Remover">🗑</button>
    `;
    row.querySelector('[data-action="toggle"]').addEventListener('click', () => {
      toggleTask(task.id);
      renderChecklistPage(container);
    });
    row.querySelector('[data-action="delete"]').addEventListener('click', () => {
      deleteTask(task.id);
      showToast('Tarefa removida.', 'info');
      renderChecklistPage(container);
    });
    list.appendChild(row);
  });
}
