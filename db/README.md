# Chilli Commerce Database

Dedicated Postgres schema for the Choo Choo Chilli storefront.

## Local bootstrap

1. Create a database, for example:

```bash
createdb choochoo_chilli
```

2. Apply the schema:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

3. Seed the launch catalog:

```bash
psql "$DATABASE_URL" -f db/seed.sql
```

4. Re-run `db/schema.sql` whenever you add new tables or columns.

## Environment

Set `DATABASE_URL` to the dedicated Chilli Commerce database.

Do not point this app at the existing `badmintonkaki` database.

## Data captured by the storefront

- products
- catering offers
- order intents
- catering enquiries
- newsletter subscribers
