// runner-catalog strips curriculum descriptions and reference solutions from
// the private server catalog. Only trusted test inputs and answers are needed.
package main

import (
	"encoding/json"
	"fmt"
	"os"

	"github.com/benebsworth/brainbuilder/backend/internal/coderunner"
)

func main() {
	if len(os.Args) != 3 {
		fmt.Fprintln(os.Stderr, "usage: runner-catalog input.json output.json")
		os.Exit(1)
	}
	input, err := os.ReadFile(os.Args[1])
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	var problems []coderunner.Problem
	if err := json.Unmarshal(input, &problems); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	output, err := json.Marshal(problems)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	if err := os.WriteFile(os.Args[2], output, 0600); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
