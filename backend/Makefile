.PHONY: help install dev up down migrate upgrade downgrade test clean

help:
	@echo "Available commands:"
	@echo "  make install    - Install Python dependencies"
	@echo "  make dev        - Run development server"
	@echo "  make up         - Start Docker services (PostgreSQL, Redis)"
	@echo "  make down       - Stop Docker services"
	@echo "  make migrate    - Create new migration"
	@echo "  make upgrade    - Apply migrations"
	@echo "  make downgrade  - Rollback last migration"
	@echo "  make test       - Run tests"
	@echo "  make clean      - Clean up Python cache"

install:
	pip install -r requirements.txt

dev:
	uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

up:
	docker-compose up -d

down:
	docker-compose down

migrate:
	@read -p "Migration message: " msg; \
	alembic revision --autogenerate -m "$$msg"

upgrade:
	alembic upgrade head

downgrade:
	alembic downgrade -1

test:
	pytest

clean:
	find . -type d -name __pycache__ -exec rm -r {} +
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
