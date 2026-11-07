# Viswa portfolio

## Contact email on Vercel

The contact form uses same-origin Vercel Functions in `api/contact.ts` and `api/contact/status.ts`. It delivers mail to `viswaoff03@gmail.com` through Resend; the API key stays on the server.

1. Verify a sender domain/address in Resend.
2. In Vercel, open this portfolio project's **Settings → Environment Variables**. Add `RESEND_API_KEY` (your private Resend API key) and `EMAIL_FROM` (an address Resend has verified, for example `Viswa Portfolio <contact@your-verified-domain.com>`). Choose **Production**.
3. Save and redeploy. Check `/api/contact/status`; it should return `configured: true` and provider `resend`.

The API key stays server-side. Never add it to frontend code, commit a real `.env` file, or share it in chat. The contact endpoint validates submissions, sets the visitor's email as `reply_to`, and shows success only when Resend returns an email ID. That response confirms Resend accepted the message; inbox delivery may still depend on downstream mail systems.

The name, email, and message fields stay editable so visitors can draft or preserve a message while setup is incomplete; only the send button is disabled until the endpoint and Resend settings are ready. Never put the API key in frontend code or commit a real `.env` file.

## Run locally

Install dependencies with `npm install`, create `.env` from `.env.example`, set `RESEND_API_KEY` and `EMAIL_FROM` for local sending, then run `npm run dev`. Run `npm run build` to create the production frontend. `npm start` runs the Express server in production mode.
