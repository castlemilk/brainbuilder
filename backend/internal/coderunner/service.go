// Package coderunner compares trusted curriculum tests with output from isolated
// containers. Learner source is never evaluated in the API process.
package coderunner

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"reflect"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"
)

const MaxCodeBytes = 32 << 10

// Languages lists what the worker can run, in the order clients should offer it.
var Languages = []string{"javascript", "python", "java", "cpp", "go"}

// limit is how long one request may take, public and private containers together.
// Java, C++ and Go are compiled first, once in each container.
func limit(language string) time.Duration {
	if language == "javascript" || language == "python" {
		return 35 * time.Second
	}
	return 55 * time.Second
}

type Test struct {
	ID       string `json:"id"`
	Label    string `json:"label"`
	Args     []any  `json:"args"`
	Expected any    `json:"expected"`
	Hidden   bool   `json:"hidden"`
}
type Problem struct {
	ID           string `json:"id"`
	FunctionName string `json:"functionName"`
	Tests        []Test `json:"tests"`
}
type Request struct {
	ProblemID string `json:"problemId"`
	Language  string `json:"language"`
	Code      string `json:"code"`
	Mode      string `json:"mode"`
}
type Result struct {
	ID       string `json:"id"`
	Label    string `json:"label"`
	Passed   bool   `json:"passed"`
	Hidden   bool   `json:"hidden"`
	Expected any    `json:"expected,omitempty"`
	Actual   any    `json:"actual,omitempty"`
	Error    string `json:"error,omitempty"`
}
type Response struct {
	Status     string   `json:"status"`
	Passed     int      `json:"passed"`
	Total      int      `json:"total"`
	Results    []Result `json:"results"`
	Stdout     string   `json:"stdout"`
	DurationMS int64    `json:"durationMs"`
	Error      string   `json:"error,omitempty"`
}

// Input deliberately contains no expected answers, hidden flags or solutions.
type Input struct {
	Language     string  `json:"language"`
	Code         string  `json:"code"`
	FunctionName string  `json:"functionName"`
	Args         [][]any `json:"args"`
}
type Output struct {
	Actual  json.RawMessage `json:"actual"`
	Stdout  string          `json:"stdout"`
	Error   string          `json:"error"`
	Timeout bool            `json:"timeout"`
	// Refused means the code didn't compile, so no case ran. Error is the
	// compiler's complaint and depends on nothing but the learner's own code.
	Refused bool `json:"refused"`
}
type Health struct {
	Ready     bool     `json:"ready"`
	Backend   string   `json:"backend"`
	Isolation string   `json:"isolation"`
	Languages []string `json:"languages"`
	Message   string   `json:"message,omitempty"`
}
type Executor interface {
	Execute(context.Context, Input) ([]Output, error)
	Health(context.Context) Health
}
type rateEntry struct {
	start time.Time
	count int
}
type Service struct {
	problems map[string]Problem
	executor Executor
	slots    chan struct{}
	mu       sync.Mutex
	rates    map[string]rateEntry
}

var identifier = regexp.MustCompile(`^[A-Za-z_][A-Za-z0-9_]*$`)

