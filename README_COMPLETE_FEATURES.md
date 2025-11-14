# 🛒 Production-Ready MERN E-Commerce Platform

## Complete Quick Commerce Solution with 15 Advanced Customer Features

A comprehensive, production-ready e-commerce platform built with MERN stack, featuring real-time order tracking, live chat support, smart recommendations, and much more!

---

## ⚡ Key Highlights

- ✅ **15 Production-Ready Customer Features**
- ✅ **Real-Time Order Tracking** (Like Zepto/Blinkit)
- ✅ **Live Chat Support** with Socket.io
- ✅ **Smart AI Recommendations**
- ✅ **Multiple Authentication Methods** (Email, Phone OTP, Google OAuth)
- ✅ **Push Notifications System**
- ✅ **Advanced Search & Filtering**
- ✅ **Delivery Slot Scheduling**
- ✅ **Complete Review System**
- ✅ **Multi-Payment Gateway**
- ✅ **Admin Dashboard Included**

---

## 📋 Complete Feature List

### 1. **Multi-Method Authentication**
   - Email & Password
   - Phone Number with OTP
   - Google OAuth 2.0
   - Email OTP Verification

### 2. **Smart Location Services**
   - Auto-detect user location
   - Manual pincode entry
   - Multiple delivery addresses
   - Service area validation

### 3. **Advanced Search**
   - Real-time search suggestions
   - Trending searches
   - Advanced filters (price, brand, rating)
   - Multiple sort options

### 4. **Category-Wise Browsing**
   - Vegetables, Fruits, Dairy, Snacks, etc.
   - Filter within categories
   - Category-specific deals

### 5. **AI-Powered Recommendations**
   - Personalized suggestions
   - Similar products
   - Frequently bought together
   - Best sellers & trending

### 6. **Rich Product Details**
   - Multiple images with zoom
   - Variants & colors
   - Ratings & reviews
   - Similar products section

### 7. **Smart Cart & Wishlist**
   - Persistent cart (saved in DB)
   - Real-time price updates
   - Stock validation

### 8. **Delivery Scheduling**
   - Choose delivery date & time slot
   - Slot availability checking
   - Express delivery option

### 9. **Multi-Payment Integration**
   - Razorpay (UPI, Cards, Wallets)
   - Cash on Delivery
   - Net Banking & EMI

### 10. **Coupons & Offers**
   - Apply discount codes
   - Automatic validation
   - Multiple coupon types

### 11. **Live Order Tracking** 🔥
   - Real-time delivery person location
   - Order status updates
   - Delivery OTP verification
   - Estimated delivery time

### 12. **Order History & Reorder**
   - Complete order history
   - One-click reorder
   - Invoice download

### 13. **Push Notifications**
   - Order updates
   - Offers & promotions
   - Delivery alerts
   - Firebase Cloud Messaging ready

### 14. **Live Chat & Support**
   - Real-time chat with Socket.io
   - Support ticket system
   - FAQ section
   - Chat history

### 15. **Product Reviews & Ratings**
   - Verified purchase reviews
   - Image upload in reviews
   - Helpful/Not helpful voting
   - Admin moderation

---

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js with Express.js 4.18.2
- **Database:** MongoDB 7.3.0 (Mongoose ODM)
- **Real-Time:** Socket.io 4.6.0
- **Authentication:** JWT with bcrypt
- **Payments:** Razorpay 2.8.6
- **Storage:** Cloudinary for images
- **Email:** Nodemailer 6.9.3
- **Image Processing:** Sharp 0.32.1

### Frontend
- **Framework:** React 18.2.0
- **State Management:** Redux Toolkit 1.9.5
- **Routing:** React Router DOM v6
- **Real-Time:** Socket.io Client 4.6.0
- **HTTP Client:** Axios 1.4.0
- **Forms:** Formik + Yup
- **Notifications:** React Toastify

### Database Models (11 Total)
1. User (Enhanced)
2. Product
3. Order (Enhanced)
4. Cart
5. Review ⭐ NEW
6. DeliverySlot ⭐ NEW
7. Notification ⭐ NEW
8. ChatConversation ⭐ NEW
9. ChatMessage ⭐ NEW
10. ServiceArea ⭐ NEW
11. FAQ ⭐ NEW

---

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd Full_MERN_Stack_Ecommerce_Project
```

### 2. Backend Setup

```bash
cd Backend

# Install dependencies
npm install

# Install Socket.io (if not already in package.json)
npm install socket.io

