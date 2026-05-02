# 🏥 MediCare — Hospital Management System

A full-stack, production-ready Hospital Management System built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

---

## ✅ Features Implemented

### 🔐 Authentication & Security
- JWT-based authentication with 7-day token expiry
- Role-based access control (Patient / Doctor / Admin)
- Password hashing with bcrypt
- Protected routes on both frontend and backend

### 👤 Patient Portal
- Registration & profile management (age, gender, blood group, address)
- Search & filter doctors by name or specialization
- Online appointment booking with date/time slot selection
- View, track & cancel appointments
- View prescriptions (expandable, detailed)
- View & pay bills (mock payment with UPI / Card / Cash / Mock)
- Upload and manage medical reports (PDF, images, docs)
- Medical history tracking

### 🩺 Doctor Hub
- View today's schedule and upcoming appointments
- Confirm, complete, or decline appointment requests
- Add detailed prescriptions (medicines, dosage, frequency, follow-up)
- Auto-completes appointment when prescription is submitted
- View all issued prescriptions
- Update availability by day & working hours
- Update profile (specialization, fee, bio, qualifications)

### ⚙️ Admin Panel
- Dashboard with live stats and charts (Recharts)
  - Total patients, doctors, appointments, revenue
  - Appointment trend bar chart (6 months)
  - Status breakdown pie chart
- Manage all users with search & role filters
- Delete users (non-admin)
- Manage all appointments with status updates & pagination
- Manage billing — view all invoices, filter by payment status

### 💳 Billing
- Auto-generated on appointment completion (consultation fee + 5% tax)
- Unique invoice numbers (INV-timestamp-sequence)
- Mock payment processing (UPI / Card / Cash)
- Payment date & method tracking

### 📁 Medical Reports (File Upload)
- Upload PDFs, images, Word docs (up to 10MB)
- Per-patient storage with descriptions
- View/download files via static route

---

## 🏗️ Architecture

```
Frontend (React.js + TailwindCSS)
         ↓  API Requests (Axios)
Backend (Node.js + Express.js)
         ↓  Mongoose Queries
Database (MongoDB)
```

### Three-Tier Structure:
- **Frontend**: Patient Portal, Doctor Hub, Admin Panel, Appointment Booking
- **Backend**: Auth, Appointment Management, Patient Records, Billing & Prescriptions
- **Database**: MongoDB with 6 collections

---

## 🗄️ Database Schema

| Collection    | Key Fields |
|---------------|-----------|
| Users         | username, email, password (hashed), role |
| Patients      | userId, age, gender, bloodGroup, medicalHistory[], medicalReports[] |
| Doctors       | userId, specialization, availability[], consultationFee |
| Appointments  | patientId, doctorId, appointmentDate, timeSlot, status |
| Prescriptions | patientId, doctorId, appointmentId, medicines[], diagnosis |
| Billing       | patientId, appointmentId, amount, paymentStatus, invoiceNumber |

---

## 📁 Project Structure

```
hms/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── patientController.js
│   │   ├── doctorController.js
│   │   ├── appointmentController.js
│   │   ├── prescriptionController.js
│   │   ├── billingController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js                # JWT protect + authorize
│   │   ├── errorHandler.js
│   │   └── upload.js              # Multer config
│   ├── models/
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Doctor.js
│   │   ├── Appointment.js
│   │   ├── Prescription.js
│   │   └── Billing.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── patients.js
│   │   ├── doctors.js
│   │   ├── appointments.js
│   │   ├── prescriptions.js
│   │   ├── billing.js
│   │   └── admin.js
│   ├── uploads/                   # Uploaded medical reports
│   ├── server.js                  # Entry point
│   ├── seed.js                    # Demo data seeder
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       ├── Layout.jsx     # Sidebar navigation
    │   │       └── StatCard.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── Login.jsx
    │   │   │   └── Register.jsx
    │   │   ├── patient/
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── FindDoctors.jsx
    │   │   │   ├── BookAppointment.jsx
    │   │   │   ├── MyAppointments.jsx
    │   │   │   ├── MyPrescriptions.jsx
    │   │   │   ├── MyBills.jsx
    │   │   │   ├── MedicalReports.jsx
    │   │   │   └── Profile.jsx
    │   │   ├── doctor/
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── Appointments.jsx
    │   │   │   ├── AddPrescription.jsx
    │   │   │   ├── Prescriptions.jsx
    │   │   │   └── Profile.jsx
    │   │   └── admin/
    │   │       ├── Dashboard.jsx
    │   │       ├── ManageUsers.jsx
    │   │       ├── ManageAppointments.jsx
    │   │       └── ManageBilling.jsx
    │   ├── services/
    │   │   └── api.js             # Axios + all service functions
    │   ├── App.jsx                # Routes
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas URI)
- npm or yarn

---

### 1. Clone / Extract the project

```bash
cd hms
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy env file and configure
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/hms
JWT_SECRET=change_this_to_a_random_strong_secret
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Create the uploads directory:
```bash
mkdir uploads
```

