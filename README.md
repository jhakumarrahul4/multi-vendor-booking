# BookIt — Multi-Vendor Booking Platform

A full-stack appointment booking platform where vendors can list 
services and customers can book time slots.

## Roles
- **Admin** — Approve vendors, view all bookings and revenue
- **Vendor** — Setup storefront, add services, generate slots
- **Customer** — Browse vendors, book slots, cancel bookings

## Tech Stack
- **Frontend** — HTML, CSS, Vanilla JavaScript
- **Backend** — Node.js, Express.js
- **Database** — PostgreSQL
- **Auth** — JWT, bcrypt

## Features
- Role-based authentication with JWT
- Automated slot generation from working hours
- SQL transactions to prevent double bookings
- Admin approval system for vendors

## Setup

### 1. Clone the repo
git clone https://github.com/yourusername/multi-vendor-booking.git
cd multi-vendor-booking

### 2. Install dependencies
npm install

### 3. Create .env file
PORT=5000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=booking_platform
JWT_SECRET=your_secret_key

### 4. Setup database
psql -U postgres -d booking_platform -f database/schema.sql

### 5. Run the project
npm run dev

### 6. Open in browser
http://localhost:5000