# VITA - AI-Powered Nutrition Tracking App

A full-stack web application for tracking nutrition intake with AI-powered recipe recommendations, professional authentication, and real email services.

**Live App:** https://vita-chi-six.vercel.app

---

## ✨ Key Features

### 🔐 **Advanced Authentication System**

- Google OAuth login with one-click signup
- Email/Password authentication with OTP verification
- Forgot password with secure email reset links
- Provider linking (add password to Google account)
- Personalized user greeting ("Hello [username]!")

### 📧 **Real-Time Email Services**

- OTP email verification via SendGrid
- Password reset emails via Firebase
- Professional, branded email templates
- Real-time email delivery confirmation

### 🤖 **AI-Powered Recipe Features**

- Edamam API integration for recipe discovery
- AI recipe recommendations based on ingredients
- Nutritional information for every recipe
- Recipe filtering by dietary preferences
- Detailed nutrition breakdown per recipe

### 📊 **Nutrition Tracking**

- Track daily nutrition intake (Protein, Carbs, Fats)
- Monthly nutrition history
- Visual analytics with Chart.js
- Per-user data isolation
- Real-time data synchronization

### 🎨 **Beautiful User Experience**

- Modern, responsive design
- Intuitive UI/UX
- Clear error messages
- Professional styling
- Mobile-friendly interface

---

## 🛠️ Tech Stack

### **Frontend**

- HTML5, CSS3, JavaScript (ES6+)
- Firebase SDK for authentication
- Chart.js for data visualization
- Edamam Recipe API for AI recommendations

### **Backend & Database**

- Firebase Firestore (real-time database)
- Firebase Authentication (secure login)
- Vercel Serverless Functions (API layer)

### **External APIs**

- **Edamam API** (Recipe & Food Database)
  - Food search and nutritional data
  - Recipe recommendations
  - Dietary preference filtering
- **SendGrid API** (Email Service)
  - OTP email delivery
  - Password reset emails
  - Email template rendering

### **Deployment**

- Vercel (frontend & serverless functions)
- Firebase (backend & database)
- Google Cloud (OAuth management)

---

## 📋 Project Structure

```
vita-nutrition-app/
├── index.html              # Main app with authentication UI
├── script.js              # Core logic, API integrations, AI features
├── style.css              # Professional styling
├── package.json           # Dependencies
├── vercel.json            # Vercel configuration
├── .gitignore             # Git ignore rules
├── .env.local             # Environment variables (not pushed)
└── api/
    └── sendOTP.js         # Serverless function for OTP emails
```

---

## 🔑 API Keys & Integrations

### **1. Edamam API (Food & Recipe Database)**

**Purpose:**

- Search for foods and recipes
- Get nutritional information
- Provide AI recipe recommendations

**Configuration:**

```javascript
const FOOD_API = {
  id: "YOUR_FOOD_API_ID",
  key: "YOUR_FOOD_API_KEY",
};

const RECIPE_API = {
  id: "YOUR_RECIPE_API_ID",
  key: "YOUR_RECIPE_API_KEY",
};
```

**Get Your Keys:**

1. Go: https://www.edamam.com/
2. Sign up for free account
3. Create app for Food Database
4. Create app for Recipe Search
5. Get API ID and Key for each
6. Add to `script.js`

**Free Tier:** 100 requests/day

---

### **2. SendGrid API (Email Service)**

**Purpose:**

- Send OTP emails
- Send password reset emails
- Professional email delivery

**Configuration:**

```bash
# Add to Vercel Environment Variables
SENDGRID_API_KEY=SG.your_actual_key_here
```

**Get Your Key:**

1. Go: https://app.sendgrid.com/
2. Create free account
3. Settings → API Keys
4. Create new API key
5. Verify sender email
6. Add key to Vercel (Settings → Environment Variables)

**Free Tier:** 100 emails/day (then $9.95/month)

---

````

**No additional setup needed** - Already connected!

---

### **3. Google OAuth (Login)**

**Purpose:** Allow users to login with Google account

**Already configured** via Firebase Authentication

---

## 🚀 Installation & Setup

### **1. Clone Repository**
```bash
git clone https://github.com/YOUR-USERNAME/vita-nutrition-app.git
cd vita-nutrition-app
````

### **2. Get API Keys**

#### **Edamam API Keys**

1. Go: https://www.edamam.com/
2. Sign up → Create Food + Recipe apps
3. Copy API IDs and Keys
4. Open `script.js` and update:

```javascript
const FOOD_API = {
  id: "YOUR_FOOD_API_ID",
  key: "YOUR_FOOD_API_KEY",
};

