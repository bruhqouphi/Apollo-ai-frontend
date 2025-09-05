# 🚀 Apollo AI Frontend - Render Deployment Guide

## Prerequisites
- Your backend is already deployed on Render
- Your frontend code is in a Git repository (GitHub, GitLab, or Bitbucket)
- You have a Render account

## 📋 Step-by-Step Deployment Instructions

### 1. Update Backend URL Configuration

✅ **Backend URL Configured**: Your backend URL has been set to `https://apollo-ai-backend-o0ei.onrender.com`

The `render.yaml` file is already configured with your backend URL.

### 2. Deploy to Render

#### Option A: Using render.yaml (Recommended)
1. Push your code to your Git repository
2. Go to [Render Dashboard](https://dashboard.render.com/)
3. Click "New +" → "Blueprint"
4. Connect your repository
5. Render will automatically detect the `render.yaml` file and configure the deployment

#### Option B: Manual Setup
1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New +" → "Static Site"
3. Connect your Git repository
4. Configure the following settings:
   - **Name**: `apollo-ai-frontend`
   - **Branch**: `main` (or your main branch)
   - **Root Directory**: `apollo-frontend` (if in a subdirectory)
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `build`

### 3. Environment Variables

In the Render dashboard, add these environment variables:

```
NODE_ENV=production
REACT_APP_API_BASE_URL=https://apollo-ai-backend-o0ei.onrender.com
```

✅ **Already configured** with your backend URL!

### 4. Configure CORS on Backend

Your backend needs to allow requests from your frontend URL. In your backend code, update CORS settings to include your frontend URL:

```python
# If using FastAPI
from fastapi.middleware.cors import CORSMiddleware

origins = [
    "https://apollo-ai-frontend-[hash].onrender.com",  # Your frontend URL (update after deployment)
    "http://localhost:3000",  # For local development
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 5. Deployment Process

1. **Push to Git**: Commit and push all changes to your repository
2. **Deploy**: Render will automatically build and deploy your frontend
3. **Wait**: Initial deployment takes 2-5 minutes
4. **Access**: Your frontend will be available at `https://your-app-name.onrender.com`

### 6. Post-Deployment Checklist

✅ Frontend loads without errors  
✅ API calls work correctly  
✅ Navigation works (React Router)  
✅ File uploads function  
✅ Charts and visualizations display  
✅ Authentication flows work  

## 🔧 Build Configuration Details

The deployment includes:
- **Build Command**: `npm install && npm run build`
- **Output Directory**: `build/`
- **Redirects**: Configured for React Router SPA
- **Environment**: Production optimized
- **Node Version**: 18+ (specified in package.json)

## 🐛 Troubleshooting

### Common Issues:

1. **API calls fail**: 
   - Check `REACT_APP_API_BASE_URL` is set correctly
   - Verify backend CORS configuration

2. **404 on page refresh**:
   - Ensure `_redirects` file is in `public/` directory
   - Content: `/*    /index.html   200`

3. **Build fails**:
   - Check Node.js version compatibility
   - Verify all dependencies are in package.json

4. **Blank page**:
   - Check browser console for JavaScript errors
   - Verify build process completed successfully

## 📞 Support

If you encounter issues:
1. Check Render build logs in the dashboard
2. Verify environment variables are set
3. Test the backend API endpoints directly
4. Check browser network tab for failed requests

## 🌐 URLs

After deployment, you'll have:
- **Frontend**: `https://apollo-ai-frontend-[hash].onrender.com`
- **Backend**: `https://your-backend-name.onrender.com`

Make sure both URLs are updated in your CORS configuration!
