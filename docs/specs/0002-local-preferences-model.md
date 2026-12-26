# 0002. Keep extension preferences local and versioned

**Date**: 2026-12-25
**Status**: In Progress

## Summary

Keep a small set of user choices in the extension's local browser storage (settings stored on the device) so they survive restarts. Store one versioned record (a saved object with a revision number) for the browser installation and keep inspected page data outside it. A typed message (a checked request between extension parts) lets extension screens read and update preferences through one local writer.

## Context

The extension reads a page only after a user action. A few repeated choices should persist between sessions, but inspected page content, site addresses, accounts, and license details do not belong in that record.

The accepted architecture already selects `browser.storage.local` for preferences, memory for current page data, and no account or backend. The extension scaffold has no preference implementation yet. This feature defines the storage contract before the Inspector and later tools consume it.

## Requirements

**User stories**:

* As a designer, I want my panel size and output choices to remain after I reopen the extension so I do not repeat setup.
* As a privacy conscious user, I want those choices saved on my device without saving the page I inspect.
* As an extension screen, I want typed preference operations and clear results when storage is unavailable.

**Acceptance criteria**:

* **AC-1**: When no preference record exists, loading preferences returns a complete version 1 object with the agreed defaults and does not write those defaults until the user changes a value.
* **AC-2**: A valid update is written immediately through the background writer. A patch preserves fields it does not name, survives extension restart, and uses the latest update for the same field.
* **AC-3**: Reset removes the stored record and returns the default object. A later load returns the same defaults. Reset is idempotent when the record is already absent and is allowed for a corrupt version 1 record.
* **AC-4**: A version 1 record with an invalid preference field returns the default for that field, keeps other valid values, and reports a nonblocking warning. Reading it does not rewrite the record.
* **AC-5**: An empty patch, unknown patch key, caller supplied `schemaVersion`, or invalid field value is rejected as a whole. It does not change stored values and returns a typed validation error.
* **AC-6**: A record with a version newer than the extension understands, or with a missing or invalid version, returns defaults for the current session, reports a warning, and remains untouched. Update and reset do not overwrite it.
* **AC-7**: Storage read, storage write, or worker message failures keep the extension usable and return a nonblocking warning. A failed read uses defaults and blocks update or reset without writing. A failed write keeps the last saved values. A missing worker does not trigger a direct write from the page context.
* **AC-8**: Open extension screens learn about changes made by another extension screen. Only this extension's own contexts can read or update preferences. The record contains no page content, page URL, account, or license data, and this feature sends no data to a server.
* **AC-9**: The built Manifest V3 extension includes the `storage` permission needed by this feature and adds no host permission for preferences.

## Options considered

### Option 1: Let each extension screen write storage directly

Each screen reads and writes the local record using the browser storage API.

**Pros**:

* Fewest components and no message protocol.
* Easy to inspect while debugging a single screen.

**Cons**:

* Concurrent patches from different screens can overwrite unrelated values.
* Validation and error handling can drift between callers.

(basis: your confirmed single record and merge behavior)

### Option 2: Use WXT storage items in each screen

Define the preference object with WXT storage helpers for typed reads, fallbacks, and version metadata.

**Pros**:

* Typed access and a built in fallback reduce repeated checks.
* Versioned migrations are available through the WXT storage helper.

**Cons**:

* The helper stores its version metadata separately, while this model already has one `schemaVersion` field.
* It does not by itself serialize writes from the different extension contexts.

(basis: installed WXT storage guidance and your confirmed in record version field)

### Option 3: Keep one local record behind a typed background writer

Extension screens send typed read, patch, and reset messages to the background worker. The worker alone reads and writes the one `browser.storage.local` record.

**Pros**:

* One writer can merge concurrent patches and validate every caller the same way.
* The chosen in record version remains the only schema version source.
* No server or new storage service is needed.

**Cons**:

* Adds a message boundary and requires the worker to return explicit errors.
* A screen cannot change preferences while the worker is unreachable.

(basis: `docs/specs/0001-extension-web-architecture/index.md`, your confirmed merge rule, and installed WXT messaging guidance)

## Decision

**Chosen option**: Option 3, one local preferences record behind a typed background writer. (basis: `docs/specs/0001-extension-web-architecture/index.md` and your confirmed merge behavior)

