# Rust code-review context

Prioritize safety, error handling and predictable resource use.

- Flag unnecessary `unsafe` blocks and verify every unsafe invariant.
- Avoid `unwrap` and `expect` on recoverable paths; return or handle `Result` and `Option` errors.
- Look for unbounded allocation, blocking operations in async code and missing cancellation/timeouts.
- Validate untrusted input before parsing, indexing or passing it to commands/queries.
- Prefer idiomatic ownership and borrowing over needless cloning; call out concurrency risks around shared state.
