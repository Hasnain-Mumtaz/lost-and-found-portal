# Campus Lost & Found Portal

### Web Technologies Semester Project
This project is a vanilla JavaScript application designed to manage lost and found items on a university campus. It utilizes **JSON Server** as a mock backend to demonstrate full CRUD (Create, Read, Update, Delete) operations without requiring a live database connection.

## Prerequisites
To run this project successfully, ensure your system has:

- **Node.js** (Required to run the database)
- **VS Code** with **Live Server** extension (Recommended for frontend)

## Setup Instructions
### 1. Install Dependencies
Open your terminal in the project root folder and copy-paste this:

```bash
# Install the necessary dependencies (json-server)
npm install

```
### 2. Start the Backend Server
Copy this command to start the database.

```bash
# Start the local database on Port 4000
npm run server

```

### 3. Run the Frontend
- Open `index.html` in VS Code.
- Right-click and select **"Open with Live Server"**.

## Project Configuration
- **Local Environment:** The backend runs locally at `http://localhost:4000`. It is not a live cloud database.
- **Database Endpoint:** The project uses a custom `/items` endpoint in `db.json` to store all records.
- **Admin Access:** The Dashboard is simulated for demonstration purposes.
- **Password:** `admin123`

## Key Features
- **Secure Reporting:** Users submit reports with a "Secret Key" for ownership validation.
- **Real-Time Tracking:** Users can track item status using a unique Reference ID.
- **Admin Dashboard:** Administrators can approve claims, resolve cases, or delete records.
- **Feedback System:** Uses **Bootstrap Toasts** for professional, non-blocking notifications.
- **Search & Filter:** Instantly filter items by category, location, and name.

## Technical Specifications
- **Frontend:** HTML5, CSS3, Bootstrap 5, JavaScript (ES6 Modules)
- **Backend:** Local JSON Server (db.json)
- **Architecture:** Separation of Concerns (MVC-inspired structure)

## Project Structure
```text
project-root/
├── css/             # Stylesheets (Bootstrap & Custom)
├── js/              # Application Logic
│   ├── api.js       # API Service (Fetch Wrapper)
│   ├── app.js       # Main Controller Logic
│   ├── templates.js # HTML Component Generators
│   └── utils.js     # Helper Functions (Toast Logic)
├── assets/          # Project Images
├── db.json          # Local Database File
├── package.json     # Project Configuration
├── index.html       # Home Page
├── about.html       # About Page
├── found.html       # Found Items Listing
├── lost.html        # Lost Items Listing
├── report.html      # Reporting Form
├── admin-login.html # Admin Login
└── admin.html       # Admin Dashboard

```
---

**Submitted by:** Muhammad Hasnain Mumtaz
**Department:** BS Computer Science
**© 2026 Lost & Found - Campus Portal Project. All Rights Reserved.**