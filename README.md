Production React Landing Page – AWS Deployment Documentation

1. Project Overview

This project deploys a production-ready React landing page using Docker, NGINX, AWS EC2, FreeDNS, and Let's Encrypt SSL.

Final Flow: React → Vite → Docker Multi-Stage Build → NGINX → AWS EC2 → Elastic IP → FreeDNS → HTTPS/SSL → Production Website

2. Technologies Used

React + Vite

Node.js 22 Alpine

Docker

NGINX

AWS EC2 + Elastic IP

FreeDNS

Let's Encrypt + Certbot

GitHub + SSH

3. Project Structure

production-landing-page/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
├── nginx/
│   └── default.conf
├── Dockerfile
└── ...

4. React Application Setup

React was created using Vite:

npm create vite@latest frontend -- --template react
npm install framer-motion lucide-react

framer-motion is used for animations and lucide-react for icons.

5. Production Dockerfile

FROM node:22-alpine AS build

WORKDIR /app

COPY frontend/package*.json ./

RUN npm install

COPY frontend/ .

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
EXPOSE 443

CMD ["nginx", "-g", "daemon off;"]

Dockerfile Flow

Node 22 Alpine is used for the React build.

Dependencies are installed.

React source is copied.

npm run build creates dist.

Final image uses lightweight NGINX Alpine.

Production files are copied to NGINX.

NGINX config is copied.

Ports 80 and 443 are exposed.

Why Multi-Stage?

Node is required only for building. The final runtime image contains the production React files and NGINX only.

6. Local Docker Testing

docker build -t production-landing-page .
docker run -d --name production-landing-page -p 8080:80 production-landing-page

Test:

http://localhost:8080

7. GitHub

The project was pushed to the private GitHub repository production-landing-page. SSH authentication was used instead of a personal access token.

8. AWS EC2

An Ubuntu EC2 instance was created and an Elastic IP was attached.

Security Group:

Port

Protocol

Source

Purpose

22

TCP

My IP

SSH/PuTTY

80

TCP

0.0.0.0/0

HTTP

443

TCP

0.0.0.0/0

HTTPS

NGINX runs inside Docker, so NGINX was not installed directly on the EC2 host.

9. Docker Installation on EC2

sudo apt update
sudo apt install -y docker.io
docker --version
sudo usermod -aG docker $USER

Logout and reconnect, then:

docker ps

10. GitHub SSH Setup on EC2

ssh-keygen -t ed25519 -C "production-landing-page"
cat ~/.ssh/id_ed25519.pub
ssh -T git@github.com

The public key was added to GitHub → Settings → SSH and GPG keys.

11. Clone Repository

git clone git@github.com:Kavin-Ait/production-landing-page.git
cd production-landing-page
ls -la

12. Production Deployment

docker build -t production-landing-page .
docker run -d --name production-landing-page -p 80:80 --restart unless-stopped production-landing-page

The site was verified using the EC2 Elastic IP.

13. FreeDNS

FreeDNS hostname created:

production-landing.chickenkiller.com

A record:

production-landing.chickenkiller.com → EC2 Elastic IP

Verify:

dig +short production-landing.chickenkiller.com

HTTP access was verified.

14. SSL Certificate with Certbot

Stop the Docker container because standalone Certbot needs port 80:

docker stop production-landing-page

Install Certbot:

sudo apt update
sudo apt install -y certbot
certbot --version

Generate certificate:

sudo certbot certonly --standalone -d production-landing.chickenkiller.com

Certificates are stored under:

/etc/letsencrypt/live/production-landing.chickenkiller.com/

Important files:

fullchain.pem → certificate chain

privkey.pem → private key

15. NGINX SSL Configuration

File:

nginx/default.conf

