# Go code-review context

Prioritize correctness, concurrency safety and idiomatic Go.

- Check every meaningful returned `error`; do not silently discard errors.
- Identify goroutine leaks, unbuffered-channel deadlocks, data races and missing cancellation via `context.Context`.
- Flag SQL concatenation, unsafe command execution and unvalidated external input.
- Ensure files, response bodies and other resources are closed with `defer` at the correct scope.
- Prefer explicit dependencies, bounded timeouts and clear ownership of shared mutable state.
