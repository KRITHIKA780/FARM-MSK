---
description: How to Deploy FarmAssist (Web & App)
---

### 1. Web Deployment (Host it online)
To make your app accessible to anyone with a link:

#### **Backend (Server & Database)**
*   **Platform**: [Render.com](https://render.com) or [Railway.app](https://railway.app)
*   **Steps**:
    1.  Push your code to **GitHub**.
    2.  Create a "Web Service" on Render.
    3.  Connect your GitHub repository.
    4.  Set **Build Command**: `npm install`
    5.  Set **Start Command**: `node index.js`
    6.  *Important*: Add a **Persistent Disk** (Mount path: `/data`) if you want to keep your user login data saved.

#### **Frontend (The User Interface)**
*   **Platform**: [Vercel.com](https://vercel.com)
*   **Steps**:
    1.  Create a project on Vercel and connect your GitHub.
    2.  Set **Framework Preset**: `Vite`.
    3.  Set **Build Command**: `npm run build`.
    4.  Set **Output Directory**: `dist`.
    5.  *Important*: Add an environment variable `VITE_API_URL` pointing to your deployed Backend URL.

---

### 2. Convert to Mobile App (.APK)
To turn this into a real Android app you can install on your phone:

#### **Using Capacitor**
1.  **Initialize**:
    ```bash
    cd frontend
    npm install @capacitor/core @capacitor/cli
    npx cap init FarmAssist com.jharkhand.farmassist
    ```
2.  **Add Android Platform**:
    ```bash
    npm install @capacitor/android
    npx cap add android
    ```
3.  **Build and Sync**:
    ```bash
    npm run build
    npx cap copy
    ```
4.  **Open in Android Studio**:
    ```bash
    npx cap open android
    ```
    *   From Android Studio, you can click "Build APK" to get the file for your phone.

---

### 3. PWA (Instant "App" Install)
The fastest way to get an icon on your phone:
1.  Open the deployed link in **Chrome** on your phone.
2.  Tap the 3 dots (Menu) and select **"Install App"** or **"Add to Home Screen"**.
