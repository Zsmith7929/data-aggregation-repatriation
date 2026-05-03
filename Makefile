.PHONY: dev backend-dev frontend-dev install seed test
install:
	cd backend && python -m venv .venv && .venv/bin/pip install -r requirements.txt
	cd frontend && npm install
seed:
	cd backend && .venv/bin/python -m seed --reset
backend-dev:
	cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000
frontend-dev:
	cd frontend && npm run dev
dev:
	./dev.sh
test:
	cd backend && .venv/bin/pytest -q