const RECIPE_API = {
  id: "YOUR_RECIPE_API_ID",
  key: "YOUR_RECIPE_API_KEY",
};
```

#### **SendGrid API Key**

1. Go: https://app.sendgrid.com/
2. Sign up → Create API key
3. Verify sender email
4. Set in Vercel: Settings → Environment Variables
5. Name: `SENDGRID_API_KEY`
6. Value: `SG.your_key_here`

### **3. Install Dependencies**

```bash
npm install
```

### **4. Deploy to Vercel**

```bash
vercel --prod
```

---

## 🔐 Security Features

✅ **Authentication**

- Firebase secure authentication
- OAuth 2.0 with Google
- Email verification required

✅ **Data Protection**

- Per-user data isolation in Firestore
- Secure password hashing
- HTTPS only

✅ **API Security**

- Vercel function CORS headers
- Environment variables for API keys
- No secrets in frontend code
- 24-hour password reset token expiry

✅ **Best Practices**

- .gitignore for sensitive files
- Environment variables for secrets
- Secure API endpoints
- Firebase security rules

---

## 📊 Data Flow

```
User Interface (Frontend)
        ↓
Firebase Authentication
        ↓
Firestore Database ←→ User Data
        ↓
Edamam API ← Recipe & Nutrition Data
        ↓
Vercel Functions
        ↓
SendGrid ← OTP & Password Reset Emails
```

---

## 🎯 How to Use

### **Sign Up with Email**

1. Click "CREATE NEW ACCOUNT"
2. Enter email → "SEND OTP"
3. Check email for OTP code
4. Enter OTP → Set password
5. Account created! ✅

### **Login with Email**

1. Enter email and password
2. Click "LOGIN"
3. Access your dashboard ✅

### **Login with Google**

1. Click "CONTINUE WITH GOOGLE"
2. Choose Google account
3. Instantly logged in ✅

### **Forgot Password**

1. Click "Forgot Password?"
2. Enter email
3. Check email for reset link
4. Click link → Set new password
5. Login with new password ✅

### **Get Recipe Recommendations**

1. Search for food/recipe
2. View nutrition breakdown
3. Filter by dietary preferences
4. Get AI-powered recommendations ✅

---

## 🌟 Portfolio Highlights

This project demonstrates:

**Full-Stack Development**

- Frontend: HTML, CSS, JavaScript
- Backend: Firebase, Vercel Functions
- Database: Firestore
- Authentication: OAuth, Email

**API Integration**

- Multiple API integrations (Edamam, SendGrid, Firebase)
- Proper API key management
- Error handling & rate limiting
- Real-time data synchronization

**Security & Best Practices**

- Secure authentication flows
- Email verification
- Password reset tokens
- Data isolation & privacy

**Cloud Services**

- Vercel deployment
- Firebase backend
- Serverless functions
- Cloud database

**Email Services**

- Real-time email sending
- Professional templates
- Transactional emails
- Delivery tracking

**AI Features**

- AI-powered recipe recommendations
- Machine learning data (Edamam)
- Smart filtering & search
- Personalization

---

## 📱 Live Demo

**Try the app:** https://vita-chi-six.vercel.app

**Test Features:**

1. Sign up with OTP
2. Login with Google
3. Use forgot password
4. Search for recipes
5. Track nutrition
6. View AI recommendations

**Test Account:**

- Create your own account with any email
- Or login with your Google account

---

## 🚀 Performance

- ⚡ Instant Google login
- 📧 OTP emails in < 30 seconds
- 🔄 Real-time data sync
- 📊 Fast recipe search
- 💾 Efficient database queries

---

## 📈 Future Enhancements

- [ ] Advanced nutrition analytics
- [ ] Social sharing & recipes
- [ ] Mobile app (React Native)
- [ ] Custom domain
- [ ] Two-factor authentication
- [ ] User profiles & preferences
- [ ] Dietary restriction tracking
- [ ] Voice search

---

## 🤝 Contributing

Feel free to fork, modify, and improve!

---

## 📞 Contact & Links

- **GitHub:** https://github.com/YOUR-USERNAME/vita-nutrition-app
- **Live App:** https://vita-chi-six.vercel.app
- **LinkedIn:** www.linkedin.com/in/sannyukta-navsarikar
