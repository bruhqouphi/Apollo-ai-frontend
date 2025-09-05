# Apollo AI Frontend - Deployment Guide

## Production Deployment Setup

### Prerequisites
- Node.js 18+ (for building)
- Docker (for containerized deployment)
- Access to your backend API

### Environment Configuration

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Configure your environment variables in `.env`:
   ```env
   # Set your backend API URL
   REACT_APP_API_BASE_URL=https://your-backend-domain.com
   ```

### Build for Production

#### Option 1: Standard Build
```bash
npm install
npm run build
```

The built files will be in the `build/` directory. Serve them with any static file server.

#### Option 2: Docker Build
```bash
docker build -t apollo-frontend .
docker run -p 80:80 apollo-frontend
```

### Deployment Notes

1. **API Configuration**: The frontend is configured to work with relative URLs by default. Set `REACT_APP_API_BASE_URL` if your backend is on a different domain.

2. **Nginx Proxy**: The included Dockerfile sets up nginx to proxy `/api/` requests to `http://backend:8000`. Modify the Dockerfile if your backend URL is different.

3. **Static Assets**: All images and assets are included in the build.

4. **Browser Compatibility**: Built for modern browsers with ES6+ support.

### Removed Files

The following development files have been removed for production:
- Test files (*.test.tsx, setupTests.ts)
- Development components (TestError.tsx)
- Web vitals reporting
- Testing dependencies

### Security Notes

- All hardcoded localhost URLs have been replaced with environment variables
- No sensitive data is included in the frontend build
- HTTPS is recommended for production deployment

### Troubleshooting

- If API calls fail, verify `REACT_APP_API_BASE_URL` is set correctly
- For CORS issues, ensure your backend allows requests from your frontend domain
- Check browser console for any JavaScript errors