Use native `browser.storage.local` in the extension service worker, with `@webext-core/messaging` 4.0.2 for typed extension messages. The worker handles reads, serialized partial updates, and reset. Extension screens subscribe to local storage changes so they stay in sync. The record carries its own `schemaVersion` field.

**Implementation skills**: `wxt-browser-extensions` (`pproenca/dot-skills`, `.agents/skills/wxt-browser-extensions/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`) · `pnpm` (`antfu/skills`, `.agents/skills/pnpm/`)

## Rationale

The architecture already chooses browser local storage and rules out accounts, a backend, and page data persistence. A single record fits four small values and avoids storing host names. The background worker provides one place to validate patches and serialize writes from the popup and page overlay. (basis: `docs/specs/0001-extension-web-architecture/index.md`, `docs/scope/foundation.md`, and least privilege)

WXT's messaging helper gives the small read, update, and reset protocol typed request and response shapes. The record still owns one `schemaVersion` field, avoiding a second version source. This adds a small dependency and a message hop, but no service to operate and no page data leaves the browser. (basis: installed WXT messaging guidance, data minimization, and the inspected Design Toolkit privacy documentation)

## Feature design

**Data model sketch**:

| Entity | Key | Field | Type | Required | Default or rule |
|---|---|---|---|---|---|
| `Preferences` | `preferences` in `browser.storage.local` | `schemaVersion` | integer | yes | `1` |
| `Preferences` | same record | `panelWidthPx` | integer | yes | `360`, inclusive range `280` to `640` |
| `Preferences` | same record | `colorFormat` | enum | yes | `hex`; allowed values `hex`, `rgb`, `hsl` |
| `Preferences` | same record | `codeFormat` | enum | yes | `react`; allowed values `react`, `vue`, `html`, `tailwind` |
| `Preferences` | same record | `lastColorTool` | enum | yes | `pageColors`; allowed values `pageColors`, `pixelPicker`, `imagePalette` |

The TypeScript value shape and initial defaults are:

```typescript
interface Preferences {
  schemaVersion: 1;
  panelWidthPx: number;
  colorFormat: 'hex' | 'rgb' | 'hsl';
  codeFormat: 'react' | 'vue' | 'html' | 'tailwind';
  lastColorTool: 'pageColors' | 'pixelPicker' | 'imagePalette';
}

const DEFAULT_PREFERENCES: Preferences = {
  schemaVersion: 1,
  panelWidthPx: 360,
  colorFormat: 'hex',
  codeFormat: 'react',
  lastColorTool: 'pageColors',
};
```

There is one global record per extension installation and no relationships to users, websites, or pages. The record is absent until the first successful user change. `resetPreferences` removes the record, which restores the in memory defaults.

**State transitions**:

* Missing record to default values in memory, without writing.
* Valid version 1 record to loaded values.
* Invalid preference fields in a version 1 record to a recovered snapshot, with only invalid fields replaced by defaults and a warning.
* Newer, missing, or invalid schema version to defaults for this session, with the original record preserved and writes disabled.
* Storage or worker failure to usable defaults or the last saved snapshot, with a warning.
* Valid patch to a serialized storage write, then a confirmed saved snapshot.
* Reset to removal of the local record and the default snapshot. Reset on a missing record is idempotent. Reset is allowed for a corrupt version 1 record but not an unsupported record.

**API surface**:

| Surface | Method | Key inputs | Key outputs | Access | Key errors |
|---|---|---|---|---|---|
| `loadPreferences` | Typed message `loadPreferences` | none | `PreferencesResult` | Own extension contexts only | `storage-read-failed`, `unsupported-schema`, `worker-unavailable`, `unauthorized-context` |
| `updatePreferences` | Typed message `updatePreferences` | `{ patch: PreferencePatch }` | Saved preferences or the last saved snapshot | Own extension contexts only | `invalid-patch`, `storage-read-failed`, `storage-write-failed`, `unsupported-schema`, `worker-unavailable`, `unauthorized-context` |
| `resetPreferences` | Typed message `resetPreferences` | none | Defaults after the record is removed | Own extension contexts only | `storage-read-failed`, `storage-write-failed`, `unsupported-schema`, `worker-unavailable`, `unauthorized-context` |
| `subscribePreferences` | `browser.storage.onChanged` listener | Change callback | `PreferencesResult` | Own extension contexts only | `unsupported-schema` |

