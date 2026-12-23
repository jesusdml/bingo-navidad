# Compila el juego y lo deja solo, en una imagen vacía.
FROM golang:1.24-alpine AS obra
WORKDIR /src
COPY go.mod main.go ./
COPY web ./web
RUN CGO_ENABLED=0 go build -trimpath -ldflags "-s -w" -o /bingo .

FROM scratch
COPY --from=obra /bingo /bingo
ENV BINGO_ADDR=0.0.0.0:8025
EXPOSE 8025
USER 65534:65534
ENTRYPOINT ["/bingo"]
