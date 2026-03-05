
# 🎯 GoalPulse — WhatsApp Goal Tracker

A full-stack goal tracking app that sends **WhatsApp reminders** to users via Twilio.  
Track goals, milestones, and progress — with automatic & manual WhatsApp notifications!

---

## 📁 Project Structure

```
goal-tracker/
├── backend/           ← Node.js + Express API
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/          ← React + Vite UI
│   ├── src/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── data/              ← Auto-created JSON database
├── start.bat          ← Windows one-click start
├── start.sh           ← Mac/Linux one-click start
└── README.md
```

---

## ✅ STEP 1 — Prerequisites

Make sure these are installed:
- **Node.js** (v18+): https://nodejs.org
- **VS Code**: https://code.visualstudio.com
- A **Twilio account** (free works!): https://www.twilio.com

---

## ✅ STEP 2 — Set Up Twilio for WhatsApp

### 2.1 Create a Twilio Account
1. Go to https://www.twilio.com and sign up (free)
2. After login, go to your **Console Dashboard**
3. Note down:
   - **Account SID** (starts with `AC...`)
   - **Auth Token** (click to reveal)

### 2.2 Enable WhatsApp Sandbox
1. In Twilio Console, go to **Messaging → Try it out → Send a WhatsApp message**
2. You'll see the sandbox number: `+1 415 523 8886`
3. **You and your cousins** must join the sandbox by sending this WhatsApp message:
   ```
   join <your-sandbox-word>
   ```
   (Twilio shows the exact word, e.g., `join yellow-mango`)
4. Send that message to **+1 415 523 8886** on WhatsApp from each phone

> ⚠️ Each person must join the sandbox before they can receive messages!

---

## ✅ STEP 3 — Configure Environment Variables

1. In VS Code, open the `backend/` folder
2. Copy `.env.example` to a new file called `.env`
3. Edit `.env` with your Twilio credentials:

```env
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_NUMBER=+14155238886
PORT=3001
```

> The `TWILIO_WHATSAPP_NUMBER` is always `+14155238886` for the sandbox.

---

## ✅ STEP 4 — Run the App in VS Code

### Option A: One-click start (Windows)
Double-click `start.bat`

### Option B: Manual (VS Code Terminal)

Open TWO terminals in VS Code (`Ctrl+`` ` `` `` then `+` to split):

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### ✅ App is running at:
- **Frontend UI** → http://localhost:3000
- **Backend API** → http://localhost:3001

---

## ✅ STEP 5 — Using the App

### 5.1 Register Users
1. Click **"Users"** tab in sidebar
2. Click **"Add User"**
3. Enter Name + WhatsApp number (Indian format: `9876543210`)
4. Click Register

> Each cousin needs to be registered here with their WhatsApp number

### 5.2 Create a Goal
1. Click **"Goals"** tab
2. Click **"New Goal"**
3. Fill in:
   - Select the user
   - Goal title (e.g., "Learn Guitar in 60 days")
   - Description
   - Target date
   - Reminder frequency (daily/weekly/monthly)
   - Add milestones (e.g., "Learn basic chords", "Play first song")
4. Click **"Create Goal & Notify via WhatsApp"**
5. 🎉 The user gets a WhatsApp message instantly!

### 5.3 Track Progress
- Click **"Update"** on any goal card
- Drag the slider to update progress %
- Click Update → WhatsApp notification sent!

### 5.4 Complete Milestones
- Click **"Show milestones"** on a goal card
- Click the circle next to a milestone to mark it done
- WhatsApp notification sent automatically!

### 5.5 Send Manual Reminders
- Click **"Remind"** on any goal card
- Sends an instant WhatsApp check-in message

---

## ✅ STEP 6 — Set Up Auto-Reminders (WhatsApp Webhook)

For your cousins to **reply** on WhatsApp and get responses, you need to expose your local server:

### 6.1 Install ngrok
```bash
npm install -g ngrok
```

### 6.2 Expose backend
```bash
ngrok http 3001
```
Copy the URL it gives (e.g., `https://abc123.ngrok.io`)

### 6.3 Set Webhook in Twilio
1. Go to Twilio Console → Messaging → Settings → WhatsApp Sandbox Settings
2. In **"When a message comes in"** field, paste:
   ```
   https://abc123.ngrok.io/webhook/whatsapp
   ```
3. Set method to **HTTP POST**
4. Save

Now when someone messages the sandbox number, they get an auto-reply with their goals!

---

## 📱 WhatsApp Commands (for users)

Users can text these commands to the sandbox number:
- `status` or `goals` — See all their active goals
- `help` — See available commands

---

## 🔔 Automatic Reminders Schedule

The app runs automatic check-ins every day at **9 AM** and sends WhatsApp reminders based on each goal's frequency:
- **Daily**: Every 24 hours
- **Weekly**: Every 7 days
- **Monthly**: Every 30 days

---

## 🐛 Troubleshooting

| Problem | Solution |
|--------|---------|
| "Cannot connect to backend" | Make sure backend is running on port 3001 |
| WhatsApp not received | Check that user joined sandbox (Step 2.3) |
| Wrong phone format | Use Indian format: `+919876543210` |
| Twilio error in terminal | Double-check Account SID and Auth Token in `.env` |
| `npm` not found | Install Node.js from nodejs.org |

---

## 🚀 Features

- ✅ Register multiple users with WhatsApp numbers
- ✅ Create goals with milestones and deadlines
- ✅ Track progress with visual percentage bars
- ✅ Mark milestones as complete → instant WhatsApp notification
- ✅ Manual reminder button per goal
- ✅ Auto-reminders (daily/weekly/monthly) via cron
- ✅ WhatsApp chatbot replies (with ngrok)
- ✅ Dashboard with stats overview
- ✅ Filter goals by user
- ✅ Data persisted in local JSON file

---

Made with 💜 for tracking goals and staying accountable!
=======
# goal-tracker
Team goal tracker web app for monitoring tasks and progress

