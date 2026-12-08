.PHONY: dev test seed clean docker-up docker-down

dev:
	powershell -ExecutionPolicy Bypass -File ./run_dev.ps1

test:
	cd backend && py -3.11 -m pytest -v

seed:
	cd backend && py -3.11 -c "import asyncio, sys; sys.path.insert(0, '.'); from app.core.seed_users import seed_users; asyncio.run(seed_users())"

docker-up:
	docker compose -f infra/docker-compose.yml up --build

docker-down:
	docker compose -f infra/docker-compose.yml down

clean:
	rm -rf backend/__pycache__ backend/leadpulse.db
