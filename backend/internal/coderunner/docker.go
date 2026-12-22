package coderunner

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"os/exec"
	"time"
)

const MaxOutputBytes = 128 << 10

type boundedBuffer struct {
	bytes.Buffer
	limit    int
	exceeded bool
}

func (b *boundedBuffer) Write(p []byte) (int, error) {
	if b.Len()+len(p) > b.limit {
		b.exceeded = true
		return 0, errors.New("output limit exceeded")
	}
	return b.Buffer.Write(p)
}
func payload(input Input) (string, error) {
	data, err := json.Marshal(input)
	return base64.StdEncoding.EncodeToString(data), err
}
func randomName() string {
	var data [12]byte
	_, _ = rand.Read(data[:])
	return "bb-run-" + hex.EncodeToString(data[:])
}

type DockerExecutor struct {
	Image   string
	Runtime string
}

func (d *DockerExecutor) arguments(name, input string) []string {
	args := []string{"run", "--rm", "--name", name, "--network", "none", "--cpus", "0.5", "--memory", "192m", "--memory-swap", "192m", "--pids-limit", "32", "--read-only", "--cap-drop", "ALL", "--security-opt", "no-new-privileges:true", "--user", "61187:61187", "--tmpfs", "/tmp:rw,noexec,nosuid,nodev,size=16m", "--env", "BRAINBUILDER_INPUT=" + input}
	if d.Runtime != "" {
		args = append(args, "--runtime", d.Runtime)
	}
	return append(args, d.Image)
}
func (d *DockerExecutor) Execute(ctx context.Context, input Input) ([]Output, error) {
	encoded, err := payload(input)
	if err != nil {
		return nil, err
	}
	name := randomName()
	defer func() {
		cleanup, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		defer cancel()
		_ = exec.CommandContext(cleanup, "docker", "rm", "-f", name).Run()
	}()
	command := exec.CommandContext(ctx, "docker", d.arguments(name, encoded)...)
	output := &boundedBuffer{limit: MaxOutputBytes}
	command.Stdout = output
	command.Stderr = io.Discard
	if err := command.Run(); err != nil {
		if ctx.Err() != nil {
			return nil, ctx.Err()
		}
		return nil, errors.New("container execution failed")
	}
	var results []Output
	if err := json.Unmarshal(output.Bytes(), &results); err != nil {
		return nil, errors.New("invalid worker output")
	}
	return results, nil
}
func (d *DockerExecutor) Health(ctx context.Context) Health {
	h := Health{Backend: "docker", Isolation: "hardened containers; shared host kernel", Languages: []string{"javascript", "python"}}
	if d.Runtime != "" {
		h.Isolation = d.Runtime
	}
	if exec.CommandContext(ctx, "docker", "image", "inspect", d.Image).Run() != nil {
		h.Message = "Build the runner image and start Docker."
		return h
	}
	h.Ready = true
	return h
}

type DisabledExecutor struct{}

func (*DisabledExecutor) Execute(context.Context, Input) ([]Output, error) {
	return nil, errors.New("runner disabled")
}
func (*DisabledExecutor) Health(context.Context) Health {
	return Health{Backend: "disabled", Languages: []string{"javascript", "python"}, Message: "Configure BRAINBUILDER_RUNNER=docker or kubernetes."}
}
