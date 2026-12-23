---
'vaporfit': minor
---

An import feature in the data can name `withImport`, so that it matches only in a file that also imports one of the names from the package, and `withOption`, so that only a call with one of the keys in an object literal at an argument matches. The CLI reports such a call at its line. When it cannot read the options of the call, it reports the call with the level `unknown`.
