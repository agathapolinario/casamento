/* ==========================================================================
   auth.js
   Login local simbólico (Ana / Isaque) com sessão via localStorage.
   Nenhum serviço externo é utilizado — apenas comparação simples de senha
   armazenada no próprio navegador.
   ========================================================================== */

import { KEYS, getItem, setItem, removeItem } from './storage.js';
import { showToast } from '../components/toast.js';

/** Retorna a sessão ativa ({ user, loggedInAt }) ou null. */
export function getSession(){
  return getItem(KEYS.SESSION, null);
}

export function isLoggedIn(){
  return !!getSession();
}

/** Tenta autenticar. Retorna true/false. */
export function login(username, password){
  const users = getItem(KEYS.USERS, {});
  const account = users[username];
  if(!account){
    return { ok: false, reason: 'Usuário não encontrado.' };
  }
  if(account.password !== password){
    return { ok: false, reason: 'Senha incorreta.' };
  }
  setItem(KEYS.SESSION, { user: username, loggedInAt: new Date().toISOString() });
  return { ok: true };
}

export function logout(){
  removeItem(KEYS.SESSION);
}

/**
 * Liga toda a interatividade da tela de login (index.html).
 * Chama `onLoginSuccess()` quando o login for bem-sucedido.
 */
export function initLoginScreen(onLoginSuccess){
  const profileSelect = document.getElementById('profile-select');
  const loginForm = document.getElementById('login-form');
  const loginAsName = document.getElementById('login-as-name');
  const passwordInput = document.getElementById('login-password');
  const hint = document.getElementById('login-hint');
  const backBtn = document.getElementById('login-back');

  let selectedUser = null;

  profileSelect.querySelectorAll('.profile-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedUser = btn.dataset.user;
      loginAsName.textContent = selectedUser;
      profileSelect.classList.add('hidden');
      loginForm.classList.remove('hidden');
      hint.textContent = '';
      passwordInput.value = '';
      passwordInput.focus();
    });
  });

  backBtn.addEventListener('click', () => {
    loginForm.classList.add('hidden');
    profileSelect.classList.remove('hidden');
    selectedUser = null;
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if(!selectedUser) return;
    const result = login(selectedUser, passwordInput.value);
    if(result.ok){
      showToast(`Bem-vindo(a), ${selectedUser}! 🤍`, 'success');
      onLoginSuccess();
    }else{
      hint.textContent = result.reason;
      hint.style.color = 'var(--danger)';
      passwordInput.value = '';
      passwordInput.focus();
    }
  });
}
