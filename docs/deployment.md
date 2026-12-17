# Deployment of CSD Website on CCC Container

This doc details the steps to be followed to deploy the CSD Website in its current stack (frontend - NextJS, backend - Strapi CMS, database - PostgreSQL) on a container provided by CCC.
Let the username on the container be `csduser` and the domain name be `csd.nitk.ac.in`.

## Environment files

The frontend and the backend each have their own `.env` file (both are gitignored). Example templates are provided at `root/.env.example` (frontend) and `backend/.env.example` (backend).

Frontend `.env` (see `root/.env.example`):
```
NEXT_PUBLIC_STRAPI_API_URL=http://localhost:1337
NEXT_PUBLIC_TOKEN=<Strapi API token>
```

Backend `.env` (see `backend/.env.example`, plus the database/URL settings from the setup steps):
```
HOST=0.0.0.0
PORT=1337
APP_KEYS="..."
API_TOKEN_SALT=...
ADMIN_JWT_SECRET=...
TRANSFER_TOKEN_SALT=...
JWT_SECRET=...
DATABASE_URL=postgresql://postgres:<password>@localhost:5432/csdstrapidb
DATABASE_CLIENT=postgres
URL=https://csd.nitk.ac.in/strapi
```

### Changing the Strapi URL

Set `NEXT_PUBLIC_STRAPI_API_URL` in the frontend `.env` and `URL` in the backend `.env` to the Strapi base URL (for the deployed site: `https://csd.nitk.ac.in/strapi`).

### API token

`NEXT_PUBLIC_TOKEN` must contain a custom (restricted) API token, not a full-access token. Create it in the Strapi admin (Settings > API Tokens) bound to a custom role with only the permissions the frontend needs:

- `find` and `findOne` on the read collections: events, visits, blogs, articles, projects, images, research-publications, sponsors, peoples, milestones, vlabs-contribution, vlabs-lab-developed, vlabs-teams, vlabs-outreach, home-page-about-us, updates, testimonials, home-page-announcements, verified-staffs.
- `create` on contacts (the contact form posts to `/api/contacts`).

No `update` or `delete` permissions are needed.

## Connect to and setup the container
### Connect to the container via SSH
Run the command when connected to the internal NITK network.
```bash
ssh csduser@csd.nitk.ac.in
```
You will be prompted to enter a password; enter the password of the `csduser` user.

### Upgrade packages
```bash
sudo apt update
sudo apt upgrade
```
Run these commands to update and upgrade all packages on the system.

### Install git
The repository is cloned later in this doc, so git must be installed.
```bash
sudo apt install git
```

### Configure the firewall (if the container has one) - IGNORE THIS USUALLY DONE BY CCC
The container must allow SSH (port 22) and HTTP/HTTPS (ports 80 and 443) for the deployment to be reachable.
Check whether a firewall is enabled:
```bash
sudo ufw status
```
If `ufw` is not installed, install it and allow the required ports:
```bash
sudo apt install ufw
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## Install and setup NodeJS and PM2
We will be installing NodeJS via Node Version Manager ([NVM](https://github.com/nvm-sh/nvm)).
### Install NVM
Follow the instructions to install NVM from the [README](https://github.com/nvm-sh/nvm?tab=readme-ov-file#install--update-script). For the latest version as of the writing of this doc, run:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.4/install.sh | bash
```
And then run:
```bash
export NVM_DIR="$([ -z "${XDG_CONFIG_HOME-}" ] && printf %s "${HOME}/.nvm" || printf %s "${XDG_CONFIG_HOME}/nvm")"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" # This loads nvm
```

### Install NodeJS 26
The backend Strapi CMS (v5) requires NodeJS ^24 or ^26 (see the `engines` field in `backend/package.json`), so we install NodeJS 26.
```bash
nvm install 26
```
The below command can be used to change the active version of NodeJS being used:
```bash
nvm use 26
```
All the commands in this doc are assumed to run in the same shell where NVM is loaded.

