# Cynbit Architecture Concierge & Project Estimator

A working full-stack prototype built to improve lead qualification and interactive discovery on [cynbit.in](https://cynbit.in).

## What it does
- **Interactive Scope & Cost Estimator**: Lets prospects pick an architecture track (`AI Agents`, `SaaS Platform`, `Web & Mobile`, `Cloud & DevOps`), complexity tier, delivery speed, and integrations to get an instant timeline, USD/INR budget range, recommended stack, and matched Cynbit case study.
- **AI Architecture Concierge**: A conversational assistant (`/api/concierge`) that answers stack/latency/timeline questions and automatically toggles relevant integrations in the estimator.
- **Scoped Lead Capture**: Attaches the user's configured blueprint directly to their inquiry (`/api/leads`) instead of forcing them through a generic 5-field contact form.

## Running locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.
