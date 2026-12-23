FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends python3 ca-certificates g++ openjdk-17-jdk-headless && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 61187 runner && useradd --uid 61187 --gid 61187 --no-create-home runner

# Everything that doesn't change between runs is compiled here, with the very compilers the answers will meet.
FROM base AS languages
COPY --from=golang:1.26.4-bookworm /usr/local/go /usr/local/go
COPY backend/runner/languages /src
RUN PATH="$PATH:/usr/local/go/bin" sh /src/prepare.sh /src /opt/brainbuilder/languages

FROM base
COPY --from=languages /opt/brainbuilder/languages /opt/brainbuilder/languages
COPY backend/runner/worker.py /opt/brainbuilder/worker.py
USER 61187:61187
ENV PYTHONDONTWRITEBYTECODE=1
ENTRYPOINT ["python3", "-I", "-B", "/opt/brainbuilder/worker.py"]
