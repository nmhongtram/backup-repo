.PHONY: run test lint format typecheck check clean

run:
	cd backend-node && npm run dev

test:
	@echo "Node backend has no external test runner yet; run: cd backend-node && npm start for the microservice MVP"

lint:
	@echo "No Node linter configured for dependency-free MVP backend"

format:
	@echo "No formatter configured for dependency-free MVP backend"

typecheck:
	@echo "No TypeScript typecheck configured; backend is plain Node.js"

check: lint format test

clean:
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type d -name .pytest_cache -exec rm -rf {} +
	find . -type d -name .ruff_cache -exec rm -rf {} +
