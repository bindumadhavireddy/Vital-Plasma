# Project Report: VitalPlasma – Plasma Donor Management System

## 1. Project Overview
**VitalPlasma** is an advanced, real-time healthcare platform designed to bridge the gap between plasma donors and hospitals during emergencies. Built on a full-stack MERN architecture, the system provides a seamless, premium, and efficient way for hospitals to locate, verify, and request plasma from eligible donors in their vicinity.

The system emphasizes speed, reliability, and real-time communication, ensuring that urgent plasma requirements are met with minimal delay. It features a state-of-the-art glassmorphic user interface that provides a premium experience for all users.

---

## 2. Objectives
*   **Centralized Database:** To maintain a robust, searchable repository of active plasma donors.
*   **Real-time Communication:** To facilitate instant alerts to donors when hospitals require urgent plasma matching their blood group.
*   **Intelligent Assistance:** To provide users with a smart AI assistant capable of answering questions regarding platform navigation and plasma donation eligibility.
*   **Role-Based Access:** To provide tailored dashboards for Donors, Hospitals, and System Administrators.
*   **Premium User Experience:** To deliver an intuitive, glassmorphic, and high-performance frontend interface utilizing neon aesthetics.

---

## 3. Technologies Used
**Frontend:**
*   **Framework:** React.js (via Vite for optimized builds)
*   **Routing:** React Router DOM (v6 nested routing)
*   **State Management & Context:** React Context API
*   **Styling:** Vanilla CSS with Custom Properties (Glassmorphism & Neon Aesthetics)
*   **Icons:** Lucide-React

**Backend:**
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database:** MongoDB
*   **ODM:** Mongoose
*   **Authentication:** JSON Web Tokens (JWT) & bcryptjs
*   **Real-time Engine:** Socket.io
*   **AI Integration:** OpenRouter API (Google Gemini 2.5 Flash)

---

## 4. System Architecture
The platform is designed as a monolithic Client-Server application.
1.  **Presentation Layer (Frontend):** React components communicating via Axios, featuring a responsive, dynamic layout.
2.  **Logic Layer (Backend API):** Express routes and controllers handling business logic, validation, and authorization.
3.  **Data Layer (Database):** MongoDB schemas storing user profiles, hospital requests, and notifications. Support for in-memory MongoDB fallback.
4.  **WebSocket Layer:** Socket.io server maintaining persistent connections for live emergency alerts.
5.  **AI Layer:** Integration with Gemini 2.5 Flash LLM via backend controllers to handle AI Chatbox requests securely.

---

## 5. Modules & Features

### 5.1 Donor Module
*   **Registration & Profile:** Donors can register with specific health details (Blood Group, Location, Age).
*   **Availability Toggle:** Donors can instantly mark themselves as "Available" or "Unavailable" for donations.
*   **Live Notifications:** Donors receive instant WebSocket alerts when a hospital requests their specific plasma type.
*   **Donation History:** A record of previously accepted and completed donations.

### 5.2 Hospital Module
*   **Donor Search Engine:** Hospitals can query the database by Blood Group, Location, and Active Availability.
*   **Plasma Requests:** Hospitals can dispatch "Normal", "Urgent", or "Emergency" requests directly to matched donors.
*   **Request Tracking:** A dashboard to monitor the status (Pending, Accepted, Fulfilled) of all outgoing requests.

### 5.3 System Administrator Panel
*   **User Management:** Admins can view and monitor all registered Donors and Hospitals.
*   **Global Request Monitor:** A bird's-eye view of all plasma requests occurring across the platform.
*   **Activity Logs:** Real-time monitoring of system events to prevent abuse.

### 5.4 AI Assistant Chatbox
*   A persistent, intelligently-prompted AI assistant integrated into the layout.
*   Powered by Google's Gemini 2.5 Flash model to handle complex medical inquiries and platform navigation questions autonomously.
*   Maintains a conversational context and provides concise, formatted answers.

---

## 6. Database Schema Design

### `User` Collection
*   `_id`: ObjectId
*   `name`: String
*   `email`: String (Unique)
*   `password`: String (Hashed)
*   `role`: Enum ['Donor', 'Hospital', 'Admin']

### `DonorProfile` Collection
*   `userId`: ObjectId (Ref: User)
*   `bloodGroup`: Enum ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
*   `location`: String
*   `availability`: Boolean
*   `age`: Number
*   `phone`: String
*   `medicalEligibility`: Boolean

### `HospitalRequest` Collection
*   `hospitalId`: ObjectId (Ref: User)
*   `bloodGroupRequired`: String
*   `location`: String
*   `urgencyLevel`: Enum ['Normal', 'Urgent', 'Emergency']
*   `requestStatus`: Enum ['Open', 'Matched', 'Fulfilled', 'Cancelled']

### `Notification` Collection
*   `donorId`: ObjectId (Ref: User)
*   `requestId`: ObjectId (Ref: HospitalRequest)
*   `message`: String
*   `type`: Enum ['Emergency', 'Update', 'Info']
*   `responseStatus`: Enum ['Pending', 'Accepted', 'Declined', 'Callback']

---

## 7. API Endpoints

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register a new user | Public |
| **POST** | `/api/auth/login` | Authenticate user & get JWT | Public |
| **GET** | `/api/donor/profile` | Get donor profile details | Donor |
| **PUT** | `/api/donor/availability` | Toggle donation availability | Donor |
| **GET** | `/api/hospital/search` | Search for available donors | Hospital |
| **POST** | `/api/hospital/requests` | Create a new plasma request | Hospital |
| **GET** | `/api/admin/users` | List all registered users | Admin |
| **POST** | `/api/chat` | Send message to Gemini AI Assistant | Public |

---

## 8. Testing & Verification
The application has undergone rigorous integration testing:
1.  **Authentication flows** verified for all three roles.
2.  **Protected Routes** verified to block unauthorized access via robust middleware.
3.  **Real-time Socket.io** verified to trigger instantaneous UI updates on the Donor dashboard upon hospital request.
4.  **Database operations** verified utilizing an automated test suite traversing the entire logical flow (Register -> Search -> Request -> Notify).
5.  **AI Integration** validated to correctly pass context and retrieve accurate responses from the Gemini model.

---

## 9. Future Enhancements
1.  **Geolocation API:** Integrating Google Maps API to automatically calculate the precise distance between the hospital and the donor.
2.  **SMS/Email Fallbacks:** Using Twilio and SendGrid to alert donors who are offline or away from their computer.
3.  **Advanced Matchmaking Algorithm:** Implementing a scoring system to prioritize donors based on past reliability and proximity.
