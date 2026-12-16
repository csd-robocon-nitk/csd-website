# Strapi Commands

All commands below are run from the `backend` directory.

## Development

- `npx strapi develop` — start Strapi in development mode (autoReload enabled).
- `npx strapi start` — start the built Strapi application (production mode).
- `npx strapi build` — build the admin panel.
- `npx strapi version` — print the Strapi version.

## Export / Import

- `npx strapi export --file <name>` — export all data (content, files, config) to `<name>.tar.gz`.
- `npx strapi export --only content --file <name>` — export only content (entities and links).
- `npx strapi export --only files --file <name>` — export only upload files.
- `npx strapi import -f <path-to-backup>` — import data from a backup file (e.g., `<name>.tar.gz`).
- `npx strapi import -f <path-to-backup> --only content` — import only content.
- `npx strapi import -f <path-to-backup> --only files` — import only upload files.

`--only` and `--exclude` accept the data types: `content`, `files`, and `config`.
