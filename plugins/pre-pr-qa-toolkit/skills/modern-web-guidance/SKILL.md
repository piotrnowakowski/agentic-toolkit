---
name: modern-web-guidance
description: Look up current browser-platform practices before implementing HTML, CSS, browser APIs or client-side JavaScript for a web feature. Use for UI behavior, accessibility, browser support and performance.
---

# Modern Web Guidance

Use the [GoogleChrome Modern Web Guidance CLI](https://developer.chrome.com/docs/modern-web-guidance) at the start of web implementation. It needs Node.js 22 or later. Run `npx.cmd` in Windows PowerShell if `npx` resolves to a blocked PowerShell shim.

1. Search for each browser capability that affects the implementation. Use a short, generic query about one behavior, such as “close dialog on outside click”. Keep product names, customer data and project identifiers out of search queries.
2. Retrieve guides whose descriptions match the task. Rephrase once with the relevant platform term if the first results miss. If the CLI is unavailable, use primary browser-platform documentation and state where the guidance came from.
3. Apply the relevant pattern and compatibility guidance for the user's browser targets. Check the implemented behavior and mention the guide IDs that informed the change.

```text
npx -y modern-web-guidance@latest search "close dialog on outside click"
npx -y modern-web-guidance@latest retrieve "GUIDE_ID"
```

For a broad modernization audit, run `npx -y modern-web-guidance@latest legacy-scan "./src" --json` on the requested scope. Treat its matches as leads. Read the matching guides and verify the code context before proposing a change.

The CLI and guides are maintained by the upstream project. Its [repository](https://github.com/GoogleChrome/modern-web-guidance) documents offline use and telemetry settings.
