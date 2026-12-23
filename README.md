# PixelMart — Server Side

The backend API for PixelMart, a full-stack digital marketplace for buying, selling, and managing digital products.

## 🌐 Live API

**Backend URL:** https://pixelmart-server-lemon.vercel.app/

**API Base URL:** https://pixelmart-server-lemon.vercel.app/api/v1

**Frontend URL:** https://pixelmart-client-omega.vercel.app/

## 📌 Project Overview

PixelMart Server is a RESTful API built with Express.js, TypeScript, MongoDB, and Better Auth.

It handles authentication, user management, product management, seller applications, orders, payments, reviews, wishlists, and AI-powered product recommendations.

The backend provides role-based authorization for three user roles:

- Buyer
- Seller
- Admin

It also integrates Stripe for secure payment processing and Google Gemini AI for intelligent product recommendations.

## ✨ Key Features

### Authentication & Authorization
- Better Auth authentication.
- MongoDB adapter integration.
- Secure session and cookie management.
- Role-based access control.
- Protected API routes.
- Buyer, Seller, and Admin roles.

### User Management
- User profile management.
- Role-based user access.
- Featured creators information.
- Admin user management.

### Product Management
- Create and manage digital products.
- Product approval and rejection by administrators.
- Public listing of approved products.
- Product search and filtering.
- Sorting and pagination.
- Trending product functionality.
- Product ratings and review statistics.
- Digital product file management.

### Seller Management
- Seller application submission.
- Admin approval and rejection.
- Seller dashboard statistics.
- Sales and earnings tracking.
- Product management.
- Seller review management.

### Buyer Management
- Purchase history.
- Order management.
- Purchased product downloads.
- Wishlist management.
- Product reviews and ratings.

### Payment Integration
- Stripe Checkout integration.
- Secure payment processing.
- Stripe webhook integration.
- Payment status verification.
- Order status management.
- Platform commission calculation.

### AI Integration
- Google Gemini AI integration.
- AI-powered product recommendations.
- Recommendations based on marketplace product data.
- Budget-based product suggestions.
- Input validation and error handling.

### Database
- MongoDB database integration.
- MongoDB aggregation for dashboard statistics.
- Database indexing for improved query performance.
- Organized module-based architecture.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js 5 | Backend framework |
| TypeScript | Type safety |
| MongoDB | Database |
| Better Auth | Authentication |
| Stripe | Payment processing |
| Google Gemini AI | AI recommendations |
| Cloudinary | File and image storage |
| Zod | Data validation |
| Vercel | Deployment |

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/alhazuddin07/pixelmart-server.git
```

### 2. Navigate to the Project

```bash
cd pixelmart-server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000

CLIENT_URL=http://localhost:3000

BETTER_AUTH_URL=http://localhost:5000
BETTER_AUTH_SECRET=your_better_auth_secret

MONGODB_URI=your_mongodb_connection_string
DB_NAME=pixelmart

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

**Important:** Replace the placeholder values with your own credentials. Never commit your `.env` file or expose API keys and secret credentials publicly.

### 5. Run in Development Mode

```bash
npm run dev
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## 🔗 API Modules

The backend API uses the `/api/v1` prefix.

| Module | Description |
|---|---|
| Auth | Authentication and sessions |
| Users | User and profile management |
| Products | Product listing and management |
| Categories | Product categories |
| Orders | Buyer orders and purchase history |
| Payments | Stripe Checkout and webhooks |
| Reviews | Product reviews and ratings |
| Wishlist | Buyer wishlist |
| Seller | Seller dashboard and management |
| Seller Applications | Seller application workflow |
| Admin | Administrative operations |
| AI | Gemini-powered product recommendations |

## 📁 Project Structure

```text
pixelmart-server/
├── src/
│   ├── config/
│   ├── middlewares/
│   ├── modules/
│   │   ├── ai/
│   │   ├── auth/
│   │   ├── products/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── reviews/
│   │   ├── wishlist/
│   │   └── ...
│   ├── routes/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── dist/
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

## 🔒 Security

- Better Auth session-based authentication.
- Server-side role verification.
- Protected routes and ownership checks.
- Secure environment variable configuration.
- Stripe webhook signature verification.
- Input validation and error handling.
- Private storage for digital product files.

## 💳 Stripe Webhook

Stripe webhook endpoint:

```text
https://pixelmart-server-lemon.vercel.app/api/v1/payments/webhook
```

The webhook verifies Stripe payment events and updates order payment statuses after successful payment confirmation.

## 🤖 Gemini AI Configuration

The AI recommendation endpoint is:

```http
POST /api/v1/ai/ask
```

Example request:

```json
{
  "message": "Recommend a digital product under $20"
}
```

The AI assistant uses approved marketplace products as context to provide relevant recommendations.

## 🚀 Deployment

The backend API is deployed on Vercel.

**Production API:** https://pixelmart-server-lemon.vercel.app/

## 👨‍💻 Developer

**Md Alhaz Uddin**

- GitHub: https://github.com/alhazuddin07

---

⭐ If you find this project interesting, consider giving it a star!
