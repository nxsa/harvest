# Shared Core Package

## Overview

This package holds small, browser independent types and pure utilities shared by the extension and the public site. Browser APIs and user interface code belong in their own workspaces.

## Key files

| File | Owns |
|---|---|
| `package.json` | Package identity and module format |

## Conventions

- Keep exported contracts small, typed, and documented.
- Prefer pure functions and immutable values. Keep browser, storage, and network effects out of this package.
- Add a utility here only when both apps can use it without coupling their interfaces.

## Related specs

- [Extension and site architecture](../../docs/specs/0001-extension-web-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
