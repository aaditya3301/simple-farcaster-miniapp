# Simple Farcaster Mini App

A simple "Hello World" Farcaster Mini App that demonstrates basic Mini App functionality including basic user-context display, UI, and SDK integration. This serves as the foundation for building the Cast Colony game.

## Project Structure

```
simple-farcaster-miniapp/
├── .well-known/
│   └── farcaster.json  # Farcaster Mini App manifest
├── assets/             # App icons and images
├── index.html          # Main HTML file
├── style.css           # Styling
├── script.js           # JavaScript logic
├── package.json        # Dependencies and scripts
├── vercel.json         # Vercel deployment configuration
└── README.md           # This file
```

## Requirements

- Node.js 22.11.0 or higher
- npm (comes with Node.js)
- Vercel CLI (for deployment)

## Dependencies

- `@farcaster/miniapp-sdk`: Official Farcaster Mini App SDK

## Setup Instructions

### 1. Clone and Install

```bash
# Navigate to the project directory
cd simple-farcaster-miniapp

# Install dependencies
npm install
```

### 2. Local Development

```bash
# Start development server on port 3000
npm run dev

# Or use preview mode on port 4173
npm run preview
```

The app will be available at `http://localhost:3000`

### 3. Environment Variables

For production deployment, you may need to configure environment variables in your Vercel dashboard:

- `NODE_ENV`: Set to "production" for production builds
- Any custom configuration variables for your specific deployment

## Deployment Instructions

### Deploy to Vercel

#### Option 1: Using Vercel CLI (Recommended)

1. Install Vercel CLI globally:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy to preview:
```bash
npm run deploy:preview
```

4. Deploy to production:
```bash
npm run deploy
```

#### Option 2: Using Vercel Dashboard

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project" and import your repository
4. Vercel will automatically detect the configuration from `vercel.json`
5. Click "Deploy"

### Deployment Configuration

The `vercel.json` file includes:
- Proper routing for the Farcaster manifest at `/.well-known/farcaster.json`
- CORS headers for cross-origin requests
- Security headers for iframe embedding
- Cache control for optimal performance

### Post-Deployment Steps

1. **Verify Deployment**: Ensure your app is accessible via HTTPS
2. **Test Manifest**: Verify the manifest is accessible at `https://yourdomain/.well-known/farcaster.json`
3. **Test in Farcaster**: Use Farcaster developer tools to test your Mini App
4. **Domain Verification**: Complete domain verification for Farcaster registration

## Available Scripts

- `npm run dev` - Start development server on port 3000
- `npm run build` - Prepare files for deployment (static files)
- `npm run start` - Start production server locally
- `npm run preview` - Preview build on port 4173
- `npm run deploy` - Deploy to Vercel production
- `npm run deploy:preview` - Deploy to Vercel preview
- `npm run clean` - Clean build artifacts (no-op for static files)

## Features

- ✅ Basic HTML structure with responsive design
- ✅ Farcaster SDK integration with authentication
- ✅ User profile display (username and display name)
- ✅ Current date/time display
- ✅ Loading states and error handling
- ✅ Mobile-friendly responsive design
- ✅ Proper Farcaster Mini App manifest configuration
- ✅ Vercel deployment configuration

## Farcaster Integration

### Manifest Configuration

The app includes a Farcaster manifest at `/.well-known/farcaster.json` with:
- App metadata (name, description, icons)
- Splash screen configuration
- Category and tags for discovery
- Domain verification settings

### SDK Integration

The app uses the official `@farcaster/miniapp-sdk` to:
- Authenticate users with their Farcaster accounts
- Display user profile information
- Handle loading states properly
- Integrate with Farcaster clients

## Troubleshooting

### Common Issues

1. **Node.js Version**: Ensure you're using Node.js 22.11.0 or higher
2. **Port Conflicts**: If port 3000 is in use, the server will automatically use the next available port
3. **HTTPS Required**: Farcaster Mini Apps require HTTPS in production
4. **Manifest Access**: Ensure `/.well-known/farcaster.json` is publicly accessible

### Development Tips

- Use browser developer tools to debug SDK integration
- Test responsive design on various screen sizes
- Verify the app works both standalone and within Farcaster clients
- Check console for any SDK initialization errors

## Next Steps

1. Deploy the app to production
2. Create and configure the Farcaster manifest
3. Test in Farcaster environment
4. Complete domain verification
5. Submit for Farcaster app discovery

This foundation can be extended to build more complex Farcaster Mini Apps like Cast Colony.
## Authentication boundary

Client-side Farcaster context is not proof of server-side authentication or wallet ownership. Validate signed identity before using it to authorize any backend access. This demo has no verified production authentication service.
