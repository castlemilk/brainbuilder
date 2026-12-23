#!/bin/sh
# Compiles everything that doesn't change between runs: sh prepare.sh <this folder> <where to put it>
# Needs a JDK, g++ and Go. The image runs it once while it's being built.
set -eu
from=$1 to=$2
mkdir -p "$to/java" "$to/cpp" "$to/go/pkg"

javac --release 17 -d "$to/java" "$from/Harness.java"

cp "$from/bench.hpp" "$to/cpp/bench.hpp"
g++ -std=c++17 -O1 -D_GLIBCXX_ASSERTIONS -x c++-header "$to/cpp/bench.hpp" -o "$to/cpp/bench.hpp.gch"

# Go's compiler and linker, and only the packages an answer may use. Without the `go` command there's no cache to write.
work=$(mktemp -d)
mkdir "$work/bench"
cp "$from/bench/bench.go" "$work/bench/bench.go"
printf 'module brainbuilder\n\ngo 1.22\n' > "$work/go.mod"
export CGO_ENABLED=0 GOFLAGS=-trimpath GOTOOLCHAIN=local GOPROXY=off
cd "$work"
go list -export -deps -f '{{if .Export}}{{.ImportPath}} {{.Export}}{{end}}' ./bench bufio bytes cmp container/heap container/list errors fmt maps math math/bits math/rand slices sort strconv strings unicode unicode/utf8 > packages
: > "$to/go/importcfg"
number=0
while read -r name file; do
  number=$((number + 1))
  cp "$file" "$to/go/pkg/$number.a"
  echo "packagefile $name=$to/go/pkg/$number.a" >> "$to/go/importcfg"
done < packages
for tool in compile link; do cp "$(go tool -n "$tool" 2>/dev/null || echo "$(go env GOTOOLDIR)/$tool")" "$to/go/$tool"; done
go version > "$to/go/version"
cd /
rm -rf "$work"
