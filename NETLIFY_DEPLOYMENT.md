# Netlify Deployment Guide

## Overview
Your Task Manager app is now ready for Netlify deployment! The changes made include:

### Files Modified:
1. **`netlify.toml`** - Netlify configuration file
2. **`client/src/config/axios.js`** - New axios configuration for environment-based API URLs
3. **`client/package.json`** - Removed proxy setting
4. **All React components** - Updated to use new axios config

## Deployment Steps

### Step 1: Deploy Backend First
You need to deploy your backend API to a service like Railway, Render, or Heroku.

#### Option A: Railway (Recommended)
1. Go to [railway.app](https://railway.app) and sign up
2. Connect your GitHub repository
3. Create a new project and select your repo
4. Set environment variables:
   ```
   NODE_ENV=production
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-jwt-secret
   EMAIL_USER=your-email
   EMAIL_PASS=your-email-password
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```
5. Railway will auto-deploy and give you a URL like `https://your-app.railway.app`

#### Option B: Render
1. Go to [render.com](https://render.com) and sign up
2. Connect GitHub and create a new Web Service
3. Set build command: `npm install`
4. Set start command: `npm run server`
5. Add environment variables as above

### Step 2: Update Backend URL
Once you have your backend URL, update the `netlify.toml` file:

```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-actual-backend-url.railway.app/api/:splat"
  status = 200
  force = true
```

### Step 3: Deploy Frontend to Netlify

#### Option A: Git Integration (Recommended)
1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and sign up
3. Click "New site from Git"
4. Connect your GitHub repository
5. Set build settings:
   - **Base directory**: `client`
   - **Build command**: `npm install && npm run build`
   - **Publish directory**: `build`
6. Add environment variable:
   - `REACT_APP_API_URL`: `https://your-backend-url.railway.app`
7. Click "Deploy site"

#### Option B: Manual Deploy
1. Build your app locally:
   ```bash
   cd client
   npm install
   npm run build
   ```
2. Go to Netlify and drag/drop the `client/build` folder

### Step 4: Configure CORS
Update your backend server to allow your Netlify domain:

In `server/index.js`, update the CORS settings:
```javascript
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'https://your-netlify-site.netlify.app'
  ],
  credentials: true
}));
```

### Step 5: Update Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Update authorized redirect URIs:
   - Add: `https://your-backend-url.railway.app/api/auth/google/callback`
3. Update authorized JavaScript origins:
   - Add: `https://your-netlify-site.netlify.app`

## Environment Variables Summary

### Frontend (Netlify)
- `REACT_APP_API_URL`: Your backend URL

### Backend (Railway/Render/Heroku)
- `NODE_ENV`: production
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: Your JWT secret key
- `EMAIL_USER`: Your email for notifications
- `EMAIL_PASS`: Your email password
- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret

## Testing Your Deployment

1. **Test Backend**: Visit `https://your-backend-url.railway.app/api/auth/test`
2. **Test Frontend**: Visit your Netlify URL and try:
   - User registration
   - User login
   - Creating tasks
   - Editing tasks

## Troubleshooting

### Common Issues:
1. **CORS errors**: Make sure backend CORS includes your Netlify domain
2. **API not found**: Check the redirects in `netlify.toml`
3. **Authentication fails**: Verify JWT_SECRET is the same in both environments
4. **Database connection**: Check MongoDB URI is correct

### Useful Commands:
```bash
# Test backend locally
curl http://localhost:5000/api/auth/test

# Test backend in production
curl https://your-backend-url.railway.app/api/auth/test

# Build frontend locally
cd client && npm run build
```

## Cost Breakdown

- **Netlify**: Free tier available
- **Railway**: $5/month for hobby plan
- **MongoDB Atlas**: Free tier available (512MB)
- **Total**: ~$5/month for production hosting

## Next Steps

1. Set up custom domain (optional)
2. Configure SSL (automatic with Netlify/Railway)
3. Set up monitoring
4. Configure backups
5. Set up CI/CD for automatic deployments

Your app is now ready for production deployment! 🚀

