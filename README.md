# Competitive Programming Tracker

A modern, full-stack web application designed to track, analyze, and visualize competitive programming performance across multiple platforms including **Codeforces**, **LeetCode**, **CodeChef**, and **GeeksforGeeks (GFG)**. The application fetches real-time updates, contest history, and problem-solving metrics, consolidating them into a unified dashboard terminal.

## Features

- **Multi-Platform Aggregation**: Securely link and track your profiles across:
  - **Codeforces** (Rating progression, rank, solved problems, contest delta)
  - **LeetCode** (Rating, global rank, solved distribution, contest list)
  - **CodeChef** (Rating, stars, highest rating, solved problems)
  - **GeeksforGeeks (GFG)** (Coding score, institute rank, difficulty stats)
- **Link More Platforms Dashboard Component**: A dedicated control section listing unlinked platforms. Clicking "Link" smoothly scrolls to the card and focuses the linking input.
- **Email Notification System**: Automatically sends upcoming contest reminders (2 days before contests start) and post-contest performance reports (rank, new rating, solved problems, and rating change delta) for all linked platforms.
- **SMTP & Preferences Settings**: Interactive settings modal (via dashboard gear icon) allowing users to customize email notification triggers, configure their SMTP mail server credentials securely, and test email deliveries in real-time.
- **Network & DNS Recovery Fallback**: Displays clean offline warning cards ("Unable to Load [Platform]") with retry buttons when external service scrapers time out or fail network lookups, preventing data reset regressions.
- **Problem-Solving Analytics**: Interactive Doughnut charts showing solve distributions (Easy, Medium, Hard) on a per-platform basis.
- **Combined Daily Activity Heatmap**: A unified 180-day activity map aggregating daily problem-solving counts across all linked profiles.
- **Interactive Rating Graphs**: Clean line charts visualizing contest rating progress over time.
- **Secure Authentication**: Secure register and login system using JSON Web Tokens (JWT) and encrypted passwords.

## Project Structure

```text
competitive-programming-tracker/
├── client/                      # Frontend React Application (Vite SPA)
│   ├── public/                  # Static assets and platform logo images
│   │   ├── codechef.png
│   │   ├── codeforces.png
│   │   ├── gfg.png
│   │   └── leetcode.png
│   ├── src/
│   │   ├── assets/              # Design graphics and hero images
│   │   ├── components/          # Reusable React components
│   │   │   └── PlatformCard.jsx # Wrapper card for profile links & retry states
│   │   ├── context/             # Global states (Authentication & Theme)
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── layouts/             # Common layouts (Sticky Navigation Bar)
│   │   │   └── Navbar.jsx
│   │   ├── pages/               # Page routing nodes
│   │   │   ├── Dashboard.jsx    # Analytics dashboard console
│   │   │   ├── Login.jsx        # Login entry screen
│   │   │   └── Register.jsx     # Registration user credentials setup
│   │   ├── services/            # Axios API instances
│   │   │   └── api.js           # API request base url setup
│   │   ├── App.jsx              # Main App entry with routing configuration
│   │   ├── index.css            # Stylesheets with daylight/nightlight themes
│   │   └── main.jsx             # DOM mounting configuration
│   ├── package.json             # Frontend package configuration
│   └── vercel.json              # SPA rewrite controls for Vercel
│
├── server/                      # Backend Node.js / Express Server
│   ├── config/                  # Database connections setup
│   │   └── db.js                # MongoDB connection handler
│   ├── controllers/             # Express route controller actions
│   │   ├── authController.js    # JWT Authentication & email configurations
│   │   └── dashboardController.js # Parallel statistics aggregator
│   ├── middleware/              # Router validation actions
│   │   └── authMiddleware.js    # JWT authorization validator
│   ├── models/                  # Mongoose DB schema definitions
│   │   ├── Notification.js      # SMTP parameters & schedule schema
│   │   └── User.js              # Credentials, preference values & handles
│   ├── routes/                  # Express route path mapping
│   │   ├── authRoutes.js        # Authentication endpoints
│   │   ├── dashboardRoutes.js   # Platform details loading endpoints
│   │   └── index.js             # Route endpoints aggregator
│   ├── services/                # Platform APIs & custom scraping services
│   │   ├── codeforcesService.js # Codeforces parser API
│   │   ├── leetcodeService.js   # LeetCode GraphQL parser API
│   │   ├── codechefService.js   # CodeChef rating page scraper
│   │   ├── gfgService.js        # GeeksforGeeks rating scraper
│   │   ├── contestService.js    # Global upcoming contests fetch service
│   │   └── emailService.js      # NodeMailer SMTP reminder sender
│   ├── utils/                   # Helper functions & processes
│   │   ├── generateToken.js     # JWT encryption helper
│   │   └── scheduler.js         # Hourly contest cron reminder jobs
│   ├── app.js                   # Express Server setup and middleware
│   ├── server.js                # Server entry starting DB and crons
│   └── package.json             # Server package configuration
│
└── README.md                    # Project documentation
```

## Tech Stack

- **Frontend**: React.js (v19), React Router (v7), Chart.js / React-Chartjs-2, Axios, Tailwind CSS (v4)
- **Backend**: Node.js, Express.js (v5), Cheerio (for web scraping), Axios (for API requests), JWT
- **Database**: MongoDB (Mongoose)

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or local MongoDB instance)

### Installation & Setup

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/yourusername/competitive-programming-tracker.git
   cd competitive-programming-tracker
   ```

2. **Backend Setup**:
   - Navigate to `/server`:
     ```bash
     cd server
     npm install
     ```
   - Create a `.env` file in the `/server` directory and add your credentials:
     ```env
     PORT=5000
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret
     ```
   - Start the backend server:
     ```bash
     npm run dev
     ```

3. **Frontend Setup**:
   - Navigate to `/client`:
     ```bash
     cd ../client
     npm install
     ```
   - Start the development server:
     ```bash
     npm run dev
     ```

4. **Access the App**:
   Open the port shown in your terminal (usually [http://localhost:5173](http://localhost:5173)) in your browser.

## License

This project is licensed under the MIT License.
