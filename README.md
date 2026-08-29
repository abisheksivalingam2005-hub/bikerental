# BikeRide – Bike Rental & Booking System

> **"Ride Your Way, Anytime, Anywhere"**

BikeRide is a modern, professional, and fully responsive web application built with React.js, React Router, React Bootstrap, Bootstrap 5, Bootstrap Icons, Fetch API, EmailJS, and browser `localStorage`.

---

## 🌟 Key Features

- **Dynamic Fleet Inventory**: Fetches live bike listings via the Fetch API from public API endpoints with automatic fallback to high-quality curated motorcycle data.
- **Search, Filter & Sorting**: Real-time search by bike name or brand, category filter pills (*Cruiser, Sports, Scooter, Commuter*), price range slider (₹400 – ₹2000), availability toggle, and multi-option sorting.
- **Complete Booking Workflow**: 
  - Automated rental duration calculation (`Return Date - Pickup Date`, minimum 1 day).
  - Dynamic total pricing calculation (`Total Days × Price Per Day`).
  - Automatic Unique Booking ID generation in format: `BR` + current timestamp (e.g. `BR1756123456789`).
  - Comprehensive client-side form validation (Customer Name min 3 chars, valid email regex, 10-digit Indian phone number, driving license number, date validation).
- **LocalStorage Data Persistence**: Persistent storage of reservations under the key `bikeRideBookings` without requiring a backend database. Bookings survive page reloads and browser restarts.
- **EmailJS Email Integration**: Dispatches formatted confirmation emails to the customer with full itinerary details using `@emailjs/browser`. Gracefully fails with warnings without losing local bookings.
- **My Bookings Dashboard**:
  - Search reservations by Booking ID, bike name, or customer name.
  - Filter by status (*All, Confirmed, Cancelled*).
  - Sort by latest, oldest, highest price, lowest price.
  - Card view and responsive Table view.
  - Interactive "View Details" modal and "Cancel Booking" confirmation modal with instant UI and `localStorage` synchronization.
- **Professional Polish Theme**: High-contrast Dark Navy (`#1A2B48`), Accent Orange (`#F27D26`), clean Poppins typography, subtle shadows, and responsive layout across mobile, tablet, laptop, and desktop.

---

## 🛠️ Technologies Used

- **React.js (v19)**: Component-driven modern architecture and hooks (`useState`, `useEffect`, `useMemo`, `useNavigate`, `useSearchParams`).
- **React Router DOM (v7)**: Client-side single-page routing for `/`, `/booking`, and `/my-bookings`.
- **React Bootstrap & Bootstrap 5**: Responsive layout grids, cards, modals, alerts, badges, forms, and spinners.
- **Bootstrap Icons**: Crisp vector iconography throughout the UI.
- **@emailjs/browser**: Direct client-side email dispatch.
- **Fetch API**: External data loading and resilient error handling.
- **HTML5 LocalStorage**: Persistent client-side reservation database.
- **Google Fonts (Poppins)**: Elegant typography styling.

---

## 📁 Project Structure

```
BikeRide/
├── public/
│   └── images/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Sticky responsive navigation with active states & count badge
│   │   ├── Footer.jsx          # Footer with services, quick links, contact in Coimbatore
│   │   ├── Hero.jsx            # Banner with quick location/date search panel
│   │   ├── BikeCard.jsx        # Interactive bike card with specs, badges, and zoom effect
│   │   ├── BookingForm.jsx     # Controlled booking form with full validation & fare calculator
│   │   ├── BookingSummary.jsx  # Reusable booking summary card
│   │   ├── LoadingSpinner.jsx  # Branded loading spinner component
│   │   └── EmptyState.jsx      # Empty state placeholder with action button
│   ├── pages/
│   │   ├── Home.jsx            # Homepage with Hero, Filter, Fleet Grid, Why Us, How It Works, CTA
│   │   ├── Booking.jsx         # Booking page with bike specs, form, summary & confirmation
│   │   └── MyBookings.jsx      # Management dashboard with search, status filters, cancel & detail modals
│   ├── services/
│   │   ├── api.js              # Fetch API with DummyJSON transformation & fallback handling
│   │   └── emailService.js     # EmailJS email dispatcher with graceful error handling
│   ├── data/
│   │   └── fallbackBikes.js    # Curated fallback dataset with 8+ bikes & realistic rates
│   ├── styles/
│   │   └── App.css             # Professional Polish CSS variables, cards, badges & animations
│   ├── App.jsx                 # App router, shared layout & global Toast notifications
│   └── main.jsx                # Application root entry point
├── .env.example
├── package.json
├── index.html
└── README.md
```

