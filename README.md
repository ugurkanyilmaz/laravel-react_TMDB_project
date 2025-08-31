# Laravel + React TMDB Project — Quick Start (Windows)

This guide helps you run the Laravel backend and the React frontend on a fresh machine.

## Prerequisites
- PHP 8.2+ and Composer
- Node.js 18+ and npm
- SQLite or another DB supported by Laravel (SQLite is fine for local)

## 1) Backend (Laravel)
1) Install dependencies
```powershell
composer install
```

2) Create .env and app key
```powershell
copy .env.example .env
php artisan key:generate
```

3) Sessions table (required for login via cookies)
```powershell
php artisan session:table
php artisan migrate
```

4) Optional: TMDB keys (for richer data)
- Edit `.env` and add:
```
TMDB_API_KEY=your_tmdb_v3_key
TMDB_V4_TOKEN=your_tmdb_v4_token
```

5) Start the backend
```powershell
php artisan serve
```
The API will be at http://localhost:8000

## 2) Frontend (React)
1) Install deps
```powershell
cd react
npm install
```

2) Configure API base URL
Create `react/.env.local` with:
```
VITE_API_BASE_URL=http://localhost:8000
```

3) Start dev server
```powershell
npm run dev
```
The app will be at http://localhost:3000

## 3) Using the app
- Register or login with phone + country code.
- After login you’ll be redirected to Home; session cookies are used.

## 4) Tests
- Backend (Laravel):
```powershell
php artisan test
```
- Frontend (React):
```powershell
cd react
npm test
```


Note: Backend and frontend run on different ports. Cookies and CORS are already configured for localhost:3000 → localhost:8000 in this repo.
