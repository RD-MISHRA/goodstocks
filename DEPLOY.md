# Deploying GoodStocks (DigitalOcean Droplet, PM2 + Nginx)

This is the live setup: the **backend runs under PM2** (plain Node), **Postgres is
installed natively**, and **Nginx** serves the built frontend and reverse-proxies
`/api` and `/socket.io` (WebSockets) to the backend on `127.0.0.1:4000`.

```
Browser ──HTTPS──> Nginx (host)
                     ├── /            → static frontend build (web root)
                     ├── /api/        → 127.0.0.1:4000  (backend, PM2)
                     └── /socket.io/  → 127.0.0.1:4000  (WebSockets)

Backend (PM2)  ──>  Postgres (localhost:5432)
```

> A Docker alternative (`docker-compose.yml` + Dockerfiles) also exists in the repo,
> but the production droplet uses the PM2 flow below.

---

## Updating an existing deployment (the usual case)

Run these on the droplet. Adjust `$APP` to your repo dir (`pm2 info <app> | grep cwd`).

```bash
# 0. identify the running app + code dir
pm2 list
APP=/opt/goodstocks          # <-- set to your actual path

# 1. pull new code
cd "$APP"
git pull origin main

# 2. backend: install deps, run any pending history backfill, restart
cd "$APP/stockarena-backend"
npm install                  # picks up new deps (e.g. pg)
npm run backfill             # safe to re-run; skips if data already present
pm2 restart <app-name> --update-env
pm2 logs <app-name> --lines 20

# 3. frontend: rebuild and publish
cd "$APP/stockarena-frontend"
npm install                  # picks up new deps (e.g. lightweight-charts)
VITE_API_URL=https://goodstocks.in VITE_WS_URL=https://goodstocks.in npm run build
sudo cp -r dist/* /var/www/goodstocks/     # <-- replace with your real web root
```

Verify: open `https://goodstocks.in`, confirm live prices tick, click a stock
(chart + Performance), click NIFTY/SENSEX (index chart).

**Find your web root** if unsure: `grep -R "root " /etc/nginx/sites-enabled/`.

---

## First-time setup on a fresh droplet

### 1. DNS
Point A-records `@` and `www` at the droplet IP. Verify: `dig +short goodstocks.in`.

### 2. Base packages
```bash
sudo apt update
sudo apt install -y postgresql nginx certbot python3-certbot-nginx git
# Node 20 (via nvm or NodeSource) and pm2:
sudo npm install -g pm2
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw --force enable
```

### 3. Postgres
```bash
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'STRONG_PASSWORD';"
sudo -u postgres createdb stockarena
```

### 4. Code + backend env
```bash
cd /opt && git clone https://github.com/RD-MISHRA/goodstocks.git
cd goodstocks/stockarena-backend
cat > .env <<'EOF'
PORT=4000
FRONTEND_URL=https://goodstocks.in
DATABASE_URL=postgres://postgres:STRONG_PASSWORD@localhost:5432/stockarena
EOF
npm install
npm run backfill                 # one-time: migrate + load ~1yr history (~27k rows)
pm2 start server.js --name goodstocks
pm2 save && pm2 startup          # run the printed command to persist across reboots
```

### 5. Frontend
```bash
cd /opt/goodstocks/stockarena-frontend
npm install
VITE_API_URL=https://goodstocks.in VITE_WS_URL=https://goodstocks.in npm run build
sudo mkdir -p /var/www/goodstocks
sudo cp -r dist/* /var/www/goodstocks/
```

### 6. Nginx + HTTPS
```bash
sudo cp deploy/nginx/goodstocks.conf /etc/nginx/sites-available/goodstocks
sudo ln -sf /etc/nginx/sites-available/goodstocks /etc/nginx/sites-enabled/goodstocks
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d goodstocks.in -d www.goodstocks.in
```

---

## Notes & troubleshooting

- **Backend env:** the process reads `stockarena-backend/.env` via dotenv. After
  editing it, `pm2 restart <app> --update-env`.
- **Live prices not updating:** your Nginx must proxy `/socket.io/` **with**
  `proxy_set_header Upgrade $http_upgrade;` and `Connection "upgrade";`. Confirm with
  `grep -E "location|proxy_pass|Upgrade" /etc/nginx/sites-enabled/*`; if the socket
  block is missing, copy it from `deploy/nginx/goodstocks.conf` and reload Nginx.
- **Charts empty / "History store unavailable":** DB unreachable or backfill not run.
  Check `pm2 logs <app>` and `psql "$DATABASE_URL" -c "SELECT count(*) FROM daily_candles;"`.
- **CORS errors:** ensure `FRONTEND_URL=https://goodstocks.in` in the backend `.env`
  and that you rebuilt the frontend with the `VITE_*` vars. The backend already
  allows the apex + www automatically.
- **Postgres auth failed on backfill:** the `postgres` role password must equal the
  one in `DATABASE_URL`; re-run `ALTER USER postgres PASSWORD '...'` to match.
- **DB backup:** `pg_dump -U postgres stockarena > backup.sql`.
