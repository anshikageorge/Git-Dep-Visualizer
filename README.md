# GitHub Dependency Visualizer

A modern web application to visualize repository dependencies as an interactive force-directed graph.

## Features
- **GitHub API Integration**: Fetches `package.json` or `requirements.txt` directly from GitHub.
- **Interactive Graph**: Powered by D3.js with zoom, pan, and drag capabilities.
- **Support for Private Repos**: Optional GitHub Token field for authenticated requests.
- **Export**: Download the generated graph as a high-resolution PNG.
- **Dark Mode**: Sleek glassmorphism UI with dark/light mode support.
- **Responsive**: Works on desktop and mobile devices.

## Tech Stack
- **Frontend**: React, Tailwind CSS, D3.js, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express, Axios.

## Setup Instructions
1. **Clone the repository** (or use the provided files).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Build for production**:
   ```bash
   npm run build
   ```

## Usage
1. Enter the GitHub **Owner** (e.g., `facebook`).
2. Enter the **Repository** name (e.g., `react`).
3. (Optional) Specify a **Branch** (defaults to `main`).
4. Select the **Dependency File** type (`package.json` or `requirements.txt`).
5. (Optional) Provide a **GitHub Personal Access Token** if the repository is private or to avoid rate limits.
6. Click **Visualize Dependencies**.

## API Rate Limits
Unauthenticated requests to the GitHub API are limited to 60 per hour. For higher limits, please provide a GitHub Personal Access Token in the form.
