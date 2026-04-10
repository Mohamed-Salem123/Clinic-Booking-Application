# Medical Clinic Booking Application

A full-stack TypeScript application for patients to search doctors and book appointments, and for clinics to manage their doctors, availability, and invoices.

## Project Structure

The project is divided into two main parts:

- `backend`: Node.js + Express API with TypeScript
- `frontend`: React + TypeScript web application

## Technologies Used

### Backend
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Zod for validation

### Frontend
- React
- TypeScript
- TailwindCSS
- React Router
- Zustand for state management
- React Hook Form
- Axios for API requests
- React Hot Toast for notifications

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm or yarn
- PostgreSQL database

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```
DATABASE_URL="postgresql://user:password@localhost:5432/medical_clinic"
JWT_SECRET="your-secret-key"
PORT=4000
```

4. Set up the database:
```bash
npx prisma migrate dev
```

5. Seed the database with initial data (optional):
```bash
npm run seed
```

6. Start the development server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```
REACT_APP_API_URL=http://localhost:4000/api
```

4. Start the development server:
```bash
npm start
```

## Features

### Patient Features
- Search for doctors by specialization, location, date
- View doctor profiles and reviews
- Book appointments with doctors
- Manage appointments (cancel, reschedule)
- View appointment history
- Write reviews for past appointments

### Clinic Features
- Manage doctor profiles
- Set doctor availability
- View and manage appointments
- Generate and send invoices
- View reports and analytics

## API Endpoints

### Authentication
- `POST /api/auth/login`: User login
- `POST /api/auth/register/patient`: Register as patient
- `POST /api/auth/register/clinic`: Register as clinic
- `GET /api/auth/me`: Get current user

### Doctors
- `GET /api/doctors`: List doctors with filtering
- `GET /api/doctors/:id`: Get doctor details
- `GET /api/doctors/top-rated`: Get top-rated doctors
- `GET /api/doctors/available`: Get doctors with availability on a specific date

### Bookings
- `GET /api/bookings/me`: Get user's bookings
- `POST /api/bookings`: Create a booking
- `GET /api/bookings/:id`: Get booking details
- `PATCH /api/bookings/:id/cancel`: Cancel booking

### Clinic Management
- `GET /api/clinic/doctors`: Get clinic's doctors
- `POST /api/clinic/doctors`: Add new doctor
- `PUT /api/clinic/doctors/:id`: Update doctor
- `POST /api/clinic/doctors/:id/availability`: Add availability
- `GET /api/clinic/bookings`: Get clinic's bookings
- `PATCH /api/clinic/bookings/:id/complete`: Mark booking as completed

## License

This project is licensed under the MIT License.
