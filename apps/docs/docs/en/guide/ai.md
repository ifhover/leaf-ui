# AI & Skills

Install the Leaf UI skills so your AI assistant can retrieve the latest APIs, types and examples on demand.

## Installation

Run this in the project that uses Leaf UI:

```bash
# Desktop web components (@ifhover/leaf-ui)
npx skills add ifhover/leaf-ui --skill leaf-ui

# Mobile H5 components (@ifhover/leaf-ui-mobile)
npx skills add ifhover/leaf-ui --skill leaf-ui-mobile
```

Choose your coding agent when prompted. Codex, Claude Code, Cursor and other Agent Skills compatible tools are supported. Skills are installed in the current project by default and can be shared with your team.

You can also select an agent directly:

```bash
# Codex
npx skills add ifhover/leaf-ui --skill leaf-ui --agent codex

# Claude Code
npx skills add ifhover/leaf-ui --skill leaf-ui --agent claude-code

# Cursor
npx skills add ifhover/leaf-ui --skill leaf-ui --agent cursor
```

Add `--global` to share the skill across projects. It becomes available in a new session or your next turn.

## Usage

Install `@ifhover/leaf-ui` or `@ifhover/leaf-ui-mobile` in your application, then describe the interface you need. For example:

> Use the leaf-ui skill to build a login form with a password field, validation feedback and a submitting state.

Or for a mobile H5 screen:

> Use the leaf-ui-mobile skill to build a feedback screen with ActionBar, ImageUploader and DatePicker.

Both skills always query the latest published documentation directly rather than pinning historical version paths. In a monorepo, you can pass `--project` so the helper can also locate local TypeScript declarations for reference.

For new desktop pages or substantial layout work, the `leaf-ui` skill first queries [Interface design and composition](/en/guide/design-standards), using the library's type, weight, spacing, density and color roles before retrieving components as needed. Default numbers are references, not replacements for user theme settings. Small API or behavior fixes do not require loading the whole guide.

For desktop components with structured data, details return the original introduction, complete basic usage, API and example names. Additional examples are retrieved by index, ID or title, with multiple selections supported in one query. The helper runs on Node.js; it does not require Python or compile documentation on your computer.

## Updating and removing

```bash
npx skills update leaf-ui
npx skills update leaf-ui-mobile
npx skills remove leaf-ui
npx skills remove leaf-ui-mobile
```

Updating a skill does not upgrade your package dependencies.

## Documentation entry points

The documentation site serves only the latest release without historical version archives:

- Desktop documentation: `llm.txt`, `llms.txt` and `api/index.json` at the site root, plus Markdown links on component pages;
- Mobile documentation: `llm.txt`, `llms.txt` and `api/index.json` under `/mobile/`.

The skills and query helpers are maintained on [GitHub](https://github.com/ifhover/leaf-ui/tree/main/skills).