server {
    listen 80;
    server_name production-landing.chickenkiller.com;

    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name production-landing.chickenkiller.com;

    ssl_certificate /etc/letsencrypt/live/production-landing.chickenkiller.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/production-landing.chickenkiller.com/privkey.pem;

    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

Meaning

Port 80 accepts HTTP.

301 redirects HTTP to HTTPS.

Port 443 accepts HTTPS.

ssl_certificate and ssl_certificate_key configure TLS.

root points to React production files.

try_files ... /index.html supports React SPA routing.

16. Docker Volume Mount for SSL

Certificates remain on the EC2 host and are mounted into the container:

-v /etc/letsencrypt:/etc/letsencrypt:ro

Volume mount meaning: a host folder is connected/attached to a folder inside the container.

EC2 Host                         Docker Container
/etc/letsencrypt  ───────────→  /etc/letsencrypt

:ro means Read Only. The container can read the certificates but cannot modify them.

17. Final Docker Run

docker build -t production-landing-page .
docker rm production-landing-page

docker run -d   --name production-landing-page   -p 80:80   -p 443:443   -v /etc/letsencrypt:/etc/letsencrypt:ro   --restart unless-stopped   production-landing-page

Verify:

docker ps

Expected:

0.0.0.0:80->80/tcp
0.0.0.0:443->443/tcp

18. Final HTTPS Flow

Browser
  ↓
production-landing.chickenkiller.com
  ↓
FreeDNS
  ↓
EC2 Elastic IP
  ↓
Port 80 / 443
  ↓
Docker Container
  ↓
NGINX
  ↓
SSL Certificate
  ↓
React Production Build
  ↓
Website

Final URL:

https://production-landing.chickenkiller.com

19. Checking NGINX Inside Docker

docker ps
docker exec -it production-landing-page sh
which nginx
nginx -v
cat /etc/nginx/conf.d/default.conf
ls /usr/share/nginx/html
exit

20. CMD Explanation

CMD ["nginx", "-g", "daemon off;"]

nginx → starts NGINX.

-g → passes a global NGINX directive.

daemon off; → keeps NGINX in the foreground so the Docker container stays running.

21. SSL Renewal Problem

Initial test:

sudo certbot renew --dry-run

failed because port 80 was already occupied by the Docker NGINX container.

Error:

Could not bind TCP port 80 because it is already in use

22. Renewal Pre-Hook

Create:

sudo mkdir -p /etc/letsencrypt/renewal-hooks/pre
sudo nano /etc/letsencrypt/renewal-hooks/pre/stop-docker.sh

Content:

#!/bin/bash
docker stop production-landing-page

Permission:

sudo chmod +x /etc/letsencrypt/renewal-hooks/pre/stop-docker.sh

23. Renewal Post-Hook

Create:

sudo mkdir -p /etc/letsencrypt/renewal-hooks/post
sudo nano /etc/letsencrypt/renewal-hooks/post/start-docker.sh

Content:

#!/bin/bash
docker start production-landing-page

Permission:

sudo chmod +x /etc/letsencrypt/renewal-hooks/post/start-docker.sh

24. Renewal Test

sudo certbot renew --dry-run

The dry-run succeeded.

Renewal flow:

Certbot Renewal
      ↓
Stop Docker NGINX
      ↓
Port 80 Available
      ↓
Let's Encrypt Validation
      ↓
Certificate Renewal
      ↓
Start Docker NGINX

--dry-run tests the renewal process without replacing the live certificate.

25. Important Paths

Project:
~/production-landing-page

NGINX config:
~/production-landing-page/nginx/default.conf

Let's Encrypt:
 /etc/letsencrypt/live/production-landing.chickenkiller.com/

Certificate:
 /etc/letsencrypt/live/production-landing.chickenkiller.com/fullchain.pem

Private key:
 /etc/letsencrypt/live/production-landing.chickenkiller.com/privkey.pem

26. Useful Docker Commands

docker ps
docker ps -a
docker logs production-landing-page
docker stop production-landing-page
docker start production-landing-page
docker restart production-landing-page
docker rm production-landing-page
docker images

27. Complete Task Summary

Created React landing page using Vite.

Created Docker multi-stage production build.

Tested the application locally with Docker.

Pushed code to private GitHub.

Created AWS EC2 and attached Elastic IP.

Configured Security Group for SSH, HTTP and HTTPS.

Installed Docker on EC2.

Configured GitHub SSH and cloned the private repository.

Built and deployed the Docker container.

Created FreeDNS hostname and A record.

Installed Certbot and generated Let's Encrypt SSL.

Configured NGINX for HTTP → HTTPS.

Mounted SSL certificates into Docker as read-only.

Verified HTTPS production access.

Fixed SSL renewal port 80 conflict using Certbot pre/post hooks.

Verified renewal using certbot renew --dry-run.

28. Final Architecture

                    Internet
                       │
                       ▼
          production-landing.chickenkiller.com
                       │
                    FreeDNS
                       │
                       ▼
                AWS Elastic IP
                       │
                       ▼
                      EC2
                       │
                 Docker Engine
                       │
                       ▼
            ┌─────────────────────┐
            │    NGINX Container  │
            │                     │
            │  80 → HTTPS         │
            │  443 → SSL          │
            │  React Static Files │
            └──────────┬──────────┘
                       │
                       ▼
                 React Website

29. Final Result

The React landing page is successfully deployed as a production Docker container on AWS EC2.

It is:

Containerized with Docker

Served by NGINX

Accessible through FreeDNS

Protected with Let's Encrypt SSL

Available through HTTPS

Configured for certificate renewal

Configured with Docker restart policy

Tested locally before production

Final URL: https://production-landing.chickenkiller.com