Seed demo data (optional but recommended):
```bash
node seed.js
```

Start the backend:
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Backend runs on: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs on: `http://localhost:3000`

> The frontend proxies API requests to `http://localhost:5000` via the `"proxy"` field in `package.json`.

---

## 🔑 Demo Credentials

| Role    | Email                | Password |
|---------|---------------------|----------|
| Admin   | admin@demo.com      | demo123  |
| Doctor  | doctor@demo.com     | demo123  |
| Patient | patient@demo.com    | demo123  |

---

## 🔌 API Reference

### Auth
| Method | Endpoint             | Access  | Description |
|--------|---------------------|---------|-------------|
| POST   | /api/auth/register  | Public  | Register user |
| POST   | /api/auth/login     | Public  | Login & get token |
| GET    | /api/auth/me        | Private | Get current user |

### Patients
| Method | Endpoint                  | Access         |
|--------|--------------------------|----------------|
| GET    | /api/patients/profile    | Patient        |
| PUT    | /api/patients/profile    | Patient        |
| POST   | /api/patients/reports    | Patient        |
| GET    | /api/patients/reports    | Patient        |
| POST   | /api/patients/history    | Patient        |
| GET    | /api/patients            | Admin          |
| GET    | /api/patients/:id        | Doctor, Admin  |

### Doctors
| Method | Endpoint                        | Access  |
|--------|---------------------------------|---------|
| GET    | /api/doctors/specializations    | Public  |
| GET    | /api/doctors                    | Private |
| GET    | /api/doctors/:id                | Private |
| GET    | /api/doctors/profile            | Doctor  |
| PUT    | /api/doctors/profile            | Doctor  |
| PUT    | /api/doctors/availability       | Doctor  |
| PUT    | /api/doctors/:id/status         | Admin   |

### Appointments
| Method | Endpoint                       | Access         |
|--------|-------------------------------|----------------|
| POST   | /api/appointments              | Patient        |
| GET    | /api/appointments/my           | Patient        |
| GET    | /api/appointments/doctor       | Doctor         |
| GET    | /api/appointments              | Admin          |
| PUT    | /api/appointments/:id/status   | Doctor, Admin  |
| PUT    | /api/appointments/:id/cancel   | Patient        |

### Prescriptions
| Method | Endpoint                       | Access  |
|--------|-------------------------------|---------|
| POST   | /api/prescriptions             | Doctor  |
| GET    | /api/prescriptions/my          | Patient |
| GET    | /api/prescriptions/doctor      | Doctor  |
| GET    | /api/prescriptions/:id         | Private |

### Billing
| Method | Endpoint               | Access  |
|--------|------------------------|---------|
| GET    | /api/billing/my        | Patient |
| PUT    | /api/billing/:id/pay   | Patient |
| GET    | /api/billing           | Admin   |
| POST   | /api/billing           | Admin   |

### Admin
| Method | Endpoint               | Access |
|--------|------------------------|--------|
| GET    | /api/admin/stats       | Admin  |
| GET    | /api/admin/users       | Admin  |
| DELETE | /api/admin/users/:id   | Admin  |

---

## 📦 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables in the platform dashboard
2. Update `MONGO_URI` to MongoDB Atlas connection string
3. Set `NODE_ENV=production`
4. Deploy from Git or CLI

### Frontend (Vercel / Netlify)
1. Update `package.json` proxy or set `REACT_APP_API_URL` env variable
2. Update `api.js` baseURL: `process.env.REACT_APP_API_URL || '/api'`
3. Deploy `frontend/` folder

### MongoDB Atlas (Free Tier)
1. Create cluster at cloud.mongodb.com
2. Whitelist IP (0.0.0.0/0 for cloud deployments)
3. Get connection string → set as `MONGO_URI`

---

## 🛡️ Security Features
- JWT token authentication with expiry
- bcrypt password hashing (salt rounds: 12)
- Role-based access control on all routes
- Input validation via Mongoose schemas
- CORS configured for frontend origin
- Error messages don't expose internals

---

## 📄 License
MIT — Free to use for personal and commercial projects.
