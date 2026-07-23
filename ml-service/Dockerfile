FROM python:3.11-slim

WORKDIR /app

# System deps needed by scikit-learn/numpy wheels on slim images
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Train the ML models as part of the image build so the served models are always
# reproducible from the checked-in training scripts + synthetic data generators,
# rather than shipping opaque binary artifacts.
RUN python training/generate_delay_data.py \
    && python training/train_delay_model.py \
    && python training/generate_waitlist_data.py \
    && python training/train_waitlist_model.py

EXPOSE 8000

HEALTHCHECK --interval=15s --timeout=5s --retries=5 --start-period=20s \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
