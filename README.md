# LOS Backend - Invite-Only Authentication System

Complete backend implementation for the LOS frontend with invite-only authentication, OTP-based login, and role-based access control.

## Features

✅ **Invite-Only System**
- Superadmin creates initial account
- Superadmin/Admin can generate invite codes
- Unique one-time use codes for single users
- Bulk codes with usage limits (e.g., 10 users per code)

✅ **Phone-Based Authentication**
- OTP verification via SMS (Twilio)
- Users login with phone number + OTP
- Invite code required during registration (except superadmin)

✅ **Role-Based Access Control**
- **Superadmin**: Full system control, user management, invite code management
- **Admin**: Can create invite codes, invite people
- **User**: Standard user, no invite capabilities

✅ **Invite Management**
- Track invite code usage
- Set expiry dates
- View users created by each code
- Deactivate codes

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **SMS OTP**: Twilio
- **Environment Management**: dotenv

## Project Structure

```
los_backend/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── twilio.js            # Twilio configuration
│   ├── controllers/
│   │   ├── authController.js    # OTP, login, user retrieval
│   │   ├── inviteController.js  # Invite code management
│   │   └── userController.js    # User management
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification
│   │   └── roleMiddleware.js    # Role-based access control
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── InviteCode.js        # Invite code schema
│   │   └── OTP.js               # OTP schema
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── inviteRoutes.js      # Invite endpoints
│   │   └── userRoutes.js        # User management endpoints
│   ├── utils/
│   │   ├── validators.js        # Validation helpers
│   │   └── auth.js              # Auth utilities
│   └── server.js                # Main app entry point
├── .env.example                 # Environment variables template
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## Installation & Setup

### 1. Prerequisites
- Node.js (v14+)
- MongoDB (local or cloud)
- Twilio Account (for SMS OTP)

### 2. Install Dependencies
```bash
cd los_backend
npm install
```

### 3. Setup Environment Variables
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your values
```

**Environment Variables:**
```
MONGODB_URI=mongodb://localhost:27017/los
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
ALLOW_FIRST_SIGNUP=true  # Set to true for first superadmin signup
```

### 4. Start MongoDB
```bash
# If running locally
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env
```

### 5. Start the Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication Routes (`/api/auth`)

#### 1. Send OTP
```
POST /api/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890"
}
```
**Response:**
```json
{
  "message": "OTP sent successfully"
}
```

#### 2. Verify OTP & Login/Signup
```
POST /api/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "otp": "123456",
  "inviteCode": "ABC12345",  // Optional for existing users, required for new users
  "name": "John Doe",        // Optional
  "email": "john@example.com" // Optional
}
```
**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "phoneNumber": "+1234567890",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### 3. Get Current User
```
GET /api/auth/me
Authorization: Bearer {token}
```
**Response:**
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "phoneNumber": "+1234567890",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Invite Routes (`/api/invites`)

#### 1. Create Invite Code
```
POST /api/invites
Authorization: Bearer {token}
Content-Type: application/json

{
  "usageLimit": 10,    // Optional, default = 1
  "expiryDays": 30     // Optional, no expiry if not set
}
```
**Response:**
```json
{
  "message": "Invite code created successfully",
  "inviteCode": {
    "id": "507f1f77bcf86cd799439011",
    "code": "ABC12345",
    "usageLimit": 10,
    "expiresAt": "2025-01-10T00:00:00.000Z"
  }
}
```

#### 2. Get My Invite Codes
```
GET /api/invites/my-codes
Authorization: Bearer {token}
```
**Response:**
```json
{
  "inviteCodes": [
    {
      "id": "507f1f77bcf86cd799439011",
      "code": "ABC12345",
      "usageLimit": 10,
      "usageCount": 3,
      "isActive": true,
      "expiresAt": "2025-01-10T00:00:00.000Z",
      "createdAt": "2024-12-11T00:00:00.000Z"
    }
  ]
}
```

#### 3. Get Users by Invite Code
```
GET /api/invites/users/{inviteCodeId}
Authorization: Bearer {token}
```
**Response:**
```json
{
  "inviteCode": {
    "code": "ABC12345",
    "usageLimit": 10,
    "usageCount": 3
  },
  "users": [
    {
      "phoneNumber": "+1234567890",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2024-12-11T00:00:00.000Z"
    }
  ]
}
```

#### 4. Deactivate Invite Code
```
PUT /api/invites/{inviteCodeId}/deactivate
Authorization: Bearer {token}
```
**Response:**
```json
{
  "message": "Invite code deactivated successfully"
}
```