The protocol uses these types:

```typescript
type PreferencePatch = Partial<
  Pick<Preferences, 'panelWidthPx' | 'colorFormat' | 'codeFormat' | 'lastColorTool'>
>;
type PreferenceWarning = 'recovered-field';
type PreferenceError =
  | 'invalid-patch'
  | 'storage-read-failed'
  | 'storage-write-failed'
  | 'unsupported-schema'
  | 'worker-unavailable'
  | 'unauthorized-context';

type PreferencesResult =
  | { ok: true; preferences: Preferences; warning?: PreferenceWarning }
  | { ok: false; preferences: Preferences; error: Exclude<PreferenceError, 'unauthorized-context'> }
  | { ok: false; error: 'unauthorized-context' };

interface PreferencesProtocol {
  loadPreferences(): PreferencesResult;
  updatePreferences(data: { patch: PreferencePatch }): PreferencesResult;
  resetPreferences(): PreferencesResult;
}

type PreferencesListener = (result: PreferencesResult) => void;
function subscribePreferences(listener: PreferencesListener): () => void;
```

Missing storage returns `ok: true` with defaults and no write. A damaged field in a supported record returns `ok: true` with a `recovered-field` warning. Storage read failure returns defaults and `storage-read-failed`; update and reset do not mutate storage after that failure. Invalid patches return the latest usable snapshot and `invalid-patch`. Storage write or remove failure returns the pre-operation snapshot and `storage-write-failed`. A missing worker returns defaults and `worker-unavailable`. A newer, missing, or invalid schema version returns defaults and `unsupported-schema` without changing the stored record.

The protocol map names each message's response type. `sendMessage` returns `Promise<PreferencesResult>`, and a background handler may return either the result directly or a promise for it. Client wrapper functions expose that asynchronous promise to extension screens.

Every error other than `unauthorized-context` includes the usable snapshot shown above and its stable error code. An unauthorized caller receives only `unauthorized-context`, never preferences. Extension screens present storage and worker errors as nonblocking warnings rather than modals.

The supported version predicate is a plain record with an integer `schemaVersion === 1`. An integer greater than `1` is a future schema. A missing version, non-integer, zero, negative number, or malformed top level value is unsupported. Unknown fields in a version 1 object are ignored. Update patches must be nonempty and contain only the four supported setting keys; `schemaVersion` is never caller editable.

`@webext-core/messaging` exposes exactly the three operations in `PreferencesProtocol`. The worker registers no `onMessageExternal` handler and the manifest has no `externally_connectable` entry. The worker checks the browser provided sender identity against `browser.runtime.id`; missing or different identity returns `unauthorized-context`. Page `window.postMessage` is not a preference protocol. Unknown message names have no handler; the caller maps the resulting missing receiver error to `worker-unavailable`.

The background listener registers synchronously. Reads, updates, and resets use one FIFO queue ordered by message receipt. Each operation observes the result of the preceding completed operation. Each update reads the latest record, merges its patch, then writes. A later patch wins for the same field while patches to different fields are preserved. The transaction queue exists only while messages are running; `browser.storage.local` remains the durable source of truth.

The worker reads storage fresh for every operation and does not keep a cached preferences object. Reset reports success only after `browser.storage.local.remove` resolves. A missing key is a successful no op.

`subscribePreferences` ignores change events outside the `local` area and keys other than `preferences`. It normalizes `newValue` directly. A removal event returns defaults. It does not reread storage from the event handler.

**Value sourcing**:

| Action | Value produced or displayed | Source |
|---|---|---|
| Load | `schemaVersion` | `PREFERENCES_SCHEMA_VERSION`, set to `1` in this spec |
| Load | Missing record defaults | `DEFAULT_PREFERENCES` defined by this feature |
| Load | Saved preference values | `browser.storage.local` key `preferences`, after validation |
| Update | New values | The caller's explicit patch, validated against this spec |
| Update | Values omitted by the patch | Latest normalized stored record, or the defaults when no record exists |
| Reset | Default snapshot | `DEFAULT_PREFERENCES`; the storage key is removed |
| Warning or error | Status code | Browser storage result, message availability, schema version, or validation result |
| Subscribe | Changed snapshot | The local storage change event for key `preferences` |

