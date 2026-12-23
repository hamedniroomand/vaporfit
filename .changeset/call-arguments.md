---
'vaporfit': minor
---

An import match in the data can name `fewerArgumentsThan`. Then the CLI reports each call of the function with fewer arguments, at the call, and not the import. A call with a spread argument, or an import that the file never calls, is reported as `unknown`.
