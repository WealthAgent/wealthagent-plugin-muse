# WealthAgent for Muse

See the [usage guide](muse/README.md) for eligibility, data sharing and
examples. Muse uses a hosted connector. The public reference includes usage examples, seven workflows and the tool guide. These files document the service and do not install a plugin in Muse.

## Validate the public files

Use Node.js 26.8.2 and Task 3.53.1. Run `task verify` in this repository.
The tests run offline without an account, network services or an adjacent
checkout. The publisher manages authentication, submission and review
separately. Keep those materials out of this repository.

## Refresh the workflows

The MCP server owns the seven skills and the tool reference. Review the
eight Markdown files before updating the export SHA-256 in `scripts/skills.mjs`.
Import only the reviewed export. Keep changes out of generated files.

```sh
task skills:sync -- /absolute/path/to/mcp-skills.json
task skills:check -- /absolute/path/to/mcp-skills.json
task verify
```

Copyright WealthAgent Inc. All rights reserved. The files and brand assets are proprietary.
