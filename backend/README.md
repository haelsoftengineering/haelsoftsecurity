# Haelsoft Security enquiry service

Django 5.2 (long-term support) and PostgreSQL. It saves enquiries from the website and gives the team an admin at `/admin/`.

## Run it on your computer

Needs Python 3.12 or later and PostgreSQL 14 or later.

```sh
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # fill it in; set DJANGO_DEBUG=true and DB_SSLMODE=disable for local work
python manage.py migrate      # also creates the three roles
python manage.py createsuperuser
python manage.py runserver 8000
```

In the website's `.env.local`, set `ENQUIRY_API_URL=http://localhost:8000/api/enquiries` and the same `ENQUIRY_API_TOKEN`.

`python manage.py test` runs the checks. The database user needs permission to create a test database.

## Put it online

```sh
python manage.py migrate
python manage.py collectstatic --noinput
gunicorn config.wsgi --bind 0.0.0.0:8000
```

- Put it behind HTTPS. The proxy must set `X-Forwarded-Proto` itself and drop any value a visitor sends. `/health` is for uptime checks.
- Limit who can reach `/admin/` at the network level, for example with Cloudflare Access and a second sign-in step. The service itself has passwords and lockout, but no second step.
- Run `python manage.py send_enquiry_emails` every minute from the host's scheduler. It does nothing until `EMAIL_HOST` is set.

## Roles

| Role | Can do |
| --- | --- |
| Superuser | Everything, including users, roles and deleting an enquiry |
| Enquiry manager | See and assign all enquiries, export them, set routing rules, read the audit log |
| Sales user | See and update quote, survey and partner enquiries assigned to them |
| Support user | See and update maintenance requests assigned to them |

Give each person their own account, tick "Staff status" and choose a role. Content editor, product manager and approver roles belong to the content editor, which is not built yet.

Nobody can change what a customer wrote or edit the audit log. The log stores which fields changed, not customer details or notes.

## Routing

The first active routing rule that fits an enquiry assigns it. If none fits, it stays unassigned, and `NOTIFY_EMAILS` is told. Notification emails contain the reference and type only.

## Backup and restore

```sh
set -a; . ./.env; set +a
scripts/backup.sh /secure/folder
createdb ... restored_copy
scripts/restore.sh /secure/folder/haelsoft-....dump restored_copy
```

Schedule the backup daily, keep copies encrypted and away from the database server, and practise the restore. It was tried once during development, on test data, with matching results. Repeat it on the real host before launch.

## Still to decide

How long enquiries are kept, and who deletes them. The service keeps them until a superuser deletes them.

## Run it on Cloudflare

`wrangler.jsonc`, `worker/` and `Dockerfile` run this service in a Cloudflare Container, with one instance kept awake. It needs the Workers Paid plan and a PostgreSQL database that accepts TLS connections. Nothing is deployed yet.

1. In `wrangler.jsonc`, set `DJANGO_ALLOWED_HOSTS` and add the admin's address under `routes` as a custom domain.
2. Set each secret with `npx wrangler secret put <NAME>`: `DJANGO_SECRET_KEY`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `ENQUIRY_API_TOKEN`. The email settings from `.env.example` go in the same way. Port 465 uses TLS from the start.
3. Run `npx wrangler deploy` with Docker running. Database changes are applied each time the container starts.
4. Put `/admin` behind Cloudflare Access as a second sign-in.

Enquiry emails go out right after each enquiry, and every ten minutes the schedule retries any that failed.
