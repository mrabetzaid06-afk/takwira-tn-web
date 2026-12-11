# ⚽ Takwira TN – Football Field Booking Platform

**Takwira TN** is a modern web platform designed to simplify football field reservations in Tunisia. It connects football players with field owners, making it easier to discover available pitches, book time slots, and manage reservations online.

## 🚀 Features

### 👤 For Players
- Browse football fields across Tunisia.
- Search and filter fields by location, price, and availability.
- View detailed field information, photos, and facilities.
- Book football fields by selecting a date and time slot.
- Track reservation status in real time.
- View reservation history.

### 🏟️ For Field Owners
- Dedicated owner dashboard.
- Add, edit, and manage football fields.
- Receive reservation requests instantly.
- Accept or reject booking requests.
- Manage field availability and schedules.
- Track reservations and booking statistics.

### 🔄 Real-Time Reservation System
- Shared reservation management between customers and owners.
- Automatic reservation status updates.
- Persistent reservation storage.
- Prevention of double bookings.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| TypeScript | Type safety |
| Vite | Development and build tool |
| Tailwind CSS | Styling |
| Firebase Authentication | User authentication |
| Firebase Firestore | Database and real-time synchronization |
| React Router | Navigation |
| Lucide React | Icons |
| Vercel | Deployment |

## 📂 Project Structure

```text
takwira-tn-web/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── services/
│   ├── contexts/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/takwira-tn-web.git
```

### 2. Navigate to the project directory

```bash
cd takwira-tn-web
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a Firebase project and enable:
- Firebase Authentication
- Cloud Firestore

Configure your environment variables in a `.env` file:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Start the development server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## 🧪 Demo Data

The platform initially uses fictional football fields and demonstration information from different Tunisian cities.

These demo records are intended for testing the application's features.

User accounts and new reservations are stored in Firebase when the backend is configured.

## 🌐 Deployment

The application can be deployed using **Vercel**.

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the Firebase environment variables.
4. Deploy the application.

## 🎯 Project Goals

Takwira TN aims to digitize football field reservations in Tunisia by providing a simple, accessible, and centralized platform for both players and field owners.

## 👨‍💻 Project Status

**Status:** In Development 🚧

More features and improvements will be added progressively.

---

**Takwira TN – Find your field. Book your match. Play football! ⚽**