### Install PM2
[PM2](https://pm2.keymetrics.io/) is a process manager used to manage NodeJS processes, such as our frontend and backend applications. Run the below command to install PM2:
```bash
npm install pm2 -g
```
If PM2 reports that the in-memory version is out-of-date, run `pm2 update`.

## Install and setup Nginx

### Install Nginx
```bash
sudo apt install nginx
```

### Modify the config file
```bash
cd /etc/nginx/sites-available
sudo nano default
```
In the file, find the `location /` block inside the main `server` block. Replace the single `location` block with the below two blocks:
```nginx
location / {
  proxy_pass http://localhost:3000/;
}

location /strapi/ {
  proxy_pass http://localhost:1337/;
}
```
This leaves the default server block proxying `/` to the frontend (port 3000) and `/strapi/` to the Strapi backend (port 1337). A server block for the domain (with the SSL certificate) is added later by certbot.

### Restart Nginx service
```bash
sudo systemctl restart nginx.service
```

## Install and setup PostgreSQL
The backend Strapi CMS uses PostgreSQL database to store the content for the website. PostgreSQL can be set up on the container using the steps below.

### Install PostgreSQL
```bash
sudo apt install postgresql postgresql-contrib
```
Ensure that the DB Engine service is started by running the below command:
```bash
sudo systemctl start postgresql.service
```
Enable the service to start on boot:
```bash
sudo systemctl enable postgresql.service
```
Confirm the service is running:
```bash
sudo systemctl status postgresql --no-pager
```

### Update the postgres user password
Run the below command to log in to the PostgreSQL shell:
```bash
sudo -u postgres psql
```
Inside the PSQL shell, run the following command to update the password of the database user, `postgres`. Replace `<postgres-password>` with a strong password of your choice.
```sql
ALTER USER postgres WITH PASSWORD '<postgres-password>';
```

### Create a DB to be used by Strapi CMS
```sql
CREATE DATABASE csdstrapidb;
```
You may now exit the PSQL Shell.
Verify the database was created:
```bash
sudo -u postgres psql -tAc "SELECT datname FROM pg_database ORDER BY 1;"
```


## Setup Backend CMS

### Clone the repository and change into backend directory
```bash
git clone https://github.com/csd-robocon-nitk/csd-website
cd ~/csd-website/backend
```

### Install dependencies
```bash
npm install
```

### Update environment variables
Create the `.env` file from the template file provided. Then open the file with nano.
```bash
cp .env.example .env
nano .env
```
Add the following lines to the environment file:
```
DATABASE_URL=postgresql://postgres:<postgres-password>@localhost:5432/csdstrapidb
DATABASE_CLIENT=postgres
URL=https://csd.nitk.ac.in/strapi
```
Replace `<postgres-password>` with the password you set in the PostgreSQL setup step.

### Build and run the Strapi CMS using PM2
```bash
npm run build
pm2 start --name strapi "npm run start"
```
You should be able to view the Strapi landing page at `https://csd.nitk.ac.in/strapi`. You will be prompted to create a new user when you first visit the admin panel. Use a strong password when creating this user. After logging in, navigate to `Settings > API Tokens` and create a new readonly token with a limited validity. Copy the token displayed on the dashboard to a safe location, to be used in the next step.

> [!TIP]
> **Restoring content from backup**
> 
> If you have the backup of an existing Strapi instance (obtained by using the Strapi export command), the data can be restored from the zip file. Copy the zip onto the container and then run `npx strapi import -f <path-to-backup-zip>` from the `backend` directory.
> 
> Uploaded files can be restored from the uploads backup (the `uploads_backup` zip) by extracting its `public/uploads` contents into the backend's `public/uploads` directory.


## Setup Frontend App

### Install dependencies
```bash
cd ~/csd-website/
npm install
```

### Update environment variables
Create the `.env` file, and open the file with nano.
```bash
touch .env
nano .env
```
Add the following lines to the environment file:
```
NEXT_PUBLIC_STRAPI_API_URL=https://csd.nitk.ac.in/strapi
NEXT_PUBLIC_TOKEN=<insert Strapi API Token here>
```

### Build and run the Frontend App using PM2
```bash
npm run build
pm2 start --name frontend "npm run start"
```
You should be able to view the website successfully running at `https://csd.nitk.ac.in/`.


## Provision SSL Certificate using `certbot`

The website is served over HTTPS, so an SSL certificate for the domain `csd.nitk.ac.in` must be provisioned.

### Verify the domain resolves to the container
Make sure the DNS record for `csd.nitk.ac.in` points to the container's IP address.
If the domain does not resolve, add an entry to `/etc/hosts` (for example, `echo "127.0.0.1 csd.nitk.ac.in" | sudo tee -a /etc/hosts`) or update the DNS records.

### Install certbot
```bash
sudo apt install certbot python3-certbot-nginx
```

### Obtain the SSL certificate
Run the below command. Certbot will update the nginx configuration to enable SSL for the domain and reload Nginx.
```bash
sudo certbot --nginx -d csd.nitk.ac.in
```
If the certificate is issued, certbot adds a server block for the domain (with the SSL listen directives and certificate paths) and the location proxies for the frontend and the Strapi backend.

### Restart Nginx service
Restart the Nginx service to make sure the new configuration is applied:
```bash
sudo systemctl restart nginx.service
```

## Verify the deployment

- Open `https://csd.nitk.ac.in` in a browser; the frontend should load.
- Open `https://csd.nitk.ac.in/strapi`; the Strapi landing page should load.
- Open `https://csd.nitk.ac.in/strapi/admin` and log in with the admin user created earlier.
- Check that the PM2 processes are running:
```bash
pm2 list
```
- Validate the nginx configuration:
```bash
sudo nginx -t
```

## Start the applications on boot

The PM2 processes were started manually above. Save the process list and register PM2 to start on boot:
```bash
pm2 save
pm2 startup
```
Follow the printed instructions to enable PM2 to start on container boot.
