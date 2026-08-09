# Smart Learning System - Runbook & Setup Guide

Welcome to the **Smart Learning System**. This repository contains three primary components:
1. **Backend**: An Express.js REST API with MongoDB database connectivity.
2. **Frontend**: A React application powered by Vite, with real-time analytics and telemetry simulation.
3. **Mobile**: A Flutter-based mobile application with local fallbacks and device camera telemetry simulation.

This guide provides step-by-step instructions to install, configure, and run each component.

---

## 🛠️ Prerequisites

Before you start, make sure you have the following installed on your machine:
- **Node.js** (v18.0.0 or higher recommended)
- **NPM** (v9.0.0 or higher)
- **MongoDB** (running locally on `mongodb://localhost:27017` or an active MongoDB Atlas cluster URI)
- **Flutter SDK** (v3.0.0 or higher) and Dart SDK for the mobile client.
- **Android Studio** or **Xcode** (for launching mobile emulators).

---

## 🚀 Component Setup & Run Instructions

### 1. Backend Server Setup

The backend is built with Node.js, Express, and Mongoose.

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Configure the environment variables. Locate or create the `.env` file in the root of the `backend/` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/smart_learning
   JWT_SECRET=super_secret_attention_tracker_key_123!
   NODE_ENV=development
   ```
4. Start the database (make sure your MongoDB local service is running or pointing to your Altas URI).
5. Run the server:
   - **Development mode** (with Node.js runner):
     ```bash
     npm run dev
     ```
   - **Production mode**:
     ```bash
     npm start
     ```
   The backend server will run on `http://localhost:5000`.

---

### 2. Frontend React Web App Setup

The web application is built using React, Vite, and CSS.

1. Navigate to the `frontend` folder:
   ```bash
   cd ../frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. **Configure API Endpoint**:
   The frontend connects to the backend through a configuration variable `API_BASE_URL` defined in [App.jsx](file:///c:/Users/ksara/Downloads/Smart%20Learning/frontend/src/App.jsx). 
   - By default, it points to `http://localhost:5000`. 
   - Update this variable if your backend is hosted on a different port or server.
4. Launch the local development server:
   ```bash
   npm run dev
   ```
   *Vite will start the application (typically at `http://localhost:5173`).*
5. **Build for Production** (Optional):
   To generate a static build, run:
   ```bash
   npm run build
   ```
   The build files will be generated in the `frontend/dist` folder.

---

### 3. Mobile Flutter App Setup

The mobile application is a Flutter project with simulated telemetry.

1. Navigate to the `mobile` folder:
   ```bash
   cd ../mobile
   ```
2. Fetch Dart packages and dependencies:
   ```bash
   flutter pub get
   ```
3. **Configure API Base URL**:
   The mobile app connects to the API via `ApiConfig.baseUrl` in [api_service.dart](file:///c:/Users/ksara/Downloads/Smart%20Learning/mobile/lib/services/api_service.dart):
   - For Android Emulator debugging, the default is `http://10.0.2.2:5000`.
   - For iOS Simulator or a physical device, update this to your machine's local IP address (e.g., `http://192.168.1.XX:5000`).
4. Run the application:
   - Ensure an emulator is running or a target mobile device is plugged in.
   - Start the run script:
     ```bash
     flutter run
     ```

---

## 📡 Architecture & Network Routing

```mermaid
graph TD
    A[React Web Client] -->|HTTP / JSON Web Tokens| C(Node.js / Express API)
    B[Flutter Mobile App] -->|HTTP / JSON Web Tokens| C
    C -->|Mongoose ODM| D[(MongoDB Database)]
```

### Fallback Mode
*Note: If the backend service is offline, both the Frontend React application and the Flutter Mobile Client will automatically activate simulated fallback engines. This allows you to demo authentication, study session logs, progress charts, and courses catalogs even without database connections.*
