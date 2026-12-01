package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestTimedTranscriptKeepsFinalSentences(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-DashScope-SSE") != "enable" {
			t.Error("expected streaming recognition")
		}
		w.Header().Set("Content-Type", "text/event-stream")
		for _, event := range []string{
			`{"output":{"text":"你好","sentence":{"sentence_id":1,"text":"你好","begin_time":200,"end_time":500}}}`,
			`{"output":{"text":"你好。","sentence":{"sentence_id":1,"text":"你好。","begin_time":200,"end_time":700,"sentence_end":true,"words":[{"text":"你好","punctuation":"。","begin_time":200,"end_time":700}]}}}`,
			`{"output":{"text":"你好。欢迎。","sentence":{"sentence_id":2,"text":"欢迎。","begin_time":1200,"end_time":1800,"sentence_end":true,"words":[{"text":"欢迎","punctuation":"。","begin_time":1200,"end_time":1800}]}}}`,
		} {
			fmt.Fprintf(w, "data: %s\n\n", event)
		}
	}))
	defer server.Close()
	priorEndpoint := endpoint
	endpoint = server.URL
	t.Cleanup(func() { endpoint = priorEndpoint })

	out, problem := timedTranscript(httptest.NewRequest("POST", "/", nil), "/transcribe", object{})
	if problem != nil {
		t.Fatalf("timestamped transcription failed: %+v", problem)
	}
	segments, words := out["segments"].([]object), out["words"].([]object)
	if out["text"] != "你好。欢迎。" || len(segments) != 2 || len(words) != 2 {
		t.Fatalf("unexpected transcript: %+v", out)
	}
	if segments[0]["end"] != 0.7 || segments[1]["start"] != 1.2 || words[1]["word"] != "欢迎。" {
		t.Fatalf("transcript lost timestamps or punctuation: %+v", out)
	}
}
