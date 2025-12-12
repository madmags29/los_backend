# Database Schema Reference

## Collections Overview

Your MongoDB database will have 3 main collections:

```
Database: los
├── users
├── invitecodes
└── otps
```

---

## 1. Users Collection

Stores user account information and roles.

### Schema
```javascript
{
  _id: ObjectId,                    // MongoDB unique ID
  phoneNumber: String,              // +1234567890 (unique)
  name: String,                     // "John Doe"
  email: String,                    // "john@example.com"
  role: String,                     // "superadmin" | "admin" | "user"
  invitedBy: ObjectId,              // Reference to User who invited them
  inviteCodeUsed: ObjectId,         // Reference to InviteCode used
  isActive: Boolean,                // true | false (for deactivation)
  createdAt: Date,                  // Auto-generated timestamp
  updatedAt: Date                   // Auto-updated timestamp
}
```

### Example Documents

**Superadmin (first user)**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439011"),
  phoneNumber: "+1234567890",
  name: "Admin User",
  email: "admin@example.com",
  role: "superadmin",
  invitedBy: null,
  inviteCodeUsed: null,
  isActive: true,
  createdAt: ISODate("2024-12-11T10:00:00Z"),
  updatedAt: ISODate("2024-12-11T10:00:00Z")
}
```

**Admin (promoted by superadmin)**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439013"),
  phoneNumber: "+9876543210",
  name: "Admin Name",
  email: "admin2@example.com",
  role: "admin",
  invitedBy: ObjectId("507f1f77bcf86cd799439011"),     // Invited by superadmin
  inviteCodeUsed: ObjectId("507f1f77bcf86cd799439012"), // Used code ABC12345
  isActive: true,
  createdAt: ISODate("2024-12-11T11:00:00Z"),
  updatedAt: ISODate("2024-12-11T11:00:00Z")
}
```

**Regular User**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439015"),
  phoneNumber: "+1111111111",
  name: "John User",
  email: null,
  role: "user",
  invitedBy: ObjectId("507f1f77bcf86cd799439013"),     // Invited by admin
  inviteCodeUsed: ObjectId("507f1f77bcf86cd799439014"), // Used code BULK0001
  isActive: true,
  createdAt: ISODate("2024-12-11T13:00:00Z"),
  updatedAt: ISODate("2024-12-11T13:00:00Z")
}
```

### Indexes
- `phoneNumber` (unique) - Fast login by phone
- `role` - Filter users by role
- `isActive` - Filter active/inactive users

### Constraints
- `phoneNumber` must be unique
- `phoneNumber` must match pattern: +[0-9]{10,15}
- `role` must be one of: "user", "admin", "superadmin"
- `email` is optional

---

## 2. InviteCodes Collection

Tracks all invite codes, their usage, and limits.

### Schema
```javascript
{
  _id: ObjectId,                    // MongoDB unique ID
  code: String,                     // "ABC12345" (unique)
  createdBy: ObjectId,              // Reference to User who created it
  usageLimit: Number,               // 1 for single user, N for bulk
  usageCount: Number,               // Current usage count
  usedBy: [ObjectId],               // Array of User IDs who used it
  isActive: Boolean,                // true | false
  expiresAt: Date,                  // Optional expiry date
  createdAt: Date                   // Auto-generated timestamp
}
```

### Example Documents

**Single-Use Code**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439012"),
  code: "ABC12345",
  createdBy: ObjectId("507f1f77bcf86cd799439011"),  // Created by superadmin
  usageLimit: 1,
  usageCount: 1,
  usedBy: [ObjectId("507f1f77bcf86cd799439013")],  // Used by 1 user
  isActive: false,                                  // Inactive (limit reached)
  expiresAt: ISODate("2024-12-18T00:00:00Z"),
  createdAt: ISODate("2024-12-11T12:00:00Z")
}
```

**Bulk Code (10 Users)**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439014"),
  code: "BULK0001",
  createdBy: ObjectId("507f1f77bcf86cd799439011"),  // Created by superadmin
  usageLimit: 10,
  usageCount: 3,
  usedBy: [
    ObjectId("507f1f77bcf86cd799439015"),
    ObjectId("507f1f77bcf86cd799439016"),
    ObjectId("507f1f77bcf86cd799439017")
  ],
  isActive: true,                                   // Still has quota
  expiresAt: ISODate("2025-01-10T00:00:00Z"),
  createdAt: ISODate("2024-12-11T12:00:00Z")
}
```

**Expired Code**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439016"),
  code: "EXPIRE1",
  createdBy: ObjectId("507f1f77bcf86cd799439011"),
  usageLimit: 5,
  usageCount: 2,
  usedBy: [...],
  isActive: false,                                  // Inactive (expired)
  expiresAt: ISODate("2024-12-10T00:00:00Z"),     // Past date
  createdAt: ISODate("2024-12-01T00:00:00Z")
}
```

### Indexes
- `code` (unique) - Fast code lookup
- `createdBy` - Find codes created by user
- `isActive` - Filter active codes

### Constraints
- `code` must be unique
- `code` must be 8 characters (hex)
- `usageLimit` minimum: 1
- `usageCount` cannot exceed `usageLimit`
- When `usageCount` == `usageLimit`, automatically set `isActive` to false

### Status Logic
```
isActive = true     → Code can be used
isActive = false    → Code cannot be used
  Reason A: Usage limit reached (usageCount >= usageLimit)
  Reason B: Manually deactivated by creator
  Reason C: Expiry date passed (expiresAt < now)
```

---

## 3. OTPs Collection

Temporary OTP storage with auto-expiry.