---

## 🚀 Installation & Running the Application

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### 3. Production Build
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

---

## 📧 EmailJS Configuration Guide

BikeRide uses EmailJS to send automated booking confirmation emails directly from the frontend.

### Step 1: Create an EmailJS Account
1. Visit [https://www.emailjs.com/](https://www.emailjs.com/) and create a free account.

### Step 2: Add an Email Service
1. Go to **Email Services** in the EmailJS dashboard.
2. Click **Add New Service** (e.g. Gmail, Outlook, or Custom SMTP).
3. Connect your email provider and note down your **Service ID** (e.g. `service_xxxxxxx`).

### Step 3: Create an Email Template
1. Go to **Email Templates** and click **Create New Template**.
2. Set the **Subject** line:
   ```text
   BikeRide Booking Confirmation - {{booking_id}}
   ```
3. In the **Content** area, paste:
   ```text
   Hello {{customer_name}},

   Your BikeRide booking has been successfully confirmed!

   Booking Reference ID: {{booking_id}}
   Bike Model: {{bike_name}}
   Pickup Location: {{pickup_location}}
   Pickup Date & Time: {{pickup_date}}
   Return Date: {{return_date}}
   Rental Duration: {{rental_days}} Day(s)
   Daily Rate: ₹{{price_per_day}}
   Total Amount: ₹{{total_amount}}
   Status: {{status}}

   Customer Contact:
   Phone: {{phone}}
   Email: {{customer_email}}

   Thank you for choosing BikeRide. Ride safe!
   ```
4. Save the template and note your **Template ID** (e.g. `template_xxxxxxx`).

### Step 4: Get Your Public Key
1. Go to **Account** -> **API Keys**.
2. Copy your **Public Key** (e.g. `user_xxxxxxx` or `xxxxxxx`).

### Step 5: Configure Environment Variables
Create a `.env` file in the root directory (or copy from `.env.example`):
```env
VITE_EMAILJS_SERVICE_ID=your_actual_service_id
VITE_EMAILJS_TEMPLATE_ID=your_actual_template_id
VITE_EMAILJS_PUBLIC_KEY=your_actual_public_key
```

> **Note**: If `.env` is omitted or contains placeholder values, the app will continue to work normally, saving all bookings safely in `localStorage` and displaying a helpful notice toast.

---

## 🌐 API Fetching & Fallback Mechanism

- **Primary Source**: `src/services/api.js` requests products from `https://dummyjson.com/products?limit=24`.
- **Transformation**: Generic products are transformed into motorcycle rental items with specifications (engine CC, fuel type, mileage, top speed, and rental price in ₹).
- **Safety & Resilience**: If an HTTP error, CORS error, timeout, or network disconnection occurs, the application seamlessly switches to `src/data/fallbackBikes.js` with 8+ verified motorcycle models (Royal Enfield Classic 350, Yamaha MT-15, KTM Duke 200, Honda Activa 6G, etc.) and presents a non-blocking retry button.

---

## 💾 LocalStorage Booking System

All bookings are serialized under the key:
```javascript
localStorage.getItem("bikeRideBookings");
```

### Booking Object Schema:
```json
{
  "bookingId": "BR1756123456789",
  "customerName": "Rahul Sharma",
  "email": "rahul@example.com",
  "phone": "9876543210",
  "bikeId": "bike-1",
  "bikeName": "Royal Enfield Classic 350",
  "bikeImage": "https://images.unsplash.com/...",
  "pickupLocation": "Coimbatore - Gandhipuram Hub",
  "pickupDate": "2026-08-30",
  "returnDate": "2026-09-02",
  "pickupTime": "09:00 AM",
  "licenseNumber": "TN38 20210001234",
  "message": "Extra helmet requested",
  "rentalDays": 3,
  "pricePerDay": 1200,
  "totalAmount": 3600,
  "status": "Confirmed",
  "createdAt": "2026-08-29T07:45:00.000Z"
}
```

---

## 📄 License
© 2026 BikeRide. All rights reserved.
