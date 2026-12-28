# Swiftle (frontend)

A guessing game over Taylor Swift lyrics. Play it: <https://play-swiftle.vercel.app>

## Running the app

Install dependencies

```bash
npm i
```

First, run the development server:

```bash
npm run dev
```

It needs the backend running locally (see
[song-guesser-api](https://github.com/json-bell/song-guesser-api)), and its address in `.env.local`:

```bash
cp .env.example .env.local
```

The live API only accepts the live app, so it can't be used from `localhost`.