**Key invariants**:

* The only persisted values are the four preference fields and `schemaVersion`.
* No page URL, host name, DOM content, computed style, or inspected asset is stored or transmitted.
* The extension worker is the only writer. It serializes patches, preserves fields outside a patch, and uses the latest write for the same field.
* A missing record does not cause a write. A valid user change writes the complete normalized record immediately.
* Invalid patches never write. Invalid stored fields are defaulted only in the returned snapshot until a user change.
* If a read fails, update and reset do not mutate storage because the current record cannot be safely merged or classified.
* A newer, missing, or invalid schema version is never overwritten. Update and reset return `unsupported-schema`.
* `resetPreferences` succeeds without changing storage when the key is absent. It can remove a corrupt version 1 record, but not a record with an unsupported version.
* Reads and changes stay in the local extension. There are no accounts, host permissions, network calls, or environment variables for this feature.

**Security model**:

No user authentication or authorization roles are needed. The background handler requires the browser provided sender identity to equal `browser.runtime.id`. The manifest has no `externally_connectable` entry, and the worker registers no `onMessageExternal` handler. This feature adds the architecture's `storage` permission to the built manifest and adds no host permissions. No page data or website identifier is included in messages or storage.

**Critical test scenarios**:

* Happy path: load defaults, update one field, confirm other fields remain, then load the saved values again, verifies **AC-1** and **AC-2**.
* Reset: a missing record is a no op success, a corrupt version 1 record can be removed, and the later read returns defaults, verifies **AC-3**.
* Validation: reject an invalid patch without changing storage, verifies **AC-5**.
* Recovery: normalize a corrupt version 1 field and preserve newer or unversioned records, verifies **AC-4** and **AC-6**.
* Failure: simulate read, write, remove, and worker failures; confirm the warning, unchanged storage after a failed read, and last saved value after a failed write, verifies **AC-7**.
* Cross context: update through one extension surface and observe the change in another, verifies **AC-8**.
* Permission: reject unknown message names and verify that no page context or external extension can read or update preferences, verifies **AC-8**.
* Privacy: inspect the stored object and confirm it has no page or site data, verifies **AC-8**.
* Manifest: confirm `storage` is present and no host permission is added for preferences, verifies **AC-9**.

## Build plan

* [x] Add the preference types, default values, supported schema predicate, and pure validation and recovery functions. Satisfies **AC-1**, **AC-4**, **AC-5**, and **AC-6**.
* [x] Add the `storage` permission and typed message protocol. Register the worker listener synchronously and implement the FIFO writer for read, patch, and reset operations, blocking mutations when a read fails. Satisfies **AC-2**, **AC-3**, **AC-6**, **AC-7**, and **AC-9**.
* [x] Add the extension client functions and local storage change subscription. Ensure message and storage failures return the chosen result without direct writes from a page context. Satisfies **AC-7** and **AC-8**.

## Consequences

**Positive**:

* Preferences survive browser restarts without a server or account.
* One service worker writer can merge unrelated changes and keep different extension screens in sync.
* Strict enums and defaults prevent each screen from inventing its own fallback.

**Negative / tradeoffs**:

* The message protocol and worker add more code than direct storage calls from each screen.
* A worker or storage failure can leave a screen using defaults or last saved values until access recovers.
* Global preferences cannot differ by website. Per site preferences would need a separate decision and a privacy review.

**Neutral**:

* Defaults remain in memory until a user changes a setting.
* A future schema version requires an explicit migration. An older extension preserves the newer record rather than replacing it.
* No settings screen is added here. Future tool features can expose controls through this API.

## References

**Project sources**:

* `docs/specs/0001-extension-web-architecture/index.md`, local storage and no backend decisions.
* `docs/scope/foundation.md`, local preferences model acceptance criteria.
* `apps/extension/AGENTS.md`, extension permission and data handling rules.
* `wxt-browser-extensions` guidance for storage and messaging.
* Design Toolkit privacy and permissions documentation, used as behavioral guidance.

**Practices & standards**:

* Data minimization and least privilege.
* Versioned schema migration with explicit compatibility behavior.
* Typed extension messaging and synchronous background listener registration.
