# 🌟 Gurmat Gyan | ਗੁਰਮਤ ਗਿਆਨ

> **An enlightened AI guide for Sikh history, philosophy, and Gurmat principles.**

---

## 📁 Project Structure

```
Gurmat/
├── backend/           # Node.js + Express + Gemini API
│   ├── server.js      # Main server entry point
│   ├── routes/        # API routes (modularized)
│   ├── controllers/   # Request handlers (modularized)
│   ├── services/      # Gemini API integration (modularized)
│   ├── .env           # ⚠️ API keys (add your key here!)
│   └── package.json
└── frontend/          # React Application
    ├── public/
    │   ├── index.html
    │   └── scholar-avatar.png
    ├── src/
    │   ├── App.js              # Main layout (60/40 split)
    │   ├── App.css
    │   ├── components/
    │   │   ├── SidebarChat.js  # Chat panel with markdown
    │   │   ├── WisdomPanel.js  # Scholar avatar + status
    │   │   └── ChatInput.js    # Input form + ASK button
    │   └── index.js
    └── package.json
```

---

## 🚀 Quick Start

### Step 1: Configure API Key

Edit `backend/.env` and add your Google Gemini API key:

```env
GEMINI_API_KEY=your-gemini-api-key-here
```

> Get your key at [aistudio.google.com](https://aistudio.google.com/)

---

### Step 2: Start the Backend

```bash
cd backend
npm start
```

Server runs at **http://localhost:5000**

Verify it's working:
```
GET http://localhost:5000/api/health
```

---

### Step 3: Start the Frontend

Open a **new terminal**:

```bash
cd frontend
npm start
```

App opens at **http://localhost:3000** 🎉

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 **Conversation Memory** | Gemini remembers full chat history across turns |
| 📝 **Markdown Rendering** | Bot responses render with bold, lists, headers |
| 🎨 **Premium Dark UI** | Obsidian/gold left panel, white right panel |
| 🖼️ **Scholar Avatar** | Animated Sikh scholar with status indicators |
| 🌊 **Audio Wave** | Visual wave animation during AI response |
| ⌨️ **Auto-Resize Input** | Textarea grows with content |
| 🔢 **Character Counter** | 2000-char limit with visual warning |
| ⚡ **Error Handling** | Rate limits, auth failures, network errors shown in UI |
| 📱 **Responsive** | Stacks vertically on mobile screens |

---

## 🛡️ API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check |
| `POST` | `/api/chat` | Send message to Gemini |

### POST `/api/chat` Payload:
```json
{
  "messages": [
    { "role": "user",      "content": "Tell me about Guru Nanak Dev Ji" },
    { "role": "assistant", "content": "Guru Nanak Dev Ji (1469–1539)..." },
    { "role": "user",      "content": "What were his key teachings?" }
  ]
}
```

---

## 🙏 Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh!
