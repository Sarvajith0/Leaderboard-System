# 🏆 Leaderboard System

A full-stack leaderboard app built with **Node.js**, **Express**, **MySQL2**, and **EJS**.

## Pages

| Route | Description |
|---|---|
| `/entry` | Submit a new name + metric score |
| `/leaderboard` | View all scores ranked highest to lowest |

## Stack

- **Runtime**: Node.js
- **Server**: Express.js
- **Database**: MySQL (via mysql2)
- **Templates**: EJS

---

## Setup

### 1. Create the Database

```bash
mysql -u root -p < setup.sql
```

This creates the `leaderboard_system` database and the `leaderboard` table.

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=leaderboard_system
PORT=3000
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Server

```bash
node server.js
```

App runs at **http://localhost:3000**

---

## API Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/entry` | Show entry form |
| `POST` | `/entry` | Submit a new score |
| `GET` | `/leaderboard` | Display ranked leaderboard |
| `DELETE` | `/entry/:id` | Delete an entry (AJAX) |

---

## Features

- ✅ Submit name + numeric metric via form
- ✅ Leaderboard ranked by metric (highest first)
- ✅ Gold/Silver/Bronze medals for top 3
- ✅ Progress bar showing relative score
- ✅ Delete entries from the leaderboard
- ✅ Auto-refreshes every 30 seconds
- ✅ Input validation (server-side)
