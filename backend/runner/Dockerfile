FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 ca-certificates && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 61187 runner && useradd --uid 61187 --gid 61187 --no-create-home runner
COPY backend/runner/worker.py /opt/brainbuilder/worker.py
USER 61187:61187
ENV PYTHONDONTWRITEBYTECODE=1
ENTRYPOINT ["python3", "-I", "-B", "/opt/brainbuilder/worker.py"]
