// Servidor mínimo: lleva el juego entero dentro del ejecutable.
package main

import (
	"embed"
	"io/fs"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
)

//go:embed web
var contenido embed.FS

func main() {
	dir := os.Getenv("BINGO_ADDR")
	if dir == "" {
		dir = "127.0.0.1:8025"
	}
	web, err := fs.Sub(contenido, "web")
	if err != nil {
		log.Fatal(err)
	}
	ficheros := http.FileServer(http.FS(web))
	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-cache")
		ficheros.ServeHTTP(w, r)
	})
	fin := make(chan os.Signal, 1)
	signal.Notify(fin, syscall.SIGINT, syscall.SIGTERM)
	go func() { <-fin; os.Exit(0) }()
	log.Printf("Bingo de Navidad en http://localhost:8025")
	log.Fatal(http.ListenAndServe(dir, nil))
}