func Load(path string, executor Executor) (*Service, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("load coding catalog: %w", err)
	}
	var problems []Problem
	if err := json.Unmarshal(data, &problems); err != nil {
		return nil, fmt.Errorf("decode coding catalog: %w", err)
	}
	if len(problems) == 0 {
		return nil, errors.New("coding catalog is empty")
	}
	s := &Service{problems: map[string]Problem{}, executor: executor, slots: make(chan struct{}, 2), rates: map[string]rateEntry{}}
	for _, p := range problems {
		if p.ID == "" || !identifier.MatchString(p.FunctionName) || len(p.Tests) == 0 || len(p.Tests) > 64 {
			return nil, errors.New("invalid coding problem")
		}
		if _, exists := s.problems[p.ID]; exists {
			return nil, errors.New("duplicate coding problem")
		}
		s.problems[p.ID] = p
	}
	return s, nil
}
func (s *Service) Register(mux *http.ServeMux) {
	mux.HandleFunc("GET /api/code/health", s.health)
	mux.HandleFunc("POST /api/code/run", s.run)
}
func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}
func errorResponse(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, Response{Status: "error", Results: []Result{}, Error: message})
}
func (s *Service) health(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()
	h := s.executor.Health(ctx)
	status := http.StatusOK
	if !h.Ready {
		status = http.StatusServiceUnavailable
	}
	writeJSON(w, status, h)
}
func (s *Service) allow(key string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	now := time.Now()
	if len(s.rates) >= 4096 {
		for key, entry := range s.rates {
			if now.Sub(entry.start) > time.Minute {
				delete(s.rates, key)
			}
		}
		if len(s.rates) >= 4096 {
			return false
		}
	}
	entry := s.rates[key]
	if now.Sub(entry.start) > time.Minute {
		entry = rateEntry{start: now}
	}
	if entry.count >= 30 {
		return false
	}
	entry.count++
	s.rates[key] = entry
	return true
}
func (s *Service) run(w http.ResponseWriter, r *http.Request) {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		host = r.RemoteAddr
	}
	if !s.allow(host) {
		w.Header().Set("Retry-After", "60")
		errorResponse(w, 429, "Too many runs. Try again in a minute.")
		return
	}
	r.Body = http.MaxBytesReader(w, r.Body, 40<<10)
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	var req Request
	if err := decoder.Decode(&req); err != nil {
		errorResponse(w, 400, "Invalid request or code exceeds size limit.")
		return
	}
	var extra any
	if !errors.Is(decoder.Decode(&extra), io.EOF) {
		errorResponse(w, 400, "Send one JSON request.")
		return
	}
	if !slices.Contains(Languages, req.Language) {
		errorResponse(w, 400, "Choose JavaScript, Python, Java, C++ or Go.")
		return
	}
	if req.Mode != "sample" && req.Mode != "submit" {
		errorResponse(w, 400, "Choose sample or submit mode.")
		return
	}
	if len(req.Code) == 0 || len(req.Code) > MaxCodeBytes {
		errorResponse(w, 400, "Code must contain 1–32768 bytes.")
		return
	}
	p, found := s.problems[req.ProblemID]
	if !found {
		errorResponse(w, 404, "Exercise not found.")
		return
	}
	select {
	case s.slots <- struct{}{}:
		defer func() { <-s.slots }()
	default:
		errorResponse(w, 429, "Runner is busy. Try again shortly.")
		return
	}
	tests := make([]Test, 0, len(p.Tests))
	for _, test := range p.Tests {
		if req.Mode == "submit" || !test.Hidden {
			tests = append(tests, test)
		}
	}
	if len(tests) == 0 {
		errorResponse(w, 400, "This exercise has no sample tests.")
		return
	}
	start := time.Now()
	ctx, cancel := context.WithTimeout(r.Context(), limit(req.Language))
	defer cancel()
	outputs := make([]Output, len(tests))
	refusal := ""
	var runErr error
	// Public cases and private cases must use different disposable containers.
	// Learner code can inspect its own container's environment and filesystem,
	// so a public case must never share those with hidden test inputs.
	for _, hidden := range []bool{false, true} {
		input := Input{Language: req.Language, Code: req.Code, FunctionName: p.FunctionName, Args: [][]any{}}
		indices := []int{}
		for i, test := range tests {
			if test.Hidden == hidden {
				input.Args = append(input.Args, test.Args)
				indices = append(indices, i)
			}
		}
		if len(indices) == 0 {
			continue
		}
		if refusal != "" {
			// The same code won't compile the second time either.
			for _, index := range indices {
				outputs[index] = Output{Error: refusal}
			}
			continue
		}
		var batch []Output
		batch, runErr = s.executor.Execute(ctx, input)
		if runErr != nil {
			break
		}
		if len(batch) != len(indices) {
			runErr = errors.New("incomplete worker results")
			break
		}
		for i, index := range indices {
			outputs[index] = batch[i]
		}
		if batch[0].Refused {
			refusal = truncate(batch[0].Error, 1024)
		}
	}
	response := Response{Status: "passed", Total: len(tests), Results: []Result{}, Stdout: "", DurationMS: time.Since(start).Milliseconds()}
	if runErr != nil {
		response.Status = "error"
		response.Error = "Execution service unavailable. Please retry."
		if errors.Is(runErr, context.DeadlineExceeded) || errors.Is(ctx.Err(), context.DeadlineExceeded) {
			response.Status = "timeout"
			response.Error = "Execution time limit exceeded."
		}
		writeJSON(w, 200, response)
		return
	}
	response.Error = refusal
	for i, test := range tests {
		output := outputs[i]
		var actual any
		valid := json.Unmarshal(output.Actual, &actual) == nil
		passed := output.Error == "" && !output.Timeout && valid && reflect.DeepEqual(actual, test.Expected)
		result := Result{ID: test.ID, Label: test.Label, Passed: passed, Hidden: test.Hidden}
		if test.Hidden {
			result.Label = fmt.Sprintf("Hidden test %d", i+1)
		}
		if passed {
			response.Passed++
		} else if response.Status == "passed" {
			response.Status = "failed"
		}
		if output.Timeout {
			response.Status = "timeout"
		} else if output.Error != "" || !valid {
			if response.Status != "timeout" {
				response.Status = "error"
			}
		}
		if !test.Hidden {
			encodedExpected, _ := json.Marshal(test.Expected)
			result.Expected = json.RawMessage(encodedExpected)
			if valid {
				result.Actual = output.Actual
			}
			result.Error = truncate(output.Error, 1024)
			response.Stdout = truncate(response.Stdout+output.Stdout, 8192)
		} else if output.Error != "" {
			result.Error = "Hidden test could not complete."
		}
		response.Results = append(response.Results, result)
	}
	writeJSON(w, 200, response)
}
func truncate(value string, limit int) string {
	if len(value) > limit {
		return strings.ToValidUTF8(value[:limit], "") + "\n[output truncated]"
	}
	return strings.ToValidUTF8(value, "")
}