# Create environment file
cp .env.example .env
```

**Configure Backend/.env:**
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# MongoDB
MONGODB_URL=mongodb://localhost:27017/ecommerce

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=30d

# Cloudinary (Get from https://cloudinary.com)
CLOUD_NAME=your-cloudinary-name
API_KEY=your-cloudinary-api-key
API_SECRET=your-cloudinary-api-secret

# Razorpay (Get from https://razorpay.com)
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# Email (Gmail example)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_ID=your-email@gmail.com
MAIL_PASSWORD=your-app-specific-password

# Optional Services
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=your-twilio-number

GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-secret
```

**Start Backend:**
```bash
npm run server
# Server runs on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd ../Frontend

# Install dependencies
npm install

# Install Socket.io Client (if not already in package.json)
npm install socket.io-client

# Start frontend
npm start
# Frontend runs on http://localhost:3000
```

### 4. Admin Dashboard Setup

```bash
cd ../Admin

# Install dependencies
npm install

# Start admin panel
npm start
# Admin runs on http://localhost:3001
```

---

## 🔧 Configuration Steps

### 1. MongoDB Setup
```bash
# Start MongoDB service
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URL in .env with your connection string
```

### 2. Cloudinary Setup (Image Storage)
1. Sign up at https://cloudinary.com
2. Get your Cloud Name, API Key, and API Secret
3. Add to Backend/.env

### 3. Razorpay Setup (Payments)
1. Sign up at https://razorpay.com
2. Go to Settings → API Keys
3. Generate Test/Live keys
4. Add to Backend/.env

### 4. Email Setup (Gmail Example)
1. Enable 2-Step Verification in Gmail
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Add to Backend/.env

### 5. Optional: Firebase Cloud Messaging (Push Notifications)
1. Create project at https://console.firebase.google.com
2. Add web app and get config
3. Download service account JSON
4. Place in `Backend/config/firebase-service-account.json`

### 6. Optional: Twilio (SMS)
1. Sign up at https://www.twilio.com
2. Get Account SID, Auth Token, and Phone Number
3. Add to Backend/.env

---

## 🚀 Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd Backend
npm run server
```

**Terminal 2 - Frontend:**
```bash
cd Frontend
npm start
```

**Terminal 3 - Admin (Optional):**
```bash
cd Admin
npm start
```

### Production Build

**Backend:**
```bash
cd Backend
npm start
```

**Frontend:**
```bash
cd Frontend
npm run build
# Serve build folder with nginx or express static
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Key API Endpoints

#### Authentication
```
POST   /api/auth/send-otp          - Send OTP
POST   /api/auth/verify-otp        - Verify OTP & login
POST   /api/auth/google-auth       - Google OAuth
POST   /api/user/register          - Email registration
POST   /api/user/login             - Email login
```

#### Products & Search
```
GET    /api/product                - Get all products
GET    /api/product/:id            - Get single product
GET    /api/search?q=query         - Search products
GET    /api/search/suggestions     - Auto-suggestions
GET    /api/search/filter          - Advanced filtering
```

#### Recommendations
```
GET    /api/recommendations/personalized
GET    /api/recommendations/similar/:id
GET    /api/recommendations/best-sellers
GET    /api/recommendations/trending
GET    /api/recommendations/deals
```

#### Location & Delivery
```
GET    /api/location/check/:pincode
POST   /api/location/check-location
GET    /api/delivery-slots/available
POST   /api/delivery-slots/weekly
```

#### Orders & Tracking
```
POST   /api/user/cart/create-order
GET    /api/order-tracking/:id/track
GET    /api/order-tracking/:id/live
PUT    /api/order-tracking/:id/cancel
```

#### Reviews
```
POST   /api/reviews                - Create review
GET    /api/reviews/product/:id    - Get product reviews
PUT    /api/reviews/:id/helpful    - Mark helpful
```

#### Notifications
```
GET    /api/notifications          - Get notifications
PUT    /api/notifications/:id/read - Mark as read
```

#### Chat & Support
```
POST   /api/chat/conversation      - Start chat
GET    /api/chat/conversations     - Get chats
POST   /api/chat/conversation/:id/message
GET    /api/faq                    - Get FAQs
```

---

## 🔌 Socket.io Events

### Client-Side Usage

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

// Order Tracking
socket.emit('join_order_tracking', orderId);
socket.on('location_updated', (data) => {
  console.log('Delivery location:', data);
});

// Live Chat
socket.emit('join_chat', conversationId);
socket.emit('send_chat_message', {
  conversationId,
  message
});
socket.on('new_message', (message) => {
  console.log('New message:', message);
});

