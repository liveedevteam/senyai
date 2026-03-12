# Senyai

Next.js app with MongoDB (Mongoose), LINE Messaging API webhook, and an admin portal.

## Features

- **LINE Webhook** (`POST /api/webhook/line`): Receives LINE events; on "follow" (user adds the bot as friend), creates a new user and a one-time redemption coupon, and optionally replies with the coupon code.
- **Admin portal** (`/admin`): Email/password login; Dashboard, User list, and Coupon list.

## Environment variables

Copy `.env.example` to `.env.local` and set:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `NEXTAUTH_SECRET` | Random string for NextAuth (e.g. `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | App URL (e.g. `http://localhost:3000`) |
| `LINE_CHANNEL_SECRET` | LINE channel secret (Basic settings) |
| `LINE_CHANNEL_ACCESS_TOKEN` | LINE channel access token (Messaging API) |

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure `.env.local` with the variables above.

3. Create the first admin user (run from project root):

   ```bash
   MONGODB_URI="your-uri" node scripts/seed-admin.mjs admin@example.com YourPassword
   ```

4. Run the app:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000/admin](http://localhost:3000/admin), sign in with the admin email/password. You will be redirected to the Dashboard.

## LINE setup

1. In LINE Developers Console, create a channel (Messaging API).
2. Set the webhook URL to `https://your-domain/api/webhook/line`.
3. Put the channel secret and channel access token in `.env.local` as `LINE_CHANNEL_SECRET` and `LINE_CHANNEL_ACCESS_TOKEN`.

When a user adds your bot as a friend, the webhook creates a LINE user and a one-time coupon and sends the coupon code in a reply message.

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Build for production
- `npm start` – Start production server
- `npm run lint` – Run ESLint
