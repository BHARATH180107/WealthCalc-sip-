# Wealth Calculator — Full-Stack Application

> SIP & Step-Up SIP Calculator with HDFC Mutual Fund branding.
> Built for investor education and awareness.

## Tech Stack

| Layer       | Technology           | Version |
|-------------|---------------------|---------|
| **Frontend**    | Next.js (React)      | 15.x    |
| **Runtime**     | Node.js              | 22.x    |
| **API Backend** | Express.js           | 4.x     |
| **CMS**         | Drupal (PHP)         | 10.5.x  |
| **Language**    | PHP                  | 8.1     |
| **Database**    | MySQL                | 8.x     |

## Project Structure

```
Wealth calculator/
├── Code.html                  # Original standalone version
├── README.md                  # This file
├── docker-compose.yml         # Docker services (MySQL, PHP)
├── .env.example               # Root environment template
│
├── frontend/                  # Next.js 15 (React)
│   ├── src/app/               # Next.js app directory
│   ├── src/components/        # React components
│   ├── src/lib/               # Utilities & API client
│   └── package.json
│
├── backend/                   # Node.js Express API
│   ├── server.js              # Entry point (port 4000)
│   ├── routes/                # API route handlers
│   ├── config/                # Database configuration
│   └── package.json
│
└── cms/                       # Drupal 10 CMS (PHP 8.1)
    ├── composer.json           # Drupal dependencies
    └── web/modules/custom/     # Custom Drupal module
        └── wealth_calculator/  # Content types & API
```

## Quick Start

### Prerequisites

- **Node.js 22+** — [Download](https://nodejs.org/)
- **MySQL 8+** — [Download](https://dev.mysql.com/downloads/) or use Docker
- **PHP 8.1+** — [Download](https://php.net) (for Drupal CMS)
- **Composer** — [Download](https://getcomposer.org/) (for Drupal CMS)

### 1. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:3000
```

### 2. Backend (Node.js API)

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials and API keys
npm install
npm run dev
# API at http://localhost:4000
```

### 3. CMS (Drupal) — Optional

Requires PHP 8.1+ and MySQL running.

```bash
cd cms
composer install
# Complete Drupal installation via browser at http://localhost:8080
# Enable the wealth_calculator module
# drush en wealth_calculator
```

### 4. Database (MySQL)

Using Docker (recommended for development):
```bash
docker-compose up -d mysql
```

Or create the database manually:
```sql
CREATE DATABASE wealth_calculator CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## API Endpoints

### Node.js Backend (port 4000)

| Method | Endpoint                 | Description                    |
|--------|--------------------------|--------------------------------|
| POST   | `/api/calculate/sip`     | Calculate SIP future value     |
| POST   | `/api/calculate/topup`   | Calculate Step-Up SIP          |
| POST   | `/api/ai/insight`        | Get AI-powered insight         |
| GET    | `/api/history`           | Fetch calculation history      |
| POST   | `/api/history`           | Save calculation to history    |
| GET    | `/api/health`            | Health check                   |

### Drupal CMS (port 8080)

| Method | Endpoint                                      | Description              |
|--------|-----------------------------------------------|--------------------------|
| GET    | `/jsonapi/node/educational_card`              | Educational content      |
| GET    | `/jsonapi/node/disclaimer`                    | Disclaimers              |
| GET    | `/jsonapi/node/calculator_config`             | Calculator settings      |

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js    │────►│  Node.js API │────►│    MySQL     │
│  (Port 3000) │     │  (Port 4000) │     │  (Port 3306) │
└──────────────┘     └──────────────┘     └──────────────┘
        │                                        ▲
        │            ┌──────────────┐             │
        └───────────►│  Drupal CMS  │─────────────┘
                     │  (Port 8080) │
                     └──────────────┘
```

## Environment Variables

### Frontend (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_CMS_URL=http://localhost:8080
```

### Backend (`backend/.env`)
```
PORT=4000
FRONTEND_URL=http://localhost:3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=wealth_calculator
ANTHROPIC_API_KEY=your-key-here
```

## License

For educational use only. Not SEBI-registered advice.
Co-sponsored by HDFC Mutual Fund — Investor Education & Awareness.
