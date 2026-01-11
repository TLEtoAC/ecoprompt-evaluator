# Step-by-Step Deployment Guide

This guide will help you deploy your application. The backend (Python/FastAPI) will be containerized using **Docker** and deployed to a platform like **Render**. The frontend (React) will be deployed to **Vercel**.

## Prerequisites

1.  **GitHub Account**: Ensure this project is pushed to a GitHub repository.
2.  **Render Account**: Sign up at [render.com](https://render.com/).
3.  **Vercel Account**: Sign up at [vercel.com](https://vercel.com/).

---

## Part 1: Deploying the Backend (Docker)

We will use Render to host the Docker container.

1.  **Push to GitHub**: Make sure your latest changes (including `Dockerfile` and `.dockerignore`) are pushed to GitHub.
2.  **Go to Render Dashboard**: Log in and click **"New +"** -> **"Web Service"**.
3.  **Connect Repository**: Select your repository from the list.
4.  **Configure Service**:
    *   **Name**: Choose a name (e.g., `carbon-aware-backend`).
    *   **Region**: Select a region close to you.
    *   **Runtime**: Select **Docker**.
    *   **Instance Type**: **Free** (for testing) or **Starter** (recommended for production).
5.  **Environment Variables**:
    *   Scroll down to "Environment Variables".
    *   Add `GEMINI_API_KEY`: Your Gemini API key.
    *   Add `GROQ_API_KEY`: Your Groq API key.
    *   (Add any other keys from your `.env` file).
6.  **Deploy**: Click **"Create Web Service"**.
    *   Render will build your Docker image. This might take a few minutes.
    *   Once finished, you will see "Live" and a URL (e.g., `https://carbon-aware-backend.onrender.com`).
    *   **Copy this URL**. You will need it for the frontend.

---

## Part 2: Deploying the Frontend (Vercel)

1.  **Go to Vercel Dashboard**: Log in and click **"Add New..."** -> **"Project"**.
2.  **Import Git Repository**: Select your repository.
3.  **Configure Project**:
    *   **Root Directory**: Click "Edit" and select `frontend`. **(Important!)**
    *   **Framework Preset**: It should auto-detect "Vite".
4.  **Environment Variables**:
    *   Expand the **"Environment Variables"** section.
    *   Key: `VITE_API_URL`
    *   Value: The URL you copied from Render (e.g., `https://carbon-aware-backend.onrender.com`). **Do not add /evaluate at the end.**
5.  **Deploy**: Click **"Deploy"**.
    *   Vercel will build and deploy your React site.
    *   Once done, you will get a live URL (e.g., `https://your-project.vercel.app`).

---

## Verification

1.  Open your Vercel URL.
2.  Open the matching side-by-side view or enter a prompt.
3.  Click "Evaluate".
4.  If everything is correct, the frontend will talk to your Render backend and display the results.

## Troubleshooting

-   **Backend 500 Error**: Check Render logs. It usually means an environment variable is missing (API keys).
-   **Frontend Network Error**:
    *   Check the browser console (F12).
    *   Verify `VITE_API_URL` in Vercel settings does **not** have a trailing slash or `/evaluate`.
    *   Ensure the Backend is actually "Live" on Render.