### User Management Routes (`/api/users`)

#### 1. Get All Users (Superadmin Only)
```
GET /api/users
Authorization: Bearer {token}
```
**Response:**
```json
{
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "phoneNumber": "+1234567890",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2024-12-11T00:00:00.000Z",
      "invitedBy": {
        "_id": "507f1f77bcf86cd799439012",
        "phoneNumber": "+0987654321",
        "name": "Admin User"
      }
    }
  ]
}
```

#### 2. Update User Role (Superadmin Only)
```
PUT /api/users/{userId}/role
Authorization: Bearer {token}
Content-Type: application/json

{
  "role": "admin"  // Can be: "user", "admin", "superadmin"
}
```
**Response:**
```json
{
  "message": "User role updated successfully",
  "user": {
    "phoneNumber": "+1234567890",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "admin"
  }
}
```

#### 3. Deactivate User (Superadmin Only)
```
PUT /api/users/{userId}/deactivate
Authorization: Bearer {token}
```

#### 4. Reactivate User (Superadmin Only)
```
PUT /api/users/{userId}/reactivate
Authorization: Bearer {token}
```

## Step-by-Step Usage Guide

### Initial Setup (First Time)

1. **Create Superadmin Account**
   - Send OTP with your phone number
   - Verify OTP without invite code (or set `ALLOW_FIRST_SIGNUP=true`)
   - You're now the superadmin

2. **Create Invite Codes** (As Superadmin/Admin)
   ```
   POST /api/invites
   {
     "usageLimit": 1      // For single user
   }
   ```

3. **Share Invite Code** with users
   - Single user: Share the code directly
   - Multiple users: Create code with `usageLimit: 10` for 10 users

4. **Users Signup**
   - Request OTP with phone number
   - Verify OTP with invite code
   - Account created automatically

5. **Promote to Admin**
   - Superadmin updates user role to "admin"
   - Admin can now create their own invite codes

## Error Handling

All errors follow this format:
```json
{
  "message": "Error description",
  "error": "error details (in development)"
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (No/Invalid token)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found
- `500` - Server Error

## Security Considerations

✅ **Implemented:**
- JWT token-based authentication
- Password-less OTP authentication
- Role-based access control (RBAC)
- CORS enabled
- Input validation
- Secure token expiry

⚠️ **For Production:**
- Enable HTTPS/TLS
- Use environment-specific secrets
- Implement rate limiting
- Add request logging
- Use secure CORS configuration
- Enable MongoDB authentication
- Use Twilio production account
- Implement request validation schemas (Joi/Yup)
- Add API request logging

## Database Schemas

### User Schema
```javascript
{
  phoneNumber: String (unique),
  name: String,
  email: String,
  role: String (user|admin|superadmin),
  invitedBy: ObjectId (ref: User),
  inviteCodeUsed: ObjectId (ref: InviteCode),
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### InviteCode Schema
```javascript
{
  code: String (unique),
  createdBy: ObjectId (ref: User),
  usageLimit: Number,
  usageCount: Number,
  usedBy: [ObjectId] (ref: User),
  isActive: Boolean,
  expiresAt: Date,
  createdAt: Date
}
```

### OTP Schema
```javascript
{
  phoneNumber: String,
  otp: String,
  isVerified: Boolean,
  createdAt: Date (expires after 5 minutes)
}
```

## Testing

Use Postman or cURL to test endpoints:

```bash
# 1. Send OTP
curl -X POST http://localhost:5000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1234567890"}'

# 2. Verify OTP (check console for OTP in dev mode)
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1234567890","otp":"123456"}'

# 3. Get current user
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Future Enhancements

- [ ] Email OTP option
- [ ] Two-factor authentication (2FA)
- [ ] User profile customization
- [ ] Invite code analytics
- [ ] Email notifications
- [ ] Activity logging
- [ ] User deactivation reasons
- [ ] Bulk user import/export
- [ ] API request rate limiting
- [ ] Advanced user filtering/search

## Troubleshooting

**MongoDB Connection Error**
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in .env

**Twilio SMS Not Sending**
- In development, OTP prints to console
- Add valid Twilio credentials for production

**Invalid Token Error**
- Ensure token is included: `Authorization: Bearer TOKEN`
- Token format: `Bearer` + space + token

**Port Already in Use**
- Change PORT in .env
- Or kill process using port: `netstat -ano | findstr :5000`

## Support

For issues or questions, check:
1. Console logs for error messages
2. MongoDB logs for database errors
3. Twilio console for SMS delivery

## License

ISC
