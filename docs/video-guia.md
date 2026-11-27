# Guia de vídeo — TimelineLP (demo de 5 a 10 minutos)

Roteiro para gravar a apresentação do projeto final de C216. Grave a tela com o app rodando (`make up-build && make db-upgrade`, abra `http://localhost:5173`) e os terminais à mão.

## 1. Abertura (~30s)

- Diga seu nome, a disciplina e o título do projeto.
- Frase de abertura: *"O TimelineLP é um criador de playlists em que a playlist **é** a linha do tempo — cada playlist mostra seus álbuns posicionados no eixo cronológico da história da música."*
- Mostre a tela inicial: sidebar de playlists à esquerda, estado vazio "Sua linha do tempo começa aqui".

## 2. Stack e arquitetura (~1 min) — [terminal]

- Abra o `README.md` rapidamente e cite a stack: FastAPI + SQLAlchemy + Alembic + PostgreSQL no backend; React + Vite + Tailwind v4 no frontend; Docker Compose com 3 serviços.
- Rode `make ps` no terminal e comente: *"db, api e frontend em containeres, migrações aplicadas pelo Alembic dentro do container da API."*
- Mostre `http://localhost:8000/docs` (OpenAPI) por alguns segundos.

## 3. Criando playlist (~1 min)

- Clique em "+ Nova playlist", crie uma (ex.: "Clássicos dos 70") com descrição.
- Mostre que ela aparece na sidebar e é selecionada automaticamente.

## 4. A linha do tempo (~2 min) — coração da demo

- Clique em "Adicionar / remover álbuns" para abrir a gaveta.
- Adicione 2–3 álbuns com anos distintos (ex.: *The Dark Side of the Moon* 1973, *Nevermind* 1991, *OK Computer* 1997).
- Feche a gaveta e mostre a timeline: *"Cada álbum aparece no ano de lançamento, num eixo por década — a playlist literalmente é uma linha do tempo."*
- Clique em um card: abre o editor do álbum (edição de título/ano/artist/genre).
- Abra "Lista e reordenação" e mostre as setas ↑↓ reordenando (a ordem é do pedido de inserção, a posição na timeline é do ano).

## 5. Regras de negócio (~1,5 min)

- **Duplicado 409**: tente adicionar via gaveta um álbum que já está na playlist → o botão vira "Remover"; para demonstrar o 409, mostre `curl -X POST localhost:8000/playlists/1/items -H 'Content-Type: application/json' -d '{"album_id": <id já presente>}'` retornando 409. *"— a API rejeita álbum duplicado com 409."*
- **Ano inválido 422**: no editor de álbum, mude o ano para 1800 → erro de validação. Ou via curl:
  `curl -X POST localhost:8000/albums/ -H 'Content-Type: application/json' -d '{"title":"X","artist":"Y","release_year":1800,"genre":"Rock"}'` → 422.
- **Nome não único**: crie duas playlists com o mesmo nome — nenhuma restrição.

## 6. Testes e CI (~1,5 min) — [terminal]

- Rode `make frontend-test` → Vitest + Testing Library (34 testes).
- Rode `make test` → Pytest (testes do backend).
- Abra o GitHub → aba **Actions** → mostre os dois workflows verdes (CI Backend com serviço PostgreSQL efêmero; CI Frontend com npm ci + Biome + Vitest).
- Mostre o PR aberto `projeto-final → main`.

## 7. E2E (~1 min) — [opcional, se houver tempo]

- Rode `make e2e` e comente: *"Playwright sobe uma stack isolada (portas 8001/5174/5433), cria uma playlist pela interface, adiciona um álbum, recarrega a página e verifica a persistência."*

## 8. Fechamento (~30s)

- *"Em resumo: FastAPI + PostgreSQL atrás, React na frente, tudo em Docker Compose, com testes em três níveis — unitários, API e E2E — e CI no GitHub Actions."*
- Agradecer e encerrar.

## Checklist antes de gravar

- [ ] `make up-build` + `make db-upgrade` executados, app em 5173 funcionando
- [ ] Terminal aberto no diretório do projeto
- [ ] Aba do GitHub com Actions e o PR à mão
- [ ] Nenhum dado estranho no banco (playlists de teste com nomes limpos)
