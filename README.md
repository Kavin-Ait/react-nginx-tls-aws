# Secure React Deployment on AWS EC2 with Nginx, Custom Domain and SSL/TLS

A React landing page built with a Docker multi-stage build, served by Nginx on AWS EC2, reachable through a custom domain (FreeDNS) and encrypted with a Let's Encrypt certificate.

**Domain:** `production-landing.chickenkiller.com`

## Architecture

```
Browser ─> Custom domain (FreeDNS A record) ─> EC2 Elastic IP
        ─> Port 80 / 443 ─> Docker container (Nginx) ─> React build
                                   │
                /etc/letsencrypt (mounted read-only from EC2)
```

## Tech Stack

React 19, Vite, framer-motion, lucide-react, Node.js 22 (build stage), Nginx, Docker, AWS EC2, Elastic IP, FreeDNS, Let's Encrypt, Certbot

## Project Structure

```
.
├── Dockerfile
├── frontend/          # React source
└── nginx/default.conf # HTTP redirect and TLS config
```

## Docker Build

1. **Build stage** (`node:22-alpine`): install dependencies and run `npm run build`.
2. **Runtime stage** (`nginx:alpine`): copy only `dist` and the Nginx config. Ports 80 and 443 are exposed.

## Deployment Steps

### 1. EC2
Launch Ubuntu, attach an Elastic IP and set the security group:

| Port | Source | Purpose |
|---|---|---|
| 22 | My IP | SSH |
| 80 | 0.0.0.0/0 | HTTP |
| 443 | 0.0.0.0/0 | HTTPS |

### 2. Install Docker and clone
```bash
sudo apt update && sudo apt install -y docker.io git
sudo usermod -aG docker $USER   # log in again after this
git clone https://github.com/Kavin-Ait/react-nginx-tls-aws.git
cd react-nginx-tls-aws
```

### 3. DNS
In FreeDNS, create an A record pointing the hostname to the Elastic IP.
```bash
dig +short production-landing.chickenkiller.com
```

### 4. Certificate
Port 80 must be free for standalone mode.
```bash
sudo apt install -y certbot
sudo certbot certonly --standalone -d production-landing.chickenkiller.com
```

### 5. Build and run
```bash
docker build -t production-landing-page .
docker run -d --name production-landing-page \
  -p 80:80 -p 443:443 \
  -v /etc/letsencrypt:/etc/letsencrypt:ro \
  --restart unless-stopped production-landing-page
```

## Nginx Configuration

- Port 80 returns a `301` redirect to HTTPS.
- Port 443 terminates TLS using `fullchain.pem` and `privkey.pem`.
- `try_files ... /index.html` supports React client-side routing.

## Certificate Renewal

Standalone renewal needs port 80, which the container uses, so Certbot hooks stop and start it.

```bash
printf '#!/bin/bash\ndocker stop production-landing-page\n' | sudo tee /etc/letsencrypt/renewal-hooks/pre/stop-docker.sh
printf '#!/bin/bash\ndocker start production-landing-page\n' | sudo tee /etc/letsencrypt/renewal-hooks/post/start-docker.sh
sudo chmod +x /etc/letsencrypt/renewal-hooks/pre/stop-docker.sh /etc/letsencrypt/renewal-hooks/post/start-docker.sh
sudo certbot renew --dry-run
```

The site is briefly unavailable while the certificate renews.

## Verify and Troubleshoot

```bash
docker ps
docker logs production-landing-page
docker exec production-landing-page nginx -t
curl -I https://production-landing.chickenkiller.com
```
