# Concrete Craft

Handcrafted gypsum decoration pieces — flower vases, keychains, wall hangings, and candle holders.
Full-stack e-commerce built with Next.js 14, PostgreSQL, and deployed on AWS EC2.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS v4, Framer Motion |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js v4 (credentials) |
| Images | Cloudinary |
| Email | Nodemailer + Gmail SMTP |
| State | Zustand |
| Process | PM2 |
| Proxy | Nginx |
| Hosting | AWS EC2 (Ubuntu 22.04) |

---

## Local Development Setup

### Prerequisites

- Node.js 20+
- PostgreSQL running locally
- Python 3.x (for the ui-ux-pro-max skill)

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your actual values:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/concreteraft
NEXTAUTH_SECRET=your-random-32-char-secret
NEXTAUTH_URL=http://localhost:3000
ADMIN_EMAIL=admin@plasterandbloom.com
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-key
CLOUDINARY_API_SECRET=your-secret
GMAIL_USER=your@gmail.com
GMAIL_PASS=your-app-password
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
```

### 3. Set up the database

```bash
# Create the database first in psql
createdb concreteraft

# Run migrations
npx prisma migrate dev --name init

# Seed sample data (8 products + 1 admin account)
npx prisma db seed
```

Admin credentials after seed:
- Email: `admin@plasterandbloom.com`
- Password: `admin123`

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## EC2 Deployment (Step by Step)

### Prerequisites on your local machine

- AWS EC2 instance running Ubuntu 22.04 LTS
- SSH access to the instance
- Domain name (optional, needed for SSL)

### Step 1 — Connect to EC2

```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

### Step 2 — Upload the app

```bash
# From your local machine
scp -r . ubuntu@YOUR_EC2_IP:/var/www/plasterandbloom
```

### Step 3 — Run setup script

```bash
# On the EC2 instance
cd /var/www/plasterandbloom
chmod +x deploy/setup.sh
./deploy/setup.sh
```

The script will:
- Install Node.js 20 (via nvm), PM2, PostgreSQL, Nginx
- Create the database and user
- Install app dependencies
- Run Prisma migrations and seed
- Build the Next.js app
- Configure Nginx reverse proxy
- Start the app with PM2
- Enable PM2 to restart on reboot

### Step 4 — Verify

```bash
# Check PM2 process
pm2 status

# Check logs
pm2 logs plaster-and-bloom

# Test health endpoint
curl http://localhost:3000/api/health
```

---

## How to Update the App on EC2

```bash
ssh ubuntu@YOUR_EC2_IP

cd /var/www/plasterandbloom

# Pull latest code (if using git)
git pull origin main

# Or re-upload files via scp

# Install any new deps
npm ci --omit=dev

# Run any new migrations
npx prisma migrate deploy

# Rebuild
npm run build

# Restart PM2
pm2 restart plaster-and-bloom

# Verify
pm2 status
curl http://localhost:3000/api/health
```

---

## How to Add SSL with Certbot

After pointing your domain's DNS A record to the EC2 IP:

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate (replace with your domain)
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Update NEXTAUTH_URL in .env.local
nano /var/www/plasterandbloom/.env.local
# Change: NEXTAUTH_URL=https://yourdomain.com

# Rebuild and restart
cd /var/www/plasterandbloom
npm run build
pm2 restart plaster-and-bloom
```

Certbot auto-renews certificates via cron — no manual renewal needed.

---

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Random 32+ char string for JWT signing |
| `NEXTAUTH_URL` | Full URL of the app (e.g. https://yourdomain.com) |
| `ADMIN_EMAIL` | Recipient for new order notifications |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `GMAIL_USER` | Gmail address for sending emails |
| `GMAIL_PASS` | Gmail App Password (not your account password) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Same as CLOUDINARY_CLOUD_NAME (client-side) |

### Getting a Gmail App Password

1. Enable 2FA on your Google account
2. Go to Google Account → Security → App Passwords
3. Create a new App Password for "Mail"
4. Use that 16-character code as `GMAIL_PASS`

---

## Admin Access

- URL: `/admin/login`
- After seeding: `admin@plasterandbloom.com` / `admin123`
- Change the password in the database after first login

---

## Project Structure

```
src/
  app/                    # Next.js App Router pages + API routes
    api/
      products/           # Public product endpoints
      orders/             # Order creation
      admin/              # Protected admin endpoints
      auth/               # NextAuth handler
      health/             # EC2 health check
  components/
    ui/                   # Button, Badge, Input, Modal, Spinner
    layout/               # Navbar, Footer, CartDrawer, WhatsApp button
    home/                 # Hero, FeaturedProducts, About, Categories, Testimonials
    products/             # ProductCard, ProductGrid, ProductFilter, Skeleton
  store/
    cartStore.ts          # Zustand cart state

lib/
  prisma.ts               # Prisma client singleton
  auth.ts                 # NextAuth config
  email.ts                # Nodemailer email templates
  cloudinary.ts           # Cloudinary upload helpers

prisma/
  schema.prisma           # Database schema
  seed.ts                 # Sample data + admin user

deploy/
  setup.sh                # Full EC2 setup script
  ecosystem.config.js     # PM2 config
  nginx.conf              # Nginx reverse proxy config
```
