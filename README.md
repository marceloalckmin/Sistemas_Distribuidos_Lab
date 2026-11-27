# TimelineLP.

Projeto final da disciplina **C216 — Sistemas Distribuídos** (Inatel, 2026).

TimelineLP é um criador de playlists de álbuns em que **a playlist é a linha do tempo**: cada playlist renderiza seus álbuns ao longo de um eixo cronológico, posicionados pelo ano de lançamento. Não há autenticação — qualquer pessoa pode criar playlists, adicionar ou remover álbuns e cadastrar novos títulos no acervo.

## Funcionalidades

- **Barra lateral de playlists** — lista todas as playlists do app, com botão "+ Nova playlist" (nome obrigatório, descrição opcional) e ações de renomear/excluir.
- **Linha do tempo como protagonista** — os álbuns da playlist selecionada aparecem como cards sobre um eixo por década, clicáveis (abrem o editor do álbum).
- **Gaveta de álbuns** ("Adicionar / remover álbuns") — lista o acervo completo com busca, botão `Adicionar` para álbuns fora da playlist e `Remover` para os que já fazem parte. O botão "+ Novo álbum" abre o cadastro direto da gaveta.
- **Lista e reordenação** — painel colapsável com a ordem de inserção, setas ↑↓ para reordenar e remoção individual.
- **Regras de negócio** (validadas pela API):
  - Nomes de playlist **não** são únicos;
  - Álbum duplicado na playlist → **409 Conflict**;
  - `release_year` fora de 1900–2100 → **422 Unprocessable Entity**;
  - `genre` é obrigatório no cadastro de álbum.

## Stack

| Camada | Tecnologias |
|---|---|
| API | Python 3.12, FastAPI, SQLAlchemy, Alembic, Pydantic |
| Banco | PostgreSQL 16 |
| Testes (API) | Pytest |
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Testes (front) | Vitest + Testing Library (unitários), Playwright (E2E) |
| Qualidade | Ruff (backend), Biome (frontend) |
| Infra | Docker Compose (3 serviços: db, api, frontend), Makefile, GitHub Actions |

## Arquitetura

```
┌────────────┐   HTTP (VITE_API_URL)   ┌─────────────┐   SQLAlchemy   ┌────────────┐
│  frontend  │ ──────────────────────► │     api     │ ─────────────► │     db     │
│ Vite :5173 │        CORS habilitado  │ FastAPI:8000│                │ Postgres   │
└────────────┘                         └─────────────┘                └────────────┘
```

- `compose.yaml` sobe os três serviços; o frontend é montado por bind (hot-reload), o backend requer `make up-build` após alterações no código.
- Migrações Alembic aplicadas dentro do container da API (`make db-upgrade`).
- URLs principais: `http://localhost:5173` (app), `http://localhost:8000/docs` (OpenAPI).

## Principais endpoints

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
| `PATCH` | `/playlists/{id}` | Renomeia |
| `DELETE` | `/playlists/{id}` | Exclui playlist |
| `POST` | `/playlists/{id}/items` | Adiciona álbum (`409` se duplicado) |
| `DELETE` | `/playlists/{id}/items/{album_id}` | Remove álbum |
| `PATCH` | `/playlists/{id}/items` | Reordena (corpo: lista de `album_id`s) |

## Como rodar

Requisitos: Docker, Make, Poetry (backend) e Node 22 (frontend).

```bash
# 1. Subir a stack completa
make up-build

# 2. Aplicar as migrações do banco
make db-upgrade

# 3. Abrir o app
#    http://localhost:5173
#    Documentação da API: http://localhost:8000/docs
```

Comandos úteis: `make ps` (status), `make logs` (logs), `make api-logs`, `make down`, `make clean` (apaga dados do banco).

## Testes

```bash
# Backend (unitários, com banco via Poetry/localhost ou container)
make test
make lint

# Frontend (Vitest + Testing Library)
make frontend-test
make frontend-lint

# E2E (Playwright contra stack isolada: portas 8001/5174/5433)
make e2e
make e2e-clean   # remove a stack de E2E e o volume
```

## CI

`.github/workflows/ci-backend.yml` e `ci-frontend.yml` rodam a cada push em `projeto-final` e a cada PR para `main`:

- **Backend**: Poetry + Ruff + Pytest com um serviço PostgreSQL efêmero;
- **Frontend**: `npm ci` + Biome + Vitest.
