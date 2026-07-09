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
- **Responsive Premium Theme**: Royal Daylight and Nightlight themes utilizing glassmorphism, golden accents, and micro-interactions.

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
