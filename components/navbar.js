/* ==========================================================================
   components/navbar.js
   Barra de navegação superior, com busca global e sessão do usuário.
   ========================================================================== */

import { getSession, logout } from '../js/auth.js';
import { navigate } from '../js/router.js';

const NAV_ITEMS = [
  { path: '/boards',    label: 'Boards',   base: '/boards' },
  { path: '/prayer',    label: 'Orações',  base: '/prayer' },
  { path: '/diary',     label: 'Diário',   base: '/diary' },
  { path: '/timeline',  label: 'Linha do Tempo', base: '/timeline' },
  { path: '/checklist', label: 'Checklist', base: '/checklist' },
];

export function renderNavbar(){
  const root = document.getElementById('navbar-root');
  const session = getSession();

  root.innerHTML = `
    <nav class="navbar">
      <div class="nav-left">
        <div class="nav-monogram">A&amp;I</div>
        <h1 class="nav-title">The Wedding Journal</h1>
        <div class="nav-links" id="nav-links">
          ${NAV_ITEMS.map(item => `<button class="nav-link" data-base="${item.base}" data-path="${item.path}">${item.label}</button>`).join('')}
        </div>
      </div>
      <div class="nav-right">
        <div class="nav-search">
          <span>🔍</span>
          <input type="text" id="global-search-input" placeholder="Buscar em tudo..." />
        </div>
        <div class="nav-user">
          <span>Olá, <strong>${session ? session.user : ''}</strong></span>
        </div>
        <button class="btn btn-ghost btn-small" id="logout-btn">Sair</button>
      </div>
    </nav>
  `;

  root.querySelectorAll('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.path));
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    logout();
    window.location.reload();
  });

  const searchInput = document.getElementById('global-search-input');
  searchInput.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' && searchInput.value.trim()){
      navigate(`/search?q=${encodeURIComponent(searchInput.value.trim())}`);
    }
  });
}

/** Marca o link correspondente à rota atual como ativo. */
export function setActiveNav(currentPath){
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    const base = link.dataset.base;
    const isActive = currentPath === base || currentPath.startsWith(base + '/');
    link.classList.toggle('active', isActive);
  });
}
