FROM golang:1.26.4-bookworm AS build
WORKDIR /src/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN --mount=type=cache,target=/root/.cache/go-build CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -trimpath -ldflags='-s -w' -o /brainbuilder ./cmd/server
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /brainbuilder /brainbuilder
ENV BRAINBUILDER_CODING_CATALOG=/catalog/coding-catalog.json BRAINBUILDER_ADDR=:8080
EXPOSE 8080
ENTRYPOINT ["/brainbuilder"]
