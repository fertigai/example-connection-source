# Example connection source

A minimal, complete integration source for fertig.ai. It ships one connection
type, one action preset, and one function preset.

## Repository layout

```text
.
├── integration-source.json
├── connections/
│   └── support/
│       ├── crm.json
│       └── crm.svg
├── actions/
│   └── support/
│       ├── crm_create_contact.json
│       └── crm_create_contact.js
├── functions/
│   └── support/
│       ├── crm_get_contact.json
│       └── crm_get_contact.js
└── check.mjs
```

`connections/`, `actions/`, and `functions/` are root-level siblings. The
directory below each section is an existing fertig.ai category. Partner sources
must not add `categories.json`.

## Naming

Use local, unprefixed names in this repository:

- Source slug: `example`
- Connection slug: `crm`
- Function key: `crm_get_contact`

At ingest, fertig.ai namespaces them as `example_crm` and
`example_crm_get_contact`. The function is then available to scripts as:

```js
await integrations.example_crm.get_contact(connectionPublicId, {
  contact_id: "contact_123",
})
```

Do not add the source prefix yourself. A connection-backed function key must
start with its local `requires_connection_slug` followed by `_`.

## Versions

There are three distinct version values:

- `integration-source.json` → `spec_version`: source format; currently exactly `1`.
- `integration-source.json` → `version`: immutable version of the whole source.
- Action/function JSON → `version`: revision of that preset.

For a release, assign a new source `version`. Also increment the `version` of
each changed preset so installed copies can offer an explicit update. Versions
are never applied automatically.

## Rules this example demonstrates

- Partner connections use `kind: "STANDARD"`; `OAUTH` is rejected.
- Every connection JSON has a same-named `.svg`, `.png`, `.webp`, or `.ico`.
- Action `CODE` and function `SCRIPT` presets have same-named `.js` files.
- Function presets may only require a connection shipped by the same source.
- Action presets may require a same-source or built-in connection.
- Top-level display copy is English. Optional `locales.de` values override it
  field by field; connection brand names are not localised.
- Composed slugs and keys must match `^[a-z][a-z0-9_]{0,63}$`; source slugs
  match `^[a-z][a-z0-9_]{0,15}$`.

## Check and publish

Run the dependency-free smoke check with Node.js:

```sh
node check.mjs
```

It checks every example JSON file and exercises both scripts with a mocked
`fetch`. The fertig.ai ingest validator performs the authoritative schema,
category, namespacing, icon, and script checks.

Push the release, then send its repository URL and commit or tag ref to
fertig.ai for review. Workspaces can install only reviewed versions.
