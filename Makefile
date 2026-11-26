.PHONY: install test lint format run up up-build down clean ps logs api-logs db-upgrade db-current db-migration help

BACKEND_DIR := backend
POETRY := poetry -C $(BACKEND_DIR)
PYTEST := $(POETRY) run pytest
RUFF := $(POETRY) run ruff
COMPOSE := docker compose

install:
	$(POETRY) install

test:
	$(PYTEST) -v

lint:
	$(RUFF) check .

format:
	$(RUFF) format .

run:
	$(POETRY) run uvicorn --app-dir $(BACKEND_DIR)/src app.main:app --reload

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
	DATABASE_URL=postgresql+psycopg://app:app@localhost:5432/app \
	  $(POETRY) run alembic revision --autogenerate -m "$(msg)"
	  
help:
	@echo "Comandos dispon�veis:"
	@echo "  make install    - instala as depend�ncias do backend (Poetry)"
	@echo "  make test       - executa os testes automatizados do backend (Pytest)"
	@echo "  make lint       - verifica o c�digo do backend (Ruff)"
	@echo "  make format     - formata o c�digo do backend (Ruff)"
	@echo "  make run        - inicia o servidor de desenvolvimento (uvicorn + reload)"
	@echo "  make up         - sobe os cont�ineres (db e api) em segundo plano"
	@echo "  make up-build   - reconstr�i as imagens e sobe os cont�ineres"
	@echo "  make build      - apenas constr�i as imagens Docker"
	@echo "  make down       - para e remove os cont�ineres"
	@echo "  make clean      - para os cont�ineres e apaga os dados do banco (down -v)"
	@echo "  make ps         - mostra o status dos cont�ineres"
	@echo "  make logs       - mostra os logs de todos os cont�ineres"
	@echo "  make api-logs   - mostra os logs apenas da api"
	@echo "  make db-upgrade - aplica as migra��es do Alembic (dentro do cont�iner)"
	@echo "  make db-current - mostra a migra��o atual aplicada no banco"
	@echo "  make db-migration msg=\"texto\" - gera uma nova migra��o (autogenerate)"