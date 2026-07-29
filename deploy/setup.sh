#!/bin/bash
set -e

echo "=== Concrete Craft — EC2 Setup Script ==="
echo "Target: Ubuntu 22.04 LTS"
echo ""

# --- 1. System update ---
echo "[1/12] Updating system packages..."
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git build-essential unzip

# --- 2. Node.js 20 via nvm ---
echo "[2/12] Installing Node.js 20 via nvm..."
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm install 20
nvm use 20
nvm alias default 20
echo "Node version: $(node -v)"
echo "npm version: $(npm -v)"

# --- 3. PM2 ---
echo "[3/12] Installing PM2..."
npm install -g pm2

# --- 4. PostgreSQL ---
echo "[4/12] Installing PostgreSQL..."
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
echo "[5/12] Setting up PostgreSQL database..."
sudo -u postgres psql <<SQL
CREATE USER plasterbloom WITH PASSWORD 'change_this_password_in_production';
CREATE DATABASE plasterbloom OWNER plasterbloom;
GRANT ALL PRIVILEGES ON DATABASE plasterbloom TO plasterbloom;
SQL
echo "DB user 'plasterbloom' and database 'plasterbloom' created."
echo "IMPORTANT: Change the password above before running in production!"

# --- 5. Nginx ---
echo "[6/12] Installing Nginx..."
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# --- 6. App directory ---
echo "[7/12] Setting up app directory..."
sudo mkdir -p /var/www/plasterandbloom
sudo chown $USER:$USER /var/www/plasterandbloom

# --- PLACEHOLDER: Clone your repository ---
# Replace the URL below with your actual repository URL
# git clone https://github.com/YOUR_USERNAME/concrete-craft.git /var/www/plasterandbloom
# OR upload files with: scp -r ./dist ubuntu@YOUR_EC2_IP:/var/www/plasterandbloom

echo "[8/12] Please upload or clone your app to /var/www/plasterandbloom then press Enter..."
read -p "Press Enter when app files are ready..."

cd /var/www/plasterandbloom

# --- 7. Environment variables ---
echo "[9/12] Setting up environment..."
if [ ! -f .env.local ]; then
  cp .env.production.example .env.local
  echo "Created .env.local from template — EDIT THIS FILE NOW before continuing!"
  nano .env.local
fi

# --- 8. Install dependencies and build ---
echo "[10/12] Installing dependencies..."
npm ci --omit=dev

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Seeding database..."
npx prisma db seed

echo "Building Next.js app..."
npm run build

# --- 9. Nginx config ---
echo "[11/12] Configuring Nginx..."
sudo cp /var/www/plasterandbloom/deploy/nginx.conf /etc/nginx/sites-available/plasterandbloom
sudo ln -sf /etc/nginx/sites-available/plasterandbloom /etc/nginx/sites-enabled/plasterandbloom
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

# --- 10. PM2 start ---
echo "[12/12] Starting app with PM2..."
mkdir -p /var/log/pm2
pm2 start /var/www/plasterandbloom/deploy/ecosystem.config.js
pm2 save
pm2 startup | tail -1 | sudo bash

echo ""
echo "=== Setup Complete! ==="
echo "App running at: http://$(curl -s ifconfig.me)"
echo ""
echo "Next steps:"
echo "  1. Point your domain DNS to this server's IP"
echo "  2. Run: sudo apt install certbot python3-certbot-nginx"
echo "  3. Run: sudo certbot --nginx -d yourdomain.com"
echo "  4. Update NEXTAUTH_URL in .env.local to https://yourdomain.com"
echo "  5. Rebuild: npm run build && pm2 restart plaster-and-bloom"
