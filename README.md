<div align="center">
  <h1>Serika Games</h1>
  
  <p>A premium collection of classic browser games — reimagined with modern design, smooth animations, and competitive leaderboards.</p>
  
  <p>
    <strong>Wordle</strong> · <strong>Tic-Tac-Toe</strong> (Unbeatable AI) · <strong>Ultimate Tic-Tac-Toe</strong>
  </p>

  <p>
    <a href="https://games.serika.app"><strong>Live Demo: games.serika.app</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/License-MIT-green" alt="License" />
  </p>
</div>

---

## Screenshots

<details>
<summary><strong>Home Screen</strong></summary>
<br>
<img src="img/home.png" alt="Home Screen">
</details>

<details>
<summary><strong>Wordle</strong></summary>
<br>
<img src="img/wordle.png" alt="Wordle">
</details>

<details>
<summary><strong>Tic-Tac-Toe</strong></summary>
<br>
<img src="img/tic-tac-toe.png" alt="Tic-Tac-Toe">
</details>

<details>
<summary><strong>Ultimate Tic-Tac-Toe</strong></summary>
<br>
<img src="img/tic-toe-tac.png" alt="Ultimate Tic-Tac-Toe">
</details>

<details>
<summary><strong>Leaderboard</strong></summary>
<br>
<img src="img/leaderboard.png" alt="Leaderboard">
</details>

<details>
<summary><strong>Login Screen</strong></summary>
<br>
<img src="img/login.png" alt="Login Screen">
</details>

---

## Features

- **Wordle** — Guess the hidden 5-letter word in 6 tries with real-time feedback.
- **Tic-Tac-Toe** — Challenge an unbeatable AI powered by Minimax with alpha-beta pruning.
- **Ultimate Tic-Tac-Toe** — A 3×3 grid of mini-boards with send-to-board strategy.
- **Accounts** — Sign up with email/password, GitHub, or Discord OAuth.
- **Leaderboard** — Global rankings per game with win rates, streaks, and average guesses.
- **Celebrations** — Confetti, trophy animations, and glow effects on wins.
- **Dark Theme** — Premium glassmorphism UI with custom animations throughout.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router) |
| **Language**  | TypeScript |
| **Styling**   | Tailwind CSS v4 |
| **Auth**      | [NextAuth v5](https://authjs.dev) (Credentials + GitHub + Discord) |
| **Database**  | SQLite via [Drizzle ORM](https://orm.drizzle.team) + [libSQL](https://turso.tech/libsql) |
| **Runtime**   | [Bun](https://bun.sh) |

---

## API Documentation

<details>
<summary><strong><code>POST /api/scores</code></strong> — Submit Game Score</summary>

<p>Submit a finished game result. Requires user authentication.</p>

```json
// Request Body
{
  "game": "wordle" | "tictactoe" | "tictoetak",
  "result": "win" | "loss" | "draw",
  "value": 4 // Optional: e.g., number of guesses for wordle
}
```
</details>

<details>
<summary><strong><code>GET /api/scores?game=...</code></strong> — Fetch Leaderboard</summary>

<p>Retrieve top 50 players globally for a specific game.</p>

```json
// Response
{
  "game": "wordle",
  "leaderboard": [
    {
      "userId": "string",
      "userName": "string",
      "played": 10,
      "wins": 6,
      "losses": 4,
      "draws": 0,
      "avgValue": 4.5
    }
  ]
}
```
</details>

<details>
<summary><strong><code>POST /api/rooms/join</code></strong> — Join Multiplayer Room</summary>

<p>Join an active multiplayer session. Requires user authentication.</p>

```json
// Request Body
{
  "code": "ROOM_CODE"
}
```
</details>

<details>
<summary><strong><code>POST /api/rooms/[code]/move</code></strong> — Make a Move</summary>

<p>Make a move in the active room.</p>

```json
// Request Body for Tic-Tac-Toe
{
  "index": 4 // Tic-Tac-Toe cell
}

// Request Body for Ultimate Tic-Tac-Toe
{
  "macroIndex": 2, // The big grid board
  "cellIndex": 4 // The cell within that big board
}
```
</details>

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (v1.0+)
- [Node.js](https://nodejs.org) (v18+ as fallback)

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/serika-games.git
cd serika-games

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env.local
```

### Environment Variables

Edit `.env.local` with your values:

```env
# Generate a secret: openssl rand -base64 32
AUTH_SECRET=your-secret-here

# SQLite (default works out of the box)
DATABASE_URL=file:./sqlite.db
AUTH_TRUST_HOST=true

# GitHub OAuth (optional) — https://github.com/settings/developers
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Discord OAuth (optional) — https://discord.com/developers/applications
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
```

### Database Setup

```bash
# Push the schema to the SQLite database
bunx drizzle-kit push
```

### Run Development Server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to play.

### Production Build

```bash
bun run build
bun run start
```

---

## OAuth Setup

### GitHub

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create a new OAuth App
3. Set **Homepage URL** to `http://localhost:3000`
4. Set **Authorization callback URL** to `http://localhost:3000/api/auth/callback/github`
5. Copy the Client ID and Client Secret to `.env.local`

### Discord

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application → go to **OAuth2**
3. Add redirect URL: `http://localhost:3000/api/auth/callback/discord`
4. Copy the Client ID and Client Secret to `.env.local`

---

## Project Structure

```text
serika-games/
├── app/
│   ├── api/
│   │   ├── auth/          # NextAuth + registration API
│   │   ├── rooms/         # Multiplayer rooms API
│   │   └── scores/        # Leaderboard score API
│   ├── leaderboard/       # Leaderboard page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── wordle/            # Wordle game
│   ├── tictactoe/         # Tic-Tac-Toe game
│   ├── tictoetak/         # Ultimate Tic-Tac-Toe game
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable UI elements & game boards
├── db/                    # Drizzle schema & SQLite client
├── lib/                   # Game logic, Auth configs & Helpers
├── types/                 # Shared TypeScript interfaces
└── public/                # Static assets
```

---

## Contributing

Contributions are always welcome! Here is how you can help:

1. **Fork the repository** and create your branch from `main`.
2. **Install dependencies** using `bun install`.
3. **Make your changes** — whether it's fixing bugs, improving the UI, or adding new games.
4. **Test your code** by running `bun run dev` and ensuring all games play as expected.
5. Ensure your code satisfies standard linting (`bun run lint`).
6. **Submit a pull request** with a clear description of the changes you've made.

If you plan on adding a *new game*, consider opening an **issue** first to discuss the implementation details and ensure it fits the project's vision.

---

## License

This project is licensed under the [MIT License](LICENSE).
