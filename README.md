# FitWit

A full-stack fitness nutrition and gym accessories e-commerce web application built with React, TypeScript, Tailwind CSS, and Express.

## Features

- **Product Catalog & Filtering:** Browse 32 products across 8 categories grouped into *Consumables* and *Gear & Accessories*, with real-time search, category filters, and detailed product views.
- **Authentication:** Sign up and sign in with email format/duplicate validation, password strength checks, and a password visibility toggle.
- **Account-Scoped Cart & Checkout:** User-isolated shopping carts with stock-limit enforcement, checkout form validation, and a processing feedback screen.
- **Order History & Cancellation:** View past orders on the Profile page and cancel active orders with automatic stock restoration.
- **Interactive FAQs:** Authenticated users can submit custom questions directly from the FAQ section.
- **Concurrency-Safe Persistence:** Local JSON file storage (`users.json`, `products.json`, `orders.json`, `messages.json`) protected by a promise-based `withLock` queue to prevent race conditions.

## Tech Stack

- **Frontend:** React, TypeScript, Redux Toolkit, React Router, Tailwind CSS, Axios, Vite
- **Backend:** Node.js, Express, TypeScript, CORS, Dotenv
- **Deployment:** Vercel (Frontend) & Render (Backend)

## URLs

- **Frontend:** https://fit-wit-fawn.vercel.app
- **Backend:** https://fitwit-backend-icl8.onrender.com/ 