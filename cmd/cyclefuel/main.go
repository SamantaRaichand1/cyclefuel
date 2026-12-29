package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/SamantaRaichand1/cyclefuel/internal/ai"
	"github.com/SamantaRaichand1/cyclefuel/internal/httpapi"
	"github.com/SamantaRaichand1/cyclefuel/internal/store"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	var st store.Store
	if url := os.Getenv("DATABASE_URL"); url != "" {
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		pg, err := store.NewPostgres(ctx, url)
		cancel()
		if err != nil {
			log.Fatalf("postgres: %v", err)
		}
		st = pg
		log.Print("using Postgres store")
	} else {
		st = store.NewMemory()
		log.Print("DATABASE_URL not set; using in-memory store (plans reset on restart)")
	}
	defer st.Close()

	coach := ai.FromEnv()
	if coach == nil {
		log.Print("AI_API_KEY not set; using rule-based coach notes")
	}
	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           (&httpapi.Server{Store: st, Coach: coach}).Handler(),
		ReadHeaderTimeout: 10 * time.Second,
	}
	go func() {
		log.Printf("CycleFuel listening on :%s", port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal(err)
		}
	}()
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_ = srv.Shutdown(ctx)
}
