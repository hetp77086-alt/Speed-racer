# 🏎️ SPEED RACER

[![Python](https://img.shields.io/badge/Python-3.10+-blue)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0-black)](https://flask.palletsprojects.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

**SPEED RACER** is a modern arcade-style 2D car racing game built with **Python Flask**, **SQLite**, **HTML5**, **CSS3**, and **Vanilla JavaScript**. Dodge oncoming traffic across four lanes, watch the speed climb, and save your score to a global top-10 leaderboard. Everything runs in the browser, with keyboard, mouse, and touch controls, and sound made entirely with the Web Audio API.

---

## 🌐 Live Application

| Service | URL |
|---|---|
| 🏎️ Web Game | http://127.0.0.1:5000 |
| 📦 Source Code | `speed_racer/` folder |

---

## ✨ Why SPEED RACER?

- 🛣️ Four-lane road with scrolling white lane markings
- 🚗 Five different enemy car designs
- 📈 Difficulty that increases as your score grows
- 💾 Scores saved automatically to SQLite
- 🏆 Live top-10 leaderboard
- 📱 Works on desktop and mobile touch screens

---

## 🚀 Features

### 🎮 Gameplay
- Vertical racing road with four lanes
- Player car with smooth lane-to-lane movement
- Random enemy traffic in all lanes
- Collision detection between cars
- Gradually increasing speed and traffic density
- +10 points for every enemy car you pass
- Game ends on crash

### 🖥️ Screens
- Welcome screen
- Start screen with player name entry
- Live gameplay screen with HUD (score, best, km/h)
- Pause screen
- Game over screen
- Leaderboard screen (top 10)

### 🔊 Audio & Design
- Sound effects: crash, point, lane change
- Background music with mute toggle
- Dark arcade theme with neon glow
- Responsive layout for desktop and mobile

### 🗄️ Backend
- Flask routes for the game page and the API
- SQLite database created automatically on first run
- JSON API for saving and retrieving scores

---

## 🎮 Controls

| Action | Keyboard | Touch / Mouse |
|---|---|---|
| Move left | ← or A | ◀ button or swipe right |
| Move right | → or D | ▶ button or swipe left |
| Pause / Resume | Space | ⏸ button |
| Restart | Enter | ↻ button |
| Mute / Unmute | — | 🔊 button |

---

## 🛠️ Tech Stack

### 🎨 Frontend
| Technology | Purpose |
|---|---|
| HTML5 | Screen layout and Jinja2 template |
| CSS3 | Dark theme, neon effects, responsive flexbox layout |
| Vanilla JavaScript (ES6+) | Game loop, collision, input, audio, leaderboard fetch |
| Canvas API | Road and car rendering |
| Web Audio API | Sound synthesis without audio files |

### ⚙️ Backend
| Technology | Purpose |
|---|---|
| Python 3.10+ | Runtime language |
| Flask 3.0 | Web framework and routing |
| SQLite 3 | Score storage |

---

## 🏗️ System Architecture

```
            ┌──────────────────────┐
            │   Player (Browser)   │
            │ Keyboard / Touch     │
            └──────────┬───────────┘
                       │ HTTP / JSON
                       ▼
            ┌──────────────────────┐
            │  Flask Server        │
            │  app.py              │
            └──────┬────────┬──────┘
                   │        │
         Renders   │        │  GET / POST
         index.html│        │  /api/scores
                   ▼        ▼
            ┌──────────────────────┐
            │  SQLite Database     │
            │  speed_racer.db      │
            └──────────────────────┘
```

---

## 📁 Project Structure

```
speed_racer/
│
├── app.py                 Flask server, API routes, DB initialization
├── schema.sql             SQLite table definition
├── requirements.txt       Python dependencies
├── .gitignore             Files excluded from Git
├── README.md              Project documentation
│
├── templates/
│   └── index.html         All game screens
│
└── static/
    ├── css/               (style.css is placed here, see note below)
    ├── style.css          Styling and responsive layout
    └── game.js            Game engine, audio, input, leaderboard
```

---

## ⚙️ Installation & Setup

### 📋 Prerequisites
- Python 3.10 or newer
- pip
- Google Chrome (recommended)
- Git (optional, for cloning)

Check your versions:
```bash
python --version
pip --version
```

### 📥 1. Get the Project
Download and extract the zip, or clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/speed-racer.git
cd speed-racer
```

### 📦 2. Create a Virtual Environment

**Windows (PowerShell or VS Code terminal):**
```powershell
python -m venv venv
.\venv\Scripts\activate
```

**macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 🎨 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### ▶️ 4. Run the Game
```bash
python app.py
```

The database file `speed_racer.db` is created automatically on first run.

### 🌍 5. Open in Browser
```
http://127.0.0.1:5000
```

---

## 🔗 API Documentation

Base URL: `http://127.0.0.1:5000`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/` | Game page (all screens) | ❌ |
| GET | `/api/scores` | Top 10 scores, highest first | ❌ |
| POST | `/api/scores` | Save a player name and score | ❌ |

**Save a score (POST `/api/scores`):**
```json
{
  "name": "Arpana",
  "score": 250
}
```

**Response (201 Created):**
```json
{
  "ok": true
}
```

---

## 🗄️ Database

Table: `scores`

| Column | Type | Description |
|---|---|---|
| id | INTEGER (PK) | Auto-increment ID |
| player_name | TEXT | Player name (max 15 characters) |
| score | INTEGER | Final score |
| created_at | TEXT | Timestamp of the run |

---

## 🧪 Testing Checklist

- [ ] App starts with `python app.py` without errors
- [ ] Welcome, start, game, pause, game over, and leaderboard screens open
- [ ] Left/Right arrows and A/D move the car
- [ ] Space pauses and resumes
- [ ] Enter restarts the game
- [ ] Crashing ends the game and saves the score
- [ ] Leaderboard shows saved scores
- [ ] Mute button toggles sound
- [ ] Touch buttons and swipe work on a phone

---

## 👨‍💻 Author

**Your Name**
Full-Stack Developer

---

## 📄 License

This project is licensed under the MIT License.

---

## ⭐ Support

If you enjoyed SPEED RACER:

⭐ Star the repository · 🍴 Fork the project · 🐛 Report issues · 💡 Suggest improvements

---

🏁 *Dodge. Drift. Dominate.*
