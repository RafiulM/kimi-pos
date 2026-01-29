# Kimi POS

A modern Point of Sale (POS) system built with React, TypeScript, and Express.

## Features

- **POS Interface**: Fast, intuitive checkout experience with product search and cart management
- **Product Management**: Add, edit, and organize products with categories and stock tracking
- **Order Management**: View order history with detailed receipts
- **Dashboard**: Sales analytics with charts and key metrics
- **Authentication**: Secure user authentication with role-based access
- **Responsive Design**: Works on desktop and tablet devices

## Tech Stack

### Frontend
- React 19 + TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand for state management
- React Router for navigation
- Recharts for data visualization
- Lucide React for icons

### Backend
- Express.js + TypeScript
- Drizzle ORM with SQLite (better-sqlite3)
- Better Auth for authentication
- Zod for validation

## Getting Started

### Prerequisites
- Node.js 20+
- npm or pnpm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/RafiulM/kimi-pos.git
cd kimi-pos
```

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd backend
npm install
cd ..
```

4. Set up environment variables:
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env and set your secrets
```

5. Run database migrations:
```bash
cd backend
npm run db:migrate
cd ..
```

### Development

Run both frontend and backend concurrently:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend API at `http://localhost:3001`.

### Build for Production

```bash
# Build frontend
npm run build

# Build backend
cd backend
npm run build
```

## Project Structure

```
kimi-pos/
├── src/                    # Frontend source
│   ├── features/          # Feature-based modules
│   │   ├── auth/         # Authentication
│   │   ├── dashboard/    # Dashboard/analytics
│   │   ├── orders/       # Order management
│   │   ├── pos/          # Point of sale interface
│   │   └── products/     # Product management
│   ├── shared/           # Shared components and utilities
│   └── pages/            # Route pages
├── backend/              # Backend API
│   ├── src/
│   │   ├── db/          # Database schema and migrations
│   │   ├── routes/      # API routes
│   │   ├── services/    # Business logic
│   │   └── middleware/  # Express middleware
│   └── data/            # SQLite database files
└── dist/                # Production build output
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/products` | List all products |
| POST | `/api/products` | Create product |
| GET | `/api/orders` | List orders |
| POST | `/api/orders` | Create order |

## Scripts

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript
- `npm run start` - Start production server
- `npm run db:generate` - Generate Drizzle migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio

## License

MIT
