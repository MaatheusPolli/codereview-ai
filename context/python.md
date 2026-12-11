# Python code-review context

Prioritize correctness, security and maintainability in Python code.

- Flag `eval`, `exec`, unsafe deserialization (especially `pickle`) and shell commands built with user data.
- Flag broad `except:` blocks that hide failures; preserve exception context and handle specific exceptions.
- Look for mutable default arguments, resource leaks and blocking work inside async functions.
- Prefer parameterized database queries and validate untrusted input.
- Consider typing, clear error handling, and idiomatic `with` blocks for resources.
