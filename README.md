# The Wedding Journal 🤍
### Um Pinterest privado de casamento — Ana & Isaque

Aplicação web **100% local**, feita apenas com **HTML, CSS e JavaScript puro**
(sem frameworks, sem back-end, sem banco de dados, sem serviços externos).
Todos os dados ficam salvos no `localStorage` do próprio navegador.

---

## Como abrir o projeto

1. Extraia a pasta **`The Wedding Journal`** em qualquer lugar do computador.
2. Abra a pasta no **VS Code**.
3. Instale a extensão **Live Server** (se ainda não tiver).
4. Clique com o botão direito em `index.html` → **"Open with Live Server"**.
5. O navegador abrirá a aplicação automaticamente (ex.: `http://127.0.0.1:5500`).

> Não é necessário rodar `npm install`, configurar servidor, nem ter internet
> para o funcionamento — a única chamada externa é o carregamento das fontes
> Google Fonts (Cormorant Garamond e Jost). Se quiser 100% offline, baixe as
> fontes e troque o `<link>` do `index.html` por arquivos locais em
> `assets/`.

---

## Login

Duas contas estão pré-cadastradas:

| Usuário  | Senha        |
|----------|--------------|
| Ana      | `casamento`  |
| Isaque   | `casamento`  |

O login é **simbólico** — apenas compara usuário/senha salvos no
`localStorage` (`wj_users`). A sessão ativa fica em `wj_session` e pode ser
encerrada a qualquer momento pelo botão **"Sair"** na barra de navegação.

---

## Estrutura do projeto

```
The Wedding Journal/
├── index.html              → estrutura da SPA (login + shell do app)
├── css/
│   └── style.css           → design system completo (cores, tipografia, telas)
├── js/
│   ├── app.js               → inicialização, liga login + rotas + navbar
│   ├── storage.js           → camada única de acesso ao localStorage
│   ├── router.js             → roteador hash-based (#/boards, #/board/:id...)
│   ├── auth.js               → login local, sessão, logout
│   ├── search.js             → busca global entre todos os módulos
│   ├── boards.js             → CRUD de boards + tela de listagem
│   ├── pins.js                → CRUD de pins, upload de imagem, favoritar, mover
│   ├── diary.js               → CRUD do diário do casal
│   ├── prayer.js              → mural de orações (pedidos/respondidos)
│   ├── timeline.js            → linha do tempo do relacionamento
│   └── checklist.js           → checklist de tarefas do casamento
├── components/
│   ├── navbar.js             → barra de navegação + busca
│   ├── modal.js               → modal genérico reutilizável
│   ├── card.js                 → helpers de UI (escape, imagem, highlight)
│   └── toast.js                → notificações rápidas
├── assets/
│   ├── images/                → (vazio — reservado para imagens locais)
│   └── icons/
│       └── favicon.svg
└── README.md
```

---

## Funcionalidades

- **Login local** com duas contas (Ana / Isaque), sessão persistida em
  `localStorage` e botão de logout.
- **Boards estilo Pinterest**: criar, editar, excluir e visualizar boards
  (Vestido, Decoração, Cerimônia, Festa, Lua de Mel, Ideias Gerais e outros
  que vocês quiserem criar).
- **Pins** dentro de cada board: imagem (via `input file` + `FileReader`,
  salva como base64 no `localStorage`), título, descrição, categoria, data e
  favorito. É possível editar, excluir, favoritar e mover pins entre boards.
- **Mural de Orações**: adicionar pedidos, marcar como respondido, excluir e
  ver o histórico de orações já respondidas.
- **Diário do Casal**: entradas com título, texto, data e imagem opcional —
  criar, editar e excluir.
- **Linha do Tempo**: registro dos marcos do relacionamento (primeiro
  encontro, pedido de namoro, noivado, casamento...) com ícone, data e
  descrição.
- **Checklist de Casamento**: tarefas com categoria, barra de progresso,
  marcar como concluída e remover.
- **Busca global**: pesquisa por qualquer termo em boards, pins, diário,
  linha do tempo e checklist, com destaque (`<mark>`) dos trechos
  encontrados.

---

## Sobre o armazenamento dos dados

Tudo é gravado no `localStorage` do navegador, sob chaves com o prefixo
`wj_` (`wj_boards`, `wj_pins`, `wj_diary`, `wj_prayers`, `wj_timeline`,
`wj_checklist`, `wj_users`, `wj_session`). Isso significa que:

- Os dados **ficam salvos no computador/navegador usado**, mesmo depois de
  fechar a aba ou o VS Code.
- Se abrir em outro navegador ou computador, os dados não aparecerão (não há
  sincronização, propositalmente — é 100% local e privado).
- Para "zerar" o app, basta limpar os dados do site pelo DevTools do
  navegador (Application → Local Storage) ou apagar a chave `wj_seeded_v1`.

---

Feito com carinho para Ana & Isaque. 🤍