// Typing Indicator
socket.emit('typing', {
  conversationId,
  isTyping: true
});
```

---

## 📂 Project Structure

```
Full_MERN_Stack_Ecommerce_Project/
│
├── Backend/
│   ├── config/              # Configuration files
│   ├── controller/          # Business logic (15+ controllers)
│   ├── middlewares/         # Auth, error handling
│   ├── models/              # MongoDB models (11 models)
│   ├── routes/              # API routes (15+ route files)
│   ├── utils/               # Utility services (SMS, Email, Push)
│   ├── public/              # Static files
│   ├── index.js             # Main server file with Socket.io
│   ├── package.json
│   └── .env.example
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/             # Redux store
│   │   ├── components/      # Reusable components
│   │   ├── features/        # Redux slices (8+ feature modules)
│   │   ├── pages/           # Page components (22 pages)
│   │   ├── routing/         # Route configuration
│   │   ├── utils/           # Axios config
│   │   └── App.js
│   └── package.json
│
├── Admin/                   # Admin dashboard
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/           # 20+ admin pages
│   │   └── App.js
│   └── package.json
│
├── FEATURES_IMPLEMENTATION.md   # Detailed feature documentation
├── README.md                    # This file
└── .gitignore
```

---

## 🎯 Testing the Application

### 1. User Registration & Login
- Test email/password registration
- Test phone OTP login
- Test Google OAuth (requires setup)

### 2. Location Services
- Enter your pincode to check serviceability
- Add multiple delivery addresses

### 3. Product Browsing
- Search for products
- Use filters (price, brand, category)
- Browse by categories

### 4. Shopping Flow
- Add products to cart
- Apply coupon code
- Select delivery slot
- Complete payment (use Razorpay test mode)

### 5. Order Tracking
- Place an order
- Track order status
- Test live location updates (requires admin to assign delivery person)

### 6. Reviews & Ratings
- Submit product review after order delivery
- Upload images with review
- Vote on helpful reviews

### 7. Notifications
- Check in-app notifications
- Test push notifications (requires FCM setup)

### 8. Chat Support
- Start a chat conversation
- Send messages in real-time
- Browse FAQ section

---

## 🔐 Security Features

- ✅ JWT authentication
- ✅ Password hashing with bcrypt
- ✅ OTP verification
- ✅ Delivery OTP for order completion
- ✅ Protected API routes
- ✅ Admin role-based access
- ✅ CORS configuration
- ✅ Input validation

---

## 📈 Performance Optimizations

- Database indexing for fast queries
- Geospatial indexing for location services
- Efficient Socket.io room management
- Image optimization with Sharp
- Cloudinary CDN for images
- Redux state management
- Lazy loading ready

---

## 🚀 Deployment Guide

### Backend Deployment (Heroku/Railway/Render)

```bash
# 1. Create Procfile
echo "web: node index.js" > Procfile

# 2. Update .env for production
NODE_ENV=production
MONGODB_URL=<your-mongodb-atlas-url>
FRONTEND_URL=<your-frontend-url>

# 3. Deploy
git push heroku main
```

### Frontend Deployment (Vercel/Netlify)

```bash
# 1. Build
npm run build

# 2. Update API base URL in Frontend/src/utils/axiosConfig.js
export const base_url = "https://your-backend-url.com/api/";

# 3. Deploy
vercel --prod
# or
netlify deploy --prod
```

---

## 🤝 Contributing

This is a production-ready e-commerce platform. Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

---

## 📄 License

MIT License - Feel free to use this project for commercial purposes.

---

## 🆘 Support

For issues or questions:
1. Check `FEATURES_IMPLEMENTATION.md` for detailed feature documentation
2. Review API endpoints in this README
3. Check console logs for errors
4. Ensure all environment variables are configured

---

## 🎉 What's Next?

Your platform is ready for business! Here's what you can do:

1. **Customize Branding:** Update logos, colors, and branding
2. **Add Products:** Populate your product catalog
3. **Configure Service Areas:** Define delivery zones
4. **Set Delivery Slots:** Create time slots for deliveries
5. **Test Payments:** Use Razorpay test mode first
6. **Launch Marketing:** Start promoting your platform

---

## 📊 Features Checklist

- [x] User Authentication (Email, Phone, Google)
- [x] Location Services
- [x] Advanced Search
- [x] Category Browsing
- [x] Smart Recommendations
- [x] Product Details
- [x] Cart & Wishlist
- [x] Delivery Scheduling
- [x] Payment Integration
- [x] Coupons & Offers
- [x] Live Order Tracking
- [x] Order History
- [x] Push Notifications
- [x] Live Chat & Support
- [x] Reviews & Ratings

**Total: 15/15 Features Complete ✅**

---

## 🌟 Built With Love

This platform is built to compete with:
- Zepto
- Blinkit (Grofers)
- Swiggy Instamart
- BigBasket
- Amazon Fresh

**Ready to disrupt the quick commerce industry! 🚀**

---

**Happy Selling! 🛒💰**

For detailed feature implementation, see [FEATURES_IMPLEMENTATION.md](./FEATURES_IMPLEMENTATION.md)
