# 🥗 AI-Powered Meal & Macro Tracker

A high-efficiency, mobile-first web application designed for seamless nutritional tracking. This app leverages AI vision to identify meals from photos and provides instant macro lookups to minimize the friction of daily logging.

## ✨ Key Features

*   📸 **AI Food Scanning**: Identify meals and estimate calories/macros instantly using OpenAI's GPT-4o Vision.
*   ⚡ **Smart Auto-fill**: Instant nutritional data for common food items as you type.
*   📱 **Mobile-First UX**: Optimized for one-handed operation and quick "Quick Add" presets.
*   📊 **Real-time Summaries**: Visual progress bars for daily Calorie and Protein goals.
*   💾 **Local-First Persistence**: Your data stays on your device using `localStorage` for maximum privacy and offline availability.
*   💧 **Hydration Tracking**: Integrated water logger with quick-increment controls.

## 🛠️ Tech Stack

*   **Frontend**: React 19, Vite, CSS3 (Mobile-first design)
*   **Backend**: Node.js (Vanilla HTTP)
*   **AI Engine**: OpenAI API (GPT-4o Vision)
*   **State Management**: React Hooks (useMemo, useEffect, useState)

## 🚀 Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   An OpenAI API Key

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/Black-panthar-dev/meal-tracker.git
    cd meal-tracker
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    Create a `.env` file in the root directory:
    ```env
    OPENAI_API_KEY=your_actual_key_here
    ```

### Running the App

You need to run both the API server (for AI features) and the Vite development server.

**1. Start the AI Backend:**
```bash
npm run api
```
*The backend will be available at `http://localhost:3002`.*

**2. Start the Frontend:**
```bash
npm run dev
```
*The web app will be available at `http://localhost:5173`.*

## 📱 Mobile Testing

To test the app on a physical mobile device:
1.  Ensure your phone and computer are on the same Wi-Fi.
2.  Find your computer's local IP address (e.g., `192.168.1.15`).
3.  Access the app via `http://<YOUR_IP>:5173` on your phone's browser.
4.  **Note**: You must also update your frontend configuration to point to `http://<YOUR_IP>:3002` (instead of `localhost`) so the mobile device can reach your API.
5.  **Note**: The "Scan Photo" button will automatically trigger your phone's native camera.

## 📝 License

This project is licensed under the MIT License.

---
*Built with ❤️ for health-conscious developers.*
