# PimaVital — Android Cardiometabolic Health App 🇰🇪

PimaVital is an offline-first Android Progressive Web App (PWA) engineered for community health promoters (CHPs), clinicians, and citizens in Kenya and Sub-Saharan Africa.

## 🌟 Key Features

1. **⚡ 3-Minute Offline Self-Screening**:
   - FINDRISC type 2 diabetes score & WHO/ISH non-laboratory cardiovascular risk estimation.
   - 100% offline persistence using indexed IndexedDB (Dexie.js). Zero mobile data required.
2. **🤖 Dr. PimaVital AI Clinical Navigator**:
   - Conversational endocrinology & cardiology clinical triage powered by Google Gemini.
   - Dual-language support (Kiswahili & English) with localized drug interaction checks and red flag emergency triage.
3. **🍲 African Meal Glycemic Analyzer**:
   - Glycemic load breakdown for Kenyan staples (Ugali, Chapati, Githeri, Sukuma Wiki, Mukimo) with indigenous grain swaps (millet, sorghum).
4. **🧬 10-Year Digital Metabolic Twin Simulator**:
   - Interactive trajectory modeling with live lifestyle sliders (BP, HbA1c, daily steps).
5. **📅 30-Day Cardiometabolic Remission Roadmap**:
   - Structured week-by-week protocol with daily task verification.
6. **👥 CHP Household Field Station**:
   - Community Health Promoter portal with household registry, screening queue, and cloud sync.

---

## 🚀 How to Create a New Standalone GitHub Repository

To push this standalone app into its own independent GitHub repository:

```bash
# 1. Navigate to the standalone directory
cd pimavital-android-app

# 2. Initialize a new Git repository
git init
git add .
git commit -m "feat: initial commit for standalone PimaVital Android App"

# 3. Create a new repo on GitHub (e.g. 'pimavital-android') and link it:
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/pimavital-android.git
git push -u origin main
```

---

## 💻 Local Development

```bash
# Install dependencies
npm install

# Run dev server (Express + Vite)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📱 Android Installation

Open the deployed app in Chrome for Android, tap **Options (⋮)** -> **"Install App"** (or **"Add to Home screen"**). The app will install as a native standalone Android APK-like application with offline capabilities.
