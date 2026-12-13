FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
WORKDIR /app

# CPU-only torch first (much smaller than the default CUDA build)
RUN pip install torch --index-url https://download.pytorch.org/whl/cpu
COPY requirements.txt .
RUN pip install -r requirements.txt

# Only what the API needs at runtime
COPY alembic.ini ./
COPY migrations ./migrations
COPY api ./api
COPY core ./core
COPY rag ./rag
COPY eval ./eval
COPY scripts ./scripts
COPY data/manifest.csv ./data/manifest.csv
COPY data/processed ./data/processed

EXPOSE 8000
CMD ["uvicorn", "api.app:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]
