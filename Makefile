.PHONY: install test lint format run up up-build build down clean ps logs api-logs db-upgrade db-current db-migration help \
frontend-install frontend-dev frontend-lint frontend-format frontend-check frontend-test frontend-test-e2e frontend-build \
e2e e2e-clean

BACKEND_DIR := backend
FRONTEND_DIR := frontend
POETRY := poetry -C $(BACKEND_DIR)
PYTEST := $(POETRY) run pytest
RUFF := $(POETRY) run ruff
COMPOSE := docker compose
NPM := npm --prefix $(FRONTEND_DIR)
E2E_ENV := COMPOSE_PROJECT_NAME=timelinlp-e2e PORT_API=8001 POSTGRES_PORT=5433 FRONTEND_PORT=5174 VITE_API_URL=http://localhost:8001 CORS_ORIGINS=http://localhost:5174

install:
	$(POETRY) install

test:
	$(PYTEST) -v

lint:
	cd $(BACKEND_DIR) && poetry run ruff check .

format:
	cd $(BACKEND_DIR) && poetry run ruff format .

run:
	$(POETRY) run uvicorn --app-dir $(BACKEND_DIR)/src app.main:app --reload

frontend-install:
	$(NPM) ci

frontend-dev:
	$(NPM) run dev

frontend-lint:
	$(NPM) run lint

frontend-format:
	$(NPM) run format

frontend-check:
	$(NPM) run lint
	$(NPM) run format:check

frontend-test:
	$(NPM) run test

frontend-test-e2e:
	$(NPM) run test:e2e

frontend-build:
	$(NPM) run build

up:
	$(COMPOSE) up -d

up-build:
	$(COMPOSE) up -d --build

build:
	$(COMPOSE) build

down:
	$(COMPOSE) down

clean:
	$(COMPOSE) down -v

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs -f

api-logs:
	$(COMPOSE) logs -f api

db-upgrade:
	$(COMPOSE) exec -T api alembic upgrade head

db-current:
	$(COMPOSE) exec -T api alembic current

db-migration:
	cd $(BACKEND_DIR) && DATABASE_URL=postgresql+psycopg://app:app@localhost:5432/app \
	  poetry run alembic revision --autogenerate -m "$(msg)"

e2e:
	$(E2E_ENV) $(COMPOSE) up -d --build --wait
	$(E2E_ENV) $(COMPOSE) exec -T api alembic upgrade head
	$(NPM) --prefix $(FRONTEND_DIR) run test:e2e
	$(E2E_ENV) $(COMPOSE) down

e2e-clean:
	$(E2E_ENV) $(COMPOSE) down -v

help:
	@echo "Comandos disponíveis:"
	@echo ""
	@echo "Backend (Poetry):"
	@echo "  make install            - instala as dependências do backend (Poetry)"
	@echo "  make test               - executa os testes automatizados do backend (Pytest)"
	@echo "  make lint               - verifica o código do backend (Ruff)"
	@echo "  make format             - formata o código do backend (Ruff)"
	@echo "  make run                - inicia a API local (uvicorn + reload)"
	@echo ""
	@echo "Frontend (npm):"
	@echo "  make frontend-install   - instala as dependências do frontend (npm ci)"
	@echo "  make frontend-dev       - inicia o frontend local (Vite)"
	@echo "  make frontend-lint      - verifica o código do frontend (Biome)"
	@echo "  make frontend-format    - formata o código do frontend (Biome)"
	@echo "  make frontend-check     - lint + verificação de formatação (Biome)"
	@echo "  make frontend-test      - executa os testes unitários (Vitest + Testing Library)"
	@echo "  make frontend-test-e2e  - executa os testes E2E (Playwright), exige a stack E2E no ar"
	@echo "  make frontend-build     - gera o build de produção do frontend"
	@echo ""
	@echo "Docker Compose:"
	@echo "  make up                 - sobe os contêineres (db, api e frontend) em segundo plano"
	@echo "  make up-build           - reconstrói as imagens e sobe os contêineres"
	@echo "  make build              - apenas constrói as imagens Docker"
	@echo "  make down               - para e remove os contêineres"
	@echo "  make clean              - para os contêineres e apaga os dados do banco (down -v)"
	@echo "  make ps                 - mostra o status dos contêineres"
	@echo "  make logs               - mostra os logs de todos os contêineres"
	@echo "  make api-logs           - mostra os logs apenas da api"
	@echo ""
	@echo "Banco de dados (Alembic):"
	@echo "  make db-upgrade         - aplica as migrações (dentro do contêiner da api)"
	@echo "  make db-current         - mostra a migração atual aplicada no banco"
	@echo "  make db-migration msg=\"texto\" - gera uma nova migração (autogenerate)"
	@echo ""
	@echo "E2E (Playwright, stack isolada nas portas 8001/5174/5433):"
	@echo "  make e2e                - sobe a stack E2E, aplica migrações, roda o Playwright e derruba a stack"
	@echo "  make e2e-clean          - remove a stack E2E e o volume"