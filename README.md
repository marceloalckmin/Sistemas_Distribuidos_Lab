# 🎵 TimelineLP

Projeto final da disciplina **C216 - Sistemas Distribuídos** (Inatel, 2026.2).

> 🎥 **Apresentação do projeto:** [https://youtu.be/vmVHlYosL6c](https://youtu.be/vmVHlYosL6c)

TimelineLP é um criador de playlists de álbuns em que **a playlist é a linha do tempo**: cada playlist exibe seus álbuns ao longo de um eixo cronológico, posicionados pelo ano de lançamento.

## Sumário

- [Objetivo e tema](#objetivo-e-tema)
- [Início rápido](#início-rápido)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Endpoints](#principais-endpoints)
- [Pré-requisitos](#pré-requisitos)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Como executar](#como-executar)
- [Migrações](#migrações)
- [Testes](#testes)
- [CI](#ci)
- [Solução de problemas](#solução-de-problemas)

## Objetivo e tema

O problema que o projeto resolve é **visualizar a evolução de uma coleção musical no tempo**, algo que listas comuns de playlist não mostram. Não há autenticação: qualquer pessoa pode criar playlists, adicionar ou remover álbuns e cadastrar novos títulos no acervo.

## Início rápido

Com Docker, Docker Compose e Make instalados:

```bash
make up-build
```

Depois de alguns segundos:

| Serviço | URL |
|---|---|
| Aplicação (frontend) | http://localhost:5173 |
| API (documentação OpenAPI) | http://localhost:8000/docs |

As migrações do banco são aplicadas automaticamente quando a API inicia, e 5 álbuns de exemplo já aparecem no acervo. Para parar: `make down` (mantém os dados) ou `make clean` (apaga o banco).

## Funcionalidades

- **Barra lateral de playlists**: lista todas as playlists, com botão "+ Nova playlist" (nome obrigatório, descrição opcional) e ações de renomear e excluir.
- **Linha do tempo**: os álbuns da playlist selecionada aparecem como cards sobre um eixo por década; clicar em um card abre o editor do álbum (editar e excluir).
- **Gaveta de álbuns** ("Adicionar / remover álbuns"): mostra o acervo completo com busca por título ou artista, botão `Adicionar` para álbuns fora da playlist e `Remover` para os que já fazem parte. O botão "+ Novo álbum" cadastra um álbum direto da gaveta.
- **Lista e reordenação**: painel colapsável com a ordem de inserção, setas ↑↓ para reordenar e remoção individual.
- **Estados de interface**: carregamento, erro e sucesso nas chamadas à API.

CRUD completo pela interface para **álbuns** (criar, listar, editar, excluir) e para **playlists** (criar, listar, renomear, excluir), além do relacionamento entre eles.

### Regras de negócio (validadas pela API)

| Regra | Resposta |
|---|---|
| Álbum duplicado na mesma playlist | `409 Conflict` |
| `release_year` fora de 1900–2100 | `422 Unprocessable Entity` |
| `title`, `artist` e `genre` obrigatórios no cadastro de álbum | `422 Unprocessable Entity` |
| Playlist ou álbum inexistente (consultas, edição e exclusão) | `404 Not Found` |
| Reordenação que não contém exatamente os álbuns da playlist | `404 Not Found` |
| Nomes de playlist repetidos | permitido (não são únicos) |

## Tecnologias

| Camada | Tecnologias |
|---|---|
| API | Python 3.12, FastAPI, SQLAlchemy, Alembic, Pydantic |
| Banco | PostgreSQL 16 |
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Testes | Pytest (API), Vitest + Testing Library (frontend), Playwright (E2E) |
| Qualidade | Ruff (backend), Biome (frontend) |
| Infra | Docker Compose (db, api, frontend), Makefile, GitHub Actions |

## Arquitetura

```
 ┌──────────────┐   1. carrega a SPA    ┌──────────────┐
 │  Navegador   │ ◄──────────────────── │   frontend   │
 │ (React)      │                       │ Vite  :5173  │
 └──────┬───────┘                       └──────────────┘
        │ 2. HTTP/JSON (VITE_API_URL, CORS)
        ▼
 ┌──────────────┐   SQLAlchemy / psycopg  ┌──────────────┐
 │     api      │ ──────────────────────► │      db      │
 │ FastAPI :8000│                         │ PostgreSQL   │
 └──────────────┘                         └──────────────┘
```

- O container `frontend` só serve a aplicação (Vite). As requisições à API são feitas **pelo navegador** para `VITE_API_URL`, por isso a API habilita CORS para as origens do frontend (`CORS_ORIGINS`).
- A API aplica as migrações do Alembic (`alembic upgrade head`) ao iniciar e só sobe depois que o banco está saudável (`depends_on` + healthcheck).
- O frontend é montado por bind (hot-reload); o backend exige `make up-build` após alterações no código.

### Camadas do backend

```
backend/src/app/
├── api/routes/     # endpoints REST (albums, playlists); convertem erros de domínio em HTTP
├── services/       # regras de negócio (duplicidade, posição, reordenação)
├── repositories/   # acesso ao banco com SQLAlchemy
├── schemas/        # validação e serialização (Pydantic)
├── models/         # tabelas: albums, playlists, playlist_items
├── database/       # engine, sessão e Base
└── core/config.py  # configuração por variáveis de ambiente
```

### Modelo de dados

`playlist_items` liga playlists e álbuns (N:N) e guarda a ordem em `position`. Tem `UNIQUE(playlist_id, album_id)` (origem do `409`) e `UNIQUE(playlist_id, position)`. Ao excluir um álbum, os itens relacionados são removidos em cascata (`ON DELETE CASCADE`). A migração inicial também carrega 5 álbuns de exemplo.

## Estrutura do projeto

```
.
├── backend/            # API FastAPI, Alembic, testes Pytest, Dockerfile
│   ├── src/app/        # código da aplicação (camadas acima)
│   ├── alembic/        # migrações versionadas
│   └── tests/
├── frontend/           # React + Vite, Dockerfile
│   ├── src/
│   │   ├── components/ # Timeline, TrackList, modais, gaveta de álbuns, sidebar
│   │   ├── services/   # api.js (fetch e erros), albums.js, playlists.js, validation.js
│   │   └── utils/      # timeline.js (posição por ano/década)
│   └── tests/          # unit (Vitest) e e2e (Playwright)
├── compose.yaml        # db, api e frontend
├── Makefile            # execução, testes e manutenção (veja `make help`)
├── .env.example        # modelo das variáveis de ambiente
└── .github/workflows/  # CI do backend e do frontend
```

## Principais endpoints

Documentação interativa em `http://localhost:8000/docs`.

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/albums/` | Lista o acervo (`?q=` busca por título/artista) |
| `GET` | `/albums/{id}` | Detalha um álbum |
| `POST` | `/albums/` | Cadastra álbum (`title`, `artist`, `release_year` 1900–2100, `genre`) |
| `PATCH` | `/albums/{id}` | Atualiza álbum |
| `DELETE` | `/albums/{id}` | Exclui álbum |
| `GET` | `/playlists/` | Lista playlists |
| `POST` | `/playlists/` | Cria playlist (`name` obrigatório, `description` opcional) |
| `GET` | `/playlists/{id}` | Detalha playlist com seus itens (álbuns + ordem) |
| `PATCH` | `/playlists/{id}` | Renomeia / altera descrição |
| `DELETE` | `/playlists/{id}` | Exclui playlist |
| `POST` | `/playlists/{id}/items` | Adiciona álbum (`409` se duplicado) |
| `DELETE` | `/playlists/{id}/items/{album_id}` | Remove álbum |
| `PATCH` | `/playlists/{id}/items` | Reordena (corpo: `album_ids` com todos os álbuns) |
| `GET` | `/health` | Verificação de saúde |

## Pré-requisitos

Para executar a aplicação:

- Docker e Docker Compose
- Make

Para rodar testes e lint **fora** do Docker também são necessários:

- Poetry e Python 3.12+ (backend)
- Node 22 e npm (frontend), instalados no próprio sistema. No WSL, use o Node instalado no Linux (por exemplo, via nvm), não o do Windows.
- Para o E2E: dependências do Chromium para o Playwright (veja [Solução de problemas](#solução-de-problemas)).

## Variáveis de ambiente

Copie o modelo (opcional: o `compose.yaml` já traz valores padrão equivalentes):

```bash
cp .env.example .env
```

| Variável | Padrão | Descrição |
|---|---|---|
| `POSTGRES_USER` | `app` | Usuário do PostgreSQL |
| `POSTGRES_PASSWORD` | `app` | Senha do PostgreSQL (use outra fora de desenvolvimento) |
| `POSTGRES_DB` | `app` | Nome do banco |
| `POSTGRES_PORT` | `5432` | Porta do banco exposta no host |
| `PORT_API` | `8000` | Porta da API no host |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Origens permitidas pela API (separadas por vírgula) |
| `FRONTEND_PORT` | `5173` | Porta do frontend no host |
| `VITE_API_URL` | `http://localhost:8000` | URL da API usada pelo navegador |

A `DATABASE_URL` da API é montada pelo `compose.yaml` a partir das variáveis `POSTGRES_*`. O arquivo `.env` não é versionado.

## Como executar

```bash
make up-build   # constrói as imagens e sobe db, api e frontend
```

Acesse `http://localhost:5173` (app) e `http://localhost:8000/docs` (API). Para acompanhar a inicialização, use `make api-logs`.

Comandos úteis (lista completa em `make help`):

| Comando | O que faz |
|---|---|
| `make ps` | Status dos contêineres |
| `make logs` / `make api-logs` | Logs de todos os serviços / só da API |
| `make down` | Para e remove os contêineres (mantém os dados) |
| `make clean` | Para os contêineres e **apaga os dados do banco** |

## Migrações

As migrações ficam em `backend/alembic/versions/` e rodam sozinhas ao iniciar a API. Também é possível usá-las manualmente:

```bash
make db-upgrade                    # aplica as migrações pendentes
make db-current                    # mostra a revisão atual do banco
make db-migration msg="descrição"  # gera nova migração (autogenerate; requer o banco no ar)
```

## Testes

```bash
# Backend (Pytest; usa SQLite em memória, não depende do Postgres)
make install
make test
make lint
make format

# Frontend (Vitest + Testing Library e Biome)
make frontend-install
make frontend-test
make frontend-check

# E2E (Playwright, sobe uma stack isolada nas portas 8001/5174/5433 com Postgres real)
make e2e
make e2e-clean   # remove a stack de E2E e o volume
```

O teste E2E cria uma playlist pela interface, adiciona um álbum do acervo, recarrega a página e confirma que os dados persistem no banco.

## CI

Os workflows em `.github/workflows/` rodam a cada push em `projeto-final` e a cada Pull Request para `main`:

| Workflow | Etapas |
|---|---|
| `ci-backend.yml` | Poetry, Ruff (lint) e Pytest, com um serviço PostgreSQL efêmero disponível |
| `ci-frontend.yml` | `npm ci`, Biome (lint) e Vitest |

O teste E2E é executado localmente com `make e2e`.

## Solução de problemas

| Sintoma | Causa e solução |
|---|---|
| `relation "albums" does not exist` ou `Can't locate revision` | O volume do Postgres tem dados de uma versão antiga. Rode `make clean && make up-build` para recriar o banco. |
| `Command not found: pytest` no `make test` | As dependências do backend não foram instaladas. Rode `make install`. |
| `EACCES` ao rodar `make frontend-install` | A pasta `frontend/node_modules` foi criada pelo Docker como root. Rode `make down`, `sudo rm -rf frontend/node_modules` e `make frontend-install`. |
| `EPERM` com caminho `\\wsl.localhost\...` no npm | Está sendo usado o npm do Windows. Instale o Node no Linux (nvm) e confirme com `which npm`. |
| `error while loading shared libraries` no `make e2e` | Faltam dependências do Chromium. Rode, dentro de `frontend/`: `sudo env "PATH=$PATH" npx playwright install-deps chromium` e `npx playwright install chromium`. |
| Stack E2E ficou no ar após falha | Rode `make e2e-clean`. |