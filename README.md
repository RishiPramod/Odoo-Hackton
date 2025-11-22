# StockMaster IMS

Inventory Management System built with Next.js, Express.js, TypeScript, and MongoDB.

## Tech Stack

- **Frontend**: Next.js 16.0.3, React 19, TypeScript 5.2.2, Tailwind CSS
- **Backend**: Express.js 4.18.2, Node.js 20+, TypeScript 5.2.2
- **Database**: MongoDB 6.0+
- **Package Manager**: pnpm 8.0.0

## Project Structure

```
Odoo/
├── client/          # Next.js frontend
├── server/          # Express.js backend
└── shared/          # Shared types
```

## Setup

### Prerequisites

- Node.js 20+ LTS
- pnpm 8.0.0+
- MongoDB connection string

### Installation

1. Install dependencies for client and server:

```bash
cd client && pnpm install
cd ../server && pnpm install
```

2. Set up environment variables:

**Server** (`server/.env`):
```
MONGODB_URI=mongodb+srv://...
DB_NAME=stockmaster
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
OTP_SECRET=your-otp-secret
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
PORT=5000
CLIENT_URL=http://localhost:3000
```

**Client** (`client/.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

3. Run development servers:

```bash
# Terminal 1 - Server
cd server && pnpm dev

# Terminal 2 - Client
cd client && pnpm dev
```

## Development

- Client: http://localhost:3000
- Server: http://localhost:5000

