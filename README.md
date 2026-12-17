# GlowSlot — Salon Booking & Management System

**Live demo:** https://glowslot-zaidiqbalkhan.netlify.app/

GlowSlot is a booking and day-to-day management web app for salons and
barbershops. Customers book a service with a specific staff member at a real
available time slot; the salon sees the whole day — appointments, revenue and
staff workload — in one dashboard instead of a paper register and WhatsApp
threads.

## Features

- **Public booking flow** — choose a service (with PKR prices and durations),
  a staff member, a date and an available time slot. Slots that are already
  booked for that staff member, or already past, are disabled. Validated
  name/phone form, booking summary and a confirmation screen with a booking
  reference.
- **Admin dashboard** — today's appointments, total bookings, revenue for the
  last 7 days with a daily bar chart, upcoming appointments and today's
  schedule.
- **Appointments management** — searchable, filterable table
  (Confirmed / Completed / Cancelled). Completing or cancelling a booking
  updates the dashboard numbers immediately.
- **Services & staff management** — add new services, switch services on/off
  for booking, and see each team member's specialties and today's booking
  count.
- **Realistic seed data** — a sample salon with a week of appointments spread
  across past, today and upcoming days, plus a one-click reset to sample data.
- **Responsive and accessible** — the booking flow works on mobile, controls
  have labels and pressed/checked states, and forms show inline errors.

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS 4
- Lucide icons, Inter font

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

Production build:

```bash
npm run build
npm run preview
```

## Screenshots

_Add screenshots of the dashboard, booking flow and appointments table here._

## Honest limitations

This is a frontend-only build. Data is stored in the browser's
`localStorage`; there is no real backend, no user accounts/authentication, no
online payments and no SMS/WhatsApp notifications. The booking reference and
confirmation screen show where those integrations would plug in. Prices are in
PKR and the sample salon, staff and customers are fictional.
