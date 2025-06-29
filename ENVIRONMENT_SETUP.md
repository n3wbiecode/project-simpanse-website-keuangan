# Environment Setup Guide

## Required Environment Variables

This application requires the following environment variables to be configured:

### 1. MONGO_URI
- **Description**: MongoDB connection string
- **Format**: `mongodb+srv://username:password@cluster.mongodb.net/database_name`
- **Required**: Yes
- **Example**: `mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/arsip_keuangan`

### 2. JWT_SECRET
- **Description**: Secret key for JWT token signing
- **Format**: Any secure random string (minimum 32 characters recommended)
- **Required**: Yes
- **Example**: `my-super-secret-jwt-key-2024-very-long-and-secure`

### 3. NODE_ENV (Optional)
- **Description**: Environment mode
- **Values**: `development`, `production`, `test`
- **Default**: `development`
- **Example**: `production`

### 4. PORT (Optional)
- **Description**: Server port number
- **Default**: `5000`
- **Example**: `3000`

## Setup Instructions

### For Local Development

1. Create a `.env` file in the `backend` directory:
```bash
cd backend
touch .env
```

2. Add the required variables to `.env`:
```env
MONGO_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/your_database
JWT_SECRET=your-super-secret-jwt-key-2024-very-long-and-secure
NODE_ENV=development
PORT=5000
```

3. Test the configuration:
```bash
node test-env.js
```

### For Production (Render.com)

1. Go to your Render.com dashboard
2. Select your service
3. Go to "Environment" tab
4. Add the following environment variables:
   - `MONGO_URI`: Your MongoDB connection string
   - `JWT_SECRET`: Your JWT secret key
   - `NODE_ENV`: `production`

### For Vercel

1. Go to your Vercel project dashboard
2. Go to "Settings" → "Environment Variables"
3. Add the required variables:
   - `MONGO_URI`: Your MongoDB connection string
   - `JWT_SECRET`: Your JWT secret key
   - `NODE_ENV`: `production`

## Testing Environment Configuration

Run the test script to verify your configuration:

```bash
cd backend
node test-env.js
```

Expected output:
```
🔧 Testing Environment Configuration...

📋 Environment Variables:
  MONGO_URI: ✅ Set
  JWT_SECRET: ✅ Set
  NODE_ENV: development
  PORT: 5000

🔌 Testing Database Connection...
✅ Database connection successful!
✅ Environment configuration is correct!
```

## Troubleshooting

### Common Issues

1. **"MONGO_URI environment variable is not set!"**
   - Solution: Add MONGO_URI to your environment variables

2. **"JWT_SECRET environment variable is not set!"**
   - Solution: Add JWT_SECRET to your environment variables

3. **"Database connection failed"**
   - Check your MongoDB connection string
   - Ensure your IP is whitelisted in MongoDB Atlas
   - Verify username and password are correct

4. **500 Internal Server Error**
   - Check server logs for detailed error messages
   - Verify all environment variables are set correctly
   - Test database connection using `test-env.js`

### Health Check Endpoint

Once the server is running, you can check its status at:
```
GET /health
```

This endpoint will return:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "env": {
    "hasMongoUri": true,
    "hasJwtSecret": true,
    "nodeEnv": "production"
  }
}
```

## Security Notes

- Never commit `.env` files to version control
- Use strong, unique JWT secrets in production
- Regularly rotate your JWT secret
- Use environment-specific MongoDB databases
- Enable MongoDB Atlas security features (IP whitelist, etc.) 