---
description: Free skills that teach AI coding agents how to mock callouts and check what your code sent with HTTP Mock Lib.
aside: false
pageClass: ai-skills-page
---

<script setup>
import { onBeforeUnmount, onMounted } from 'vue';

onMounted(() => document.addEventListener('click', trackInstall));
onBeforeUnmount(() => document.removeEventListener('click', trackInstall));

// Sends a GA event when someone copies the install command from the page
function trackInstall(event) {
  const block = event.target.closest?.('button.copy')?.parentElement;
  const command = block?.querySelector('pre code')?.textContent ?? '';
  const library = command.match(
    /skills add beyond-the-cloud-dev\/([\w-]+)/
  )?.[1];

  if (library) window.gtag?.('event', 'copy_skill_install', { library });
}
</script>

# AI Skills

Skills are short guides for AI coding agents, such as Claude Code, Cursor, Codex and GitHub Copilot. This skill tells your agent how to mock callouts and check what your code sent.

They are free and open source (MIT), like the library.

| Skill | What it helps with | Source |
| --- | --- | --- |
| `http-mock-lib-testing` | Mocking responses, errors and retries, and checking requests | [GitHub](https://github.com/beyond-the-cloud-dev/http-mock-lib/tree/main/skills/http-mock-lib-testing) |

## Install

Run this in the root folder of your Salesforce project. You need Node.js.

```bash
npx skills add beyond-the-cloud-dev/http-mock-lib
```

The installer asks which agent you use and copies the files to the right folder.

You can also copy the folders from `skills` by hand: to `.claude/skills` for Claude Code, or to `.agents/skills` for Cursor, Codex and GitHub Copilot.

The skill does not install HTTP Mock Lib itself. For that, see [Installation](/installation).

## Try it

Ask your agent for something like this:

> Add tests for ShipmentService: a successful call, a 503 response and a timeout followed by a retry.

The agent picks the right skill on its own. You don't need to name it.

## Update

```bash
npx skills update
```

## Something wrong or missing?

Open an [issue](https://github.com/beyond-the-cloud-dev/http-mock-lib/issues) or a pull request.

Need help with your project? [Talk to us](https://beyondthecloud.dev/contact?utm_source=http-mock-lib&utm_medium=docs&utm_campaign=ai-skills).
