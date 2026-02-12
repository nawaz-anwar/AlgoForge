# AlgoForge Quick Start Guide

## 🚀 Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name (e.g., "algoforge-trading")
4. Disable Google Analytics (optional)
5. Click "Create project"

## 🔑 Step 2: Get Firebase Credentials

### Backend Credentials (Service Account)

1. In Firebase Console, click the gear icon ⚙️ > Project Settings
2. Go to "Service Accounts" tab
3. Click "Generate new private key"
4. Download the JSON file
5. Open the JSON file and copy these values to `backend/.env`:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `private_key` → `FIREBASE_PRIVATE_KEY` (keep the quotes and \n)
   - `client_email` → `FIREBASE_CLIENT_EMAIL`

### Frontend Credentials (Web App)

1. In Firebase Console, go to Project Settings
2. Scroll down to "Your apps"
3. Click the web icon `</>`
4. Register app (name: "AlgoForge Web")
5. Copy the config values to `frontend/.env`:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_DATABASE_URL=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

## 🔐 Step 3: Enable Firebase Services

### Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password"
5. Click "Save"

### Enable Realtime Database

1. In Firebase Console, go to "Realtime Database"
2. Click "Create Database"
3. Choose location (closest to you)
4. Start in "Test mode" (we'll secure it later)
5. Click "Enable"

### Set Database Rules (Important!)

1. In Realtime Database, go to "Rules" tab
2. Replace with these rules:
   ```json
   {
     "rules": {
       "users": {
         "$uid": {
           ".read": "$uid === auth.uid",
           ".write": "$uid === auth.uid"
         }
       }
     }
   }
   ```
3. Click "Publish"

## 🔑 Step 4: Generate Encryption Key

Run this command to generate a secure encryption key:

```bash
openssl rand -base64 32
```

Copy the output to `backend/.env` as `ENCRYPTION_KEY`

## 📝 Step 5: Configure Environment Files

### Backend (.env)

Edit `algo-forge/backend/.env`:

```env
FIREBASE_PROJECT_ID=your-actual-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour actual private key with \\n preserved\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

PORT=5000
NODE_ENV=development

ENCRYPTION_KEY=your-generated-32-char-key

FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

Edit `algo-forge/frontend/.env`:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

VITE_API_URL=http://localhost:5000/api
```

## 🚀 Step 6: Start the Application

### Terminal 1 - Backend

```bash
cd algo-forge/backend
npm start
```

You should see:
```
[INFO] AlgoForge backend running on port 5000
[INFO] Environment: development
```

### Terminal 2 - Frontend

```bash
cd algo-forge/frontend
npm run dev
```

You should see:
```
VITE ready in XXX ms
Local: http://localhost:5173/
```

## 🎯 Step 7: Test the Application

1. Open http://localhost:5173
2. Click "Sign Up"
3. Create account with email/password
4. You should see the Dashboard

## 🔗 Step 8: Add Delta Exchange (Optional - Testnet First!)

### Get Delta Testnet Credentials

1. Go to [Delta Exchange Testnet](https://testnet.delta.exchange/)
2. Create account
3. Go to Settings > API Keys
4. Create new API key
5. Save API Key and API Secret

### Add Broker in AlgoForge

1. In AlgoForge, go to "Brokers"
2. Click "+ Add Broker"
3. Select "Delta Exchange"
4. Enter your testnet API credentials
5. Click "Add"

## 🧪 Step 9: Run Your First Backtest

1. Go to "Backtest" page
2. Select your broker
3. Enter symbol: `BTCUSD`
4. Select timeframe: `30m`
5. Click "Run Backtest"
6. View results: PnL, Win Rate, Equity Curve

## 🚀 Step 10: Deploy Strategy (Testnet Only!)

1. Go to "Strategies" page
2. Click "Deploy Strategy"
3. Select broker
4. Enter symbol: `BTCUSD`
5. Select timeframe: `30m`
6. Click "Deploy"
7. Monitor in Dashboard

## ⚠️ Important Notes

### Before Using Real Money

- ✅ Test on Delta testnet for at least 1 week
- ✅ Verify all orders execute correctly
- ✅ Check PnL calculations are accurate
- ✅ Monitor for any errors or issues
- ✅ Start with very small position sizes

### Security

- 🔒 Never commit `.env` files to git
- 🔒 Use strong encryption key
- 🔒 Keep Firebase credentials secure
- 🔒 Enable 2FA on Firebase account
- 🔒 Review Firebase security rules

### Monitoring

- 📊 Check backend logs regularly
- 📊 Monitor Firebase usage
- 📊 Track order success rate
- 📊 Watch for duplicate orders
- 📊 Verify daily loss limits work

## 🆘 Troubleshooting

### Backend won't start

**Error**: `Service account object must contain a string "project_id" property`
**Solution**: Check `backend/.env` has correct Firebase credentials

**Error**: `ENCRYPTION_KEY is required`
**Solution**: Generate key with `openssl rand -base64 32`

### Frontend won't connect

**Error**: `Firebase: Error (auth/invalid-api-key)`
**Solution**: Check `frontend/.env` has correct Firebase web config

### Orders not executing

**Error**: `Delta API error: Invalid signature`
**Solution**: Verify API keys are correct and from testnet

## 📚 Next Steps

1. Read `PRODUCTION_GRADE_AUDIT.md` for safety details
2. Review `PROOF_OF_CORRECTNESS.md` for technical details
3. Check `SECURITY_AUDIT.md` for security information
4. Test thoroughly on testnet before real money
5. Start with small positions ($100-$500)
6. Monitor closely for first week

## 🎯 Support

If you encounter issues:
1. Check Firebase Console for errors
2. Check browser console (F12)
3. Check backend terminal logs
4. Verify all environment variables are set
5. Ensure Firebase services are enabled

---

**Remember**: This is production-grade code, but always start small and monitor closely!
