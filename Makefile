build:
	go build -o cyclefuel ./cmd/cyclefuel
test:
	go vet ./... && go test ./...
run:
	go run ./cmd/cyclefuel
