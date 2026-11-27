.PHONY: install test lint format run up up-build down clean ps logs api-logs db-upgrade db-current db-migration help \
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
	@echo "  make install    - instala as dependências do backend (Poetry)"
	@echo "  make test       - executa os testes automatizados do backend (Pytest)"
	@echo "  make lint       - verifica o código do backend (Ruff)"
	@echo "  make format     - formata o código do backend (Ruff)"
	@echo "  make run        - inicia o servidor de desenvolvimento (uvicorn + reload)"
	@echo "  make up         - sobe os containeres (db e api) em segundo plano"
	@echo "  make up-build   - reconstrói as imagens e sobe os containeres"
	@echo "  make build      - apenas constrói as imagens Docker"
	@echo "  make down       - para e remove os contêineres"
	@echo "  make clean      - para os containeres e apaga os dados do banco (down -v)"
	@echo "  make ps         - mostra o status dos containeres"
	@echo "  make logs       - mostra os logs de todos os containeres"
	@echo "  make api-logs   - mostra os logs apenas da api"
	@echo "  make db-upgrade - aplica as migrações do Alembic (dentro do container)"
	@echo "  make db-current - mostra a migração atual aplicada no banco"
	@echo "  make db-migration msg=\"texto\" - gera uma nova migração (autogenerate)"