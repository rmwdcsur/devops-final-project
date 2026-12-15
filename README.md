# PowerTerm Web

PowerTerm Web is an Express/Handlebars app for tracking calls and related claims. This repository now includes automated tests, a Docker image build, and a GitHub Actions release workflow that provisions AWS infrastructure with Terraform and deploys through AWS Systems Manager (no SSH access is opened).

## Run locally

Requirements: Node.js 20+ and a MySQL 8.0 server. To run both in containers without installing either locally, use Docker Compose (below).

```powershell
npm ci
$env:DB_HOST = "127.0.0.1"
$env:DB_USER = "root"
$env:DB_PASSWORD = "your-local-password"
$env:DB_NAME = "powerterm_web_db"
$env:SESSION_SECRET = "use-a-random-secret-at-least-32-characters"
npm start
```

Open `http://localhost:4000/signin`. `GET /health` returns `{"status":"ok"}` and is used by the integration test and deployment checks. The application schema, including the `users`, `llamados`, and `llamados_reclamos` tables and both listing procedures, is in `database/schema.sql`.
For a local MySQL 8 server that uses its default authentication plugin, set `$env:DB_ALLOW_PUBLIC_KEY_RETRIEVAL = "true"` before starting Node. Only enable this for a trusted private database connection; use TLS for databases accessed over an untrusted network.
Set `$env:MOCK_DIRECTORY_API = "true"` to serve synthetic member and doctor data from the app. Leave it unset or set it to `false` to use the configured live directory API. The emergency dashboard endpoints remain separate and continue to use `API_URL`.

Initialize a local MySQL database with the project schema before using those features:

```powershell
mysql --host=127.0.0.1 --user=root --password < database/schema.sql
```

Run the unit and HTTP integration tests with:

```powershell
npm test
```

## Docker

### Start the app and MySQL together

```powershell
Copy-Item .env.example .env
# Edit .env and replace the example database passwords and session secret.
docker compose up --build -d
```

Open `http://localhost:4000/signin`. Compose starts the official `mysql:8.0` image with a persistent Docker volume, waits for its health check, and initializes an empty database from `database/schema.sql`. It enables MySQL 8 public-key retrieval only for the app's private Compose network. The member/doctor API is synthetic by default in Compose; set `MOCK_DIRECTORY_API=false` in `.env` to use the live directory API instead. MySQL is published only on localhost at port 3306 by default. `docker compose down` stops the services but preserves database data; `docker compose down --volumes` also permanently removes the database volume.

The fake directory API supports member search, member details (including category and active status), and doctor search. Its clearly synthetic fixture records are intended for demos and contain no real personal data. It does not fake the emergency dashboard API; if that external API is unreachable, the dashboard shows its emergency statistics as unavailable and the app server remains running.

Try member registrations `90001` (active, BPS PASIVOS), `90002` (active, GENERAL), and `90003` (inactive); search for doctors using `Ejemplo` or `Muestra`.

The schema mount is processed only when MySQL initializes a new data volume. For a fresh database after intentionally removing the volume, run `docker compose down --volumes` and then `docker compose up --build -d`.

### Build the app image separately

```powershell
docker build -t powerterm-web .
docker run --rm -p 4000:4000 `
  -e DB_HOST=host.docker.internal `
  -e DB_USER=root `
  -e DB_PASSWORD=your-local-password `
  -e DB_NAME=powerterm_web_db `
  -e SESSION_SECRET=use-a-random-secret-at-least-32-characters `
  powerterm-web
```

The GitHub build workflow runs tests for pull requests and pushes to `main` or `master`. On pushes it also publishes `DOCKERHUB_USERNAME/powerterm-web` to Docker Hub, tagged with the commit SHA and `latest`.

## GitHub and AWS Learner Lab release setup

1. Create a **public** Docker Hub repository named `powerterm-web` and a Docker Hub access token with permission to push.
2. Start the AWS Learner Lab and copy its temporary access key, secret key, and session token from the lab's **AWS Details** panel. Add them as GitHub repository **Actions secrets** named `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_SESSION_TOKEN`. These credentials expire; refresh all three secrets whenever the lab issues a new session. Keep the lab active while a deployment runs. Never commit or paste these credentials into source files or logs.
3. Configure these additional GitHub repository **secrets**:
   - `DOCKERHUB_USERNAME`: Docker Hub account name.
   - `DOCKERHUB_TOKEN`: Docker Hub push token.
   - `DB_PASSWORD`: a strong MySQL password.
   - `SESSION_SECRET`: a random secret of at least 32 characters.
4. Configure these GitHub repository **variables**:
   - `AWS_REGION`: deployment region.
   - `TF_STATE_BUCKET`: globally unique S3 bucket name dedicated to this project.
   - `EC2_INSTANCE_PROFILE_NAME`: the name of an **existing** Learner Lab EC2 instance profile. This is not the AWS account ID. The profile's role must allow SSM Agent management (`AmazonSSMManagedInstanceCore`) and `ssm:GetParameter` for `/${project_name}/*` (default project name: `/powerterm-web/*`).
   - `API_URL` (optional): base URL for the existing emergency dashboard API. The legacy default (`http://192.168.1.209`) is private-network-only and may not be reachable from EC2.
   - `MOCK_DIRECTORY_API` (optional): `true` uses synthetic member/doctor records (default); `false` uses the live directory endpoints at `API_URL`.
5. The Learner Lab credentials need permission to manage the S3 state bucket and DynamoDB lock table, create/update EC2 instances and security groups, manage SSM parameters and send/read SSM commands, and pass the existing instance profile to EC2. Terraform no longer creates IAM roles, because Learner Lab commonly restricts IAM creation. The workflow creates the state bucket and lock table if needed, enables S3 versioning/encryption and public-access blocks, and uses them to persist and lock Terraform state. Restrict access to this project's bucket; it contains Terraform state with sensitive values.

The **Build and publish** workflow tests changes and publishes the image on pushes to `main` or `master`. On a successful branch push, **Deploy release to AWS** applies `infra/terraform` and deploys that commit's image to EC2 using SSM; it does not deploy pull requests. This provisions billable AWS resources (EC2, storage, and a public IPv4 address); review Learner Lab limits and AWS pricing before deployment. The EC2 instance has HTTP port 80 open and no SSH ingress. The workflow summary prints the application URL; open `<URL>/signin` to verify the app and capture the required screenshot. The Docker Hub image URL is `https://hub.docker.com/r/DOCKERHUB_USERNAME/powerterm-web`.

The release provisions a MySQL container, applies `database/schema.sql` with non-destructive `CREATE TABLE IF NOT EXISTS` statements, and stores the DB password and session secret as encrypted SSM parameters. It reapplies the schema on each release so procedure definitions stay current; it does not drop application tables or existing records. The fake directory API is enabled by default for the deployment and returns synthetic member/doctor records; it does not fake emergency dashboard data. No pre-populated course data is included.

## Assignment submission links

- **Code base:** the GitHub repository URL after pushing this project.
- **Docker image:** `https://hub.docker.com/r/rmwdcsur/powerterm-web`.
- **Running EC2 app:** the `app_url` printed in the successful release workflow summary.
- **Screenshot:** capture the browser at `<app_url>/signin` after the health endpoint at `<app_url>/health` responds successfully.
