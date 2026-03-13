SHELL := /bin/bash

.PHONY: up down logs api-dev web-dev test backend-test frontend-test

up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

api-dev:
	cd backend && npm run start:dev

web-dev:
	cd frontend && npm run dev

backend-test:
	cd backend && npm test

frontend-test:
	cd frontend && npm test

test: backend-test frontend-test

