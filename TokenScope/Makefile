.PHONY: install install-backend install-frontend dev dev-backend dev-frontend docker-up docker-down

VENV := backend/.venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip

install: install-backend install-frontend

install-backend:
	cd backend && python3 -m venv .venv
	$(PIP) install -r backend/requirements.txt

install-frontend:
	cd frontend && pnpm install

dev-backend:
	cd backend/.. && $(PYTHON) -m uvicorn backend.main:app --reload --port 8000

dev-frontend:
	cd frontend && pnpm dev

dev:
	$(MAKE) dev-backend & $(MAKE) dev-frontend & wait

docker-up:
	docker-compose up --build

docker-down:
	docker-compose down
