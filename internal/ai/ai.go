// Package ai optionally personalises a plan with an OpenAI-compatible chat
// model. It is strictly an enhancement: with no API key, on timeout, or on
// any error, callers fall back to the deterministic rule-based plan.
package ai

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/SamantaRaichand1/cyclefuel/internal/nutrition"
)

type Coach struct {
	APIKey  string
	BaseURL string // e.g. https://api.openai.com/v1
	Model   string
	Client  *http.Client
}

func FromEnv() *Coach {
	key := os.Getenv("AI_API_KEY")
	if key == "" {
		return nil
	}
	base := os.Getenv("AI_BASE_URL")
	if base == "" {
		base = "https://api.openai.com/v1"
	}
	model := os.Getenv("AI_MODEL")
	if model == "" {
		model = "gpt-4o-mini"
	}
	return &Coach{APIKey: key, BaseURL: strings.TrimRight(base, "/"), Model: model,
		Client: &http.Client{Timeout: 20 * time.Second}}
}

// Personalise returns a short, warm coaching note. The numbers in the plan
// are passed as fixed facts and the model is instructed not to change them.
func (c *Coach) Personalise(ctx context.Context, in nutrition.Input, p nutrition.Plan) (string, error) {
	if c == nil {
		return "", fmt.Errorf("ai not configured")
	}
	facts, _ := json.Marshal(map[string]any{"input": in, "plan": p})
	prompt := "You are a supportive women's nutrition coach. Using ONLY these fixed facts (do not change any number, do not give medical advice, do not mention weight stigma), write 120-160 words: acknowledge her cycle phase, explain today's food + guilt-free treat allowance warmly, and give one practical anti-hunger tip. Facts: " + string(facts)
	body, _ := json.Marshal(map[string]any{
		"model": c.Model,
		"messages": []map[string]string{
			{"role": "system", "content": "Warm, shame-free, evidence-based. Never recommend eating below the given calories."},
			{"role": "user", "content": prompt},
		},
		"temperature": 0.7,
	})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.BaseURL+"/chat/completions", bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Content-Type", "application/json")
	resp, err := c.Client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	data, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return "", err
	}
	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("ai provider status %d", resp.StatusCode)
	}
	var out struct {
		Choices []struct {
			Message struct {
				Content string `json:"content"`
			} `json:"message"`
		} `json:"choices"`
	}
	if err := json.Unmarshal(data, &out); err != nil || len(out.Choices) == 0 {
		return "", fmt.Errorf("ai provider returned no choices")
	}
	note := strings.TrimSpace(out.Choices[0].Message.Content)
	if note == "" {
		return "", fmt.Errorf("ai provider returned empty note")
	}
	return note, nil
}
