# Google OAuth Setup Guide

## Environment Variables Required

Add these environment variables to your `.env` file:

```env
# Google OAuth Credentials
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Session Secret
SESSION_SECRET=your-session-secret-here

# Client URL
CLIENT_URL=http://localhost:3000
```

## Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" in the left sidebar
5. Click "Create Credentials" → "OAuth 2.0 Client IDs"
6. Choose "Web application"
7. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback` (for development)
   - `https://yourdomain.com/api/auth/google/callback` (for production)
8. Copy the Client ID and Client Secret to your `.env` file

## Features Added

✅ **Backend Integration:**
- Passport.js with Google OAuth 2.0 strategy
- User model updated to support Google OAuth users
- Google OAuth routes for authentication
- Session management for OAuth flow

✅ **Frontend Integration:**
- Google sign-in button on Login page
- Google sign-in button on Register page
- Google OAuth callback page
- Updated AuthContext with Google authentication methods

✅ **User Experience:**
- Seamless Google authentication
- Automatic account linking for existing users
- Profile picture support from Google
- No password required for Google OAuth users

## How It Works

1. User clicks "Continue with Google" button
2. Redirects to Google OAuth consent screen
3. User authorizes the application
4. Google redirects back to `/api/auth/google/callback`
5. Backend creates/links user account and generates JWT token
6. Frontend receives token and logs user in
7. User is redirected to dashboard

## Testing

1. Make sure your `.env` file has the correct Google OAuth credentials
2. Start the server: `npm run server`
3. Start the client: `npm run client`
4. Go to login or register page
5. Click "Continue with Google"
6. Complete the OAuth flow

## Notes

- Google OAuth users don't need email verification (Google emails are pre-verified)
- Existing users with the same email will have their Google account linked
- Profile pictures from Google are automatically saved
- The OAuth flow works for both login and registration
