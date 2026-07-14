/* ==========================================================================
   app.js
   Ponto de entrada da aplicação. Liga login, roteador e navbar.
   ========================================================================== */

import { seedInitialData } from './storage.js';
import { isLoggedIn, initLoginScreen } from './auth.js';
import { registerRoute, setNotFoundHandler, onAfterNavigate, initRouter } from './router.js';
import { renderNavbar, setActiveNav } from '../components/navbar.js';

import { renderBoardsPage } from './boards.js';
import { renderBoardDetailPage } from './pins.js';
import { renderPrayerPage } from './prayer.js';
import { renderDiaryPage } from './diary.js';
import { renderTimelinePage } from './timeline.js';
import { renderChecklistPage } from './checklist.js';
import { renderSearchPage } from './search.js';

// 1. Garante os dados iniciais (usuários e boards padrão) na primeira execução
seedInitialData();

const loginScreen = document.getElementById('login-screen');
const appShell = document.getElementById('app-shell');

function boot(){
  if(isLoggedIn()){
    showApp();
  }else{
    showLogin();
  }
}

function showLogin(){
  loginScreen.classList.remove('hidden');
  appShell.classList.add('hidden');
  initLoginScreen(showApp);
}

function showApp(){
  loginScreen.classList.add('hidden');
  appShell.classList.remove('hidden');

  renderNavbar();
  setupRoutes();
}

let routesRegistered = false;
function setupRoutes(){
  if(!routesRegistered){
    registerRoute('/boards', renderBoardsPage);
    registerRoute('/board/:id', renderBoardDetailPage);
    registerRoute('/prayer', renderPrayerPage);
    registerRoute('/diary', renderDiaryPage);
    registerRoute('/timeline', renderTimelinePage);
    registerRoute('/checklist', renderChecklistPage);
    registerRoute('/search', renderSearchPage);

    setNotFoundHandler(() => `
      <div class="empty-state">
        <span class="empty-icon">🤍</span>
        <h3>Página não encontrada</h3>
        <p>Volte para os boards para continuar navegando.</p>
      </div>
    `);

    onAfterNavigate((path) => {
      let base = '/' + path.split('/')[1];
      if(base === '/board') base = '/boards'; // detalhe de board também ativa o menu "Boards"
      setActiveNav(base);
    });

    routesRegistered = true;
    initRouter(document.getElementById('app-content'));
  }else{
    // Já registrado — apenas força a re-renderização da rota atual
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}

boot();