### Schema
```javascript
{
  _id: ObjectId,                    // MongoDB unique ID
  phoneNumber: String,              // "+1234567890"
  otp: String,                      // "123456" (6 digits)
  isVerified: Boolean,              // true | false
  createdAt: Date                   // Auto-expires after 5 minutes
}
```

### Example Documents

**Pending OTP**
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439017"),
  phoneNumber: "+1234567890",
  otp: "123456",
  isVerified: false,
  createdAt: ISODate("2024-12-11T15:30:00Z")  // Expires at 15:35
}
```

**Used OTP** (deleted after verification)
```javascript
// OTP document automatically deleted after verification
// (Not actually stored in database)
```

### Features
- **Auto-expiry**: MongoDB TTL index removes documents after 5 minutes
- **Single use**: Document deleted immediately after verification
- **SMS delivery**: In production, OTP sent via Twilio. In development, logged to console.

### Indexes
- `phoneNumber` - Find OTPs for a phone
- `createdAt` (TTL index) - Auto-delete after 5 minutes

### Constraints
- `otp` must be 6 digits
- `createdAt` + 5 minutes = auto-delete

---

## Data Relationships Diagram

```
┌─────────────────────────────────────────────────────┐
│                    SUPERADMIN                       │
│              (phoneNumber: +1234567890)             │
└────────────────────┬────────────────────────────────┘
                     │
        ┌────────────┴──────────────┬────────────────┐
        │                           │                │
        ▼                           ▼                ▼
   [Code 1]                    [Code 2]        [Code 3]
   Single Use                   Bulk x10        Expired
   (limit: 1)                  (limit: 10)
   USED ✅                      PARTIAL ⏳       EXPIRED ❌
        │
        ▼
   ┌─────────────┐
   │  ADMIN      │
   │ (invited by │
   │ Superadmin) │
   └──────┬──────┘
          │
          ▼
     [Code 4]
     Admin's Code
     (limit: 5)
          │
          ├──────┬──────┬──────┐
          ▼      ▼      ▼      ▼
        USER1  USER2  USER3  USER4
      (invited by Admin)
```

---

## Common Queries

### MongoDB Query Examples

**Get all users invited by superadmin**
```javascript
db.users.find({
  invitedBy: ObjectId("507f1f77bcf86cd799439011")
})
```

**Get all active invite codes**
```javascript
db.invitecodes.find({
  isActive: true,
  expiresAt: { $gt: new Date() }
})
```

**Get users created by a specific code**
```javascript
db.users.find({
  inviteCodeUsed: ObjectId("507f1f77bcf86cd799439014")
})
```

**Get all admins**
```javascript
db.users.find({
  role: "admin"
})
```

**Get codes created by a user**
```javascript
db.invitecodes.find({
  createdBy: ObjectId("507f1f77bcf86cd799439011")
})
```

**Count users per invite code**
```javascript
db.invitecodes.aggregate([
  {
    $project: {
      code: 1,
      usageCount: { $size: "$usedBy" }
    }
  }
])
```

---

## Data Migration & Backup

### Export Data
```bash
# Export users collection
mongoexport --db los --collection users --out users.json

# Export all collections
mongoexport --db los --out los_backup.json --jsonArray
```

### Import Data
```bash
# Import users collection
mongoimport --db los --collection users --file users.json

# Import all collections
mongoimport --db los --file los_backup.json --jsonArray
```

---

## Maintenance Operations

### Check Collection Sizes
```javascript
db.users.stats()
db.invitecodes.stats()
db.otps.stats()
```

### Clean up old OTPs
```javascript
// Automatic with TTL index, but manual cleanup:
db.otps.deleteMany({
  createdAt: { $lt: new Date(Date.now() - 5 * 60000) }
})
```

### Deactivate old codes
```javascript
// Find expired codes and deactivate
db.invitecodes.updateMany(
  { expiresAt: { $lt: new Date() }, isActive: true },
  { $set: { isActive: false } }
)
```

### List all invitations (hierarchy)
```javascript
db.users.find(
  { role: "user" },
  { phoneNumber: 1, invitedBy: 1, createdAt: 1 }
).sort({ createdAt: -1 })
```

---

## Database Sizing Estimates

| Collection | Avg Doc Size | 1K Users | 10K Users |
|-----------|--------------|----------|-----------|
| users | ~150 bytes | 150 KB | 1.5 MB |
| invitecodes | ~200 bytes | 20 KB | 200 KB |
| otps | ~100 bytes | 10 KB | 100 KB |
| **Total** | | **180 KB** | **1.8 MB** |

---

## Security Considerations

✅ **Implemented:**
- Phone numbers are unique (no duplicates)
- OTPs auto-expire after 5 minutes
- Codes are unique and randomly generated
- Role-based access control on all operations

⚠️ **For Production:**
- Enable MongoDB authentication
- Use network encryption (TLS)
- Regular backups
- Monitor collection sizes
- Implement data retention policies
- Hash sensitive data if needed

---

## Troubleshooting

### "E11000 duplicate key error" for phoneNumber
- User trying to signup with existing phone
- Solution: Update existing user instead of creating new

### OTP not expiring
- TTL index not created
- Solution: Recreate collection with proper TTL index

### Code appears in database but marked as used
- usageCount reached usageLimit
- Solution: Either create new code or increase usageLimit

---

## Notes

- All dates are stored as ISO 8601 format (UTC)
- Phone numbers should always be stored with + prefix
- OTP documents are automatically deleted after 5 minutes by MongoDB TTL
- Invite codes don't auto-delete, they just become inactive
- User documents can be deactivated (soft delete) by setting isActive to false

