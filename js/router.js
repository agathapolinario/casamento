/* ==========================================================================
   router.js
   Roteador simples baseado em hash (#/rota). Sem dependências externas.
   ========================================================================== */

const routes = {};
let contentEl = null;
let notFoundHandler = () => '<p>Página não encontrada.</p>';
let afterNavigateCallback = null;

/** Registra uma rota. `handler(container, params)` deve renderizar o conteúdo. */
export function registerRoute(path, handler){
  routes[path] = handler;
}

export function setNotFoundHandler(handler){
  notFoundHandler = handler;
}

/** Define o callback disparado toda vez que a navegação termina (ex.: atualizar navbar ativa). */
export function onAfterNavigate(cb){
  afterNavigateCallback = cb;
}

export function navigate(path){
  window.location.hash = path;
}

function parseHash(){
  const raw = window.location.hash.replace(/^#/, '') || '/boards';
  const [path, queryString] = raw.split('?');
  const params = new URLSearchParams(queryString || '');
  return { path: path || '/boards', params };
}

function render(){
  if(!contentEl) return;
  const { path, params } = parseHash();

  // Suporte a rotas com parâmetro dinâmico simples: /board/:id
  let handler = routes[path];
  let matchedParams = params;

  if(!handler){
    for(const key of Object.keys(routes)){
      if(key.includes(':')){
        const keyParts = key.split('/');
        const pathParts = path.split('/');
        if(keyParts.length === pathParts.length){
          const dynamicParams = {};
          const isMatch = keyParts.every((part, i) => {
            if(part.startsWith(':')){
              dynamicParams[part.slice(1)] = decodeURIComponent(pathParts[i]);
              return true;
            }
            return part === pathParts[i];
          });
          if(isMatch){
            handler = routes[key];
            matchedParams = { ...dynamicParams, get: (k) => params.get(k) || dynamicParams[k] };
            break;
          }
        }
      }
    }
  }

  contentEl.innerHTML = '';
  if(handler){
    handler(contentEl, matchedParams);
  }else{
    contentEl.innerHTML = notFoundHandler();
  }

  if(typeof afterNavigateCallback === 'function'){
    afterNavigateCallback(path);
  }

  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/** Inicializa o roteador, ligando-o ao elemento onde as páginas serão renderizadas. */
export function initRouter(containerEl){
  contentEl = containerEl;
  window.addEventListener('hashchange', render);
  render();
}
