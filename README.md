# Example connection source

A minimal, complete integration source for fertig.ai. It ships one connection
type and two function presets: a tool and a post-conversation function.

## Repository layout

```text
.
├── integration-source.json
├── connections/
│   └── support/
│       ├── crm.json
│       └── crm.svg
├── functions/
│   └── support/
│       ├── crm_get_contact.json
│       ├── crm_get_contact.js
│       ├── crm_create_contact.json
│       └── crm_create_contact.js
└── check.mjs
```

`connections/` and `functions/` are root-level siblings. The directory below
each section is an existing fertig.ai category. Partner sources must not add
`categories.json`.

There is no `actions/` section any more: a source that ships one is rejected.
What used to be an action preset is now a function preset with
`"type": "post_conversation"`.

## Function types

Every function preset must set `type`. A preset without it, or with any other
value, is rejected at publish. The type decides where a function made from the
preset can be used:

| `type` | Where it can be used |
| - | - |
| `tool` | Agent tool calls (voice and chat), workflow nodes and agentic workers. |
| `pre_conversation` | A branch's pre-conversation functions, which run before the conversation starts. |
| `post_conversation` | A branch's post-conversation functions, which run after post-call analysis. |
| `general` | Mail hooks, task triggers, schedules, standalone keys, and targets of `functions.invoke`, `functions.schedule` and the `call_function` workflow node. |

Each picker only offers functions of its type, so a function can't be attached
to a slot its type doesn't fit.

Every type returns the same envelope from `run(ctx)`:
`{ status: <integer 100-599>, data }`. What `ctx` holds depends on the type:

- `tool`: `params`, the connection, and the conversation and agent ids. On a
  2xx status, `data` is passed to the LLM.
- `pre_conversation`: `params`, the connection, and the channel, direction and
  caller and called numbers. `data` is the pre-conversation output.
- `post_conversation`: `params`, the connection, and the `conversation`,
  `transcript`, `summary`, `classification`, `variables` and `workspace`.
  `data` is kept in the run history; a non-2xx status marks the run as failed.
- `general`: `params`, the connection, and an `event` describing what
  triggered it.

### Families

`family` is optional. It groups the type variants of one integration step, so
the catalogue shows the step once with a chip per type, and each picker offers
only the variant that fits it. Every variant is its own preset, with its own
`key`, `type`, `version`, script and parameters; variants of one step share the
same `family` value. This example ships one variant, the post-conversation
`crm_create_contact`, in family `crm_create_contact`; a tool variant added
later would get its own key, such as `crm_create_contact_tool`, and set the
same family.

## Naming

Use local, unprefixed names in this repository:

- Source slug: `example`
- Connection slug: `crm`
- Function keys: `crm_get_contact`, `crm_create_contact`

At ingest, fertig.ai namespaces them as `example_crm`, `example_crm_get_contact`
and `example_crm_create_contact`. The tool is then available to scripts as:

```js
await integrations.example_crm.get_contact(connectionPublicId, {
  contact_id: "contact_123",
})
```

Do not add the source prefix yourself. A connection-backed function key must
start with its local `requires_connection_slug` followed by `_`. `family` is
not namespaced.

## Versions

There are three distinct version values:

- `integration-source.json` → `spec_version`: source format; currently exactly `1`.
- `integration-source.json` → `version`: immutable version of the whole source.
- Function JSON → `version`: revision of that preset.

For a release, assign a new source `version`. Also increment the `version` of
each changed preset so installed copies can offer an explicit update. Versions
are never applied automatically.

## Rules this example demonstrates

- Partner connections use `kind: "STANDARD"`; `OAUTH` is rejected.
- Every connection JSON has a same-named `.svg`, `.png`, `.webp`, or `.ico`.
- Function presets use `style: "SCRIPT"` and have same-named `.js` files.
- Every function preset sets `type`, and optionally `family`.
- A function preset's `requires_connection_slug` must name a connection shipped
  by the same source.
- Top-level display copy is English. Optional `locales.de` values override it
  field by field; connection brand names are not localised.
- Composed slugs and keys must match `^[a-z][a-z0-9_]{0,63}$`; source slugs
  match `^[a-z][a-z0-9_]{0,15}$`.

## Check and publish

Run the dependency-free smoke check with Node.js:

```sh
node check.mjs
```

It checks every example JSON file, including each preset's `type`, and
exercises both scripts with a mocked `fetch` that returns what the fertig.ai
script runtime returns: a plain object with `status`, `ok`, `statusText`,
`headers` and `body`, which is always text. There is no `response.json()` or
`response.text()`. On a network failure `fetch` does not throw: `status` is `0`
and `error` holds the reason.

The fertig.ai ingest validator performs the authoritative schema, category,
namespacing, icon, and script checks. It does not run the scripts.

Push the release, then send its repository URL and commit or tag ref to
fertig.ai for review. Workspaces can install only reviewed versions.
