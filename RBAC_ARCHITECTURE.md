# RBAC System Architecture

## Directory Structure After Implementation

```
vendor-sahyog-app/
├── server/
│   ├── app.js (UPDATED - Added middleware integration)
│   ├── server.js
│   ├── package.json
│   │
│   ├── config/
│   │   └── dbConnect.js
│   │
│   ├── middleware/ (NEW DIRECTORY)
│   │   ├── auth.js (NEW - Authentication)
│   │   ├── rbac.js (NEW - Role-Based Access Control)
│   │   └── errorHandler.js (NEW - Error Handling)
│   │
│   ├── controllers/
│   │   └── vendorController.js
│   │
│   ├── models/
│   │   ├── Vendor.js
│   │   ├── Employee.js
│   │   ├── billing.js
│   │   ├── BCPModule.js
│   │   ├── InternalAuditModule.js
│   │   ├── KRIModule.js
│   │   ├── ShoppingPatternModule.js
│   │   └── SiteRiskModule.js
│   │
│   └── routes/
│       ├── vendorRoutes.js (UPDATED - Added RBAC)
│       ├── employeeRoutes.js (NEW)
│       ├── billingRoutes.js (NEW)
│       └── moduleRoutes.js (NEW)
│
├── client/
│   └── ... (unchanged)
│
├── RBAC_GUIDE.md (NEW - Complete RBAC guide)
├── RBAC_TESTING.md (NEW - Testing guide)
├── RBAC_IMPLEMENTATION_SUMMARY.md (NEW - This file)
└── README.md (original)
```

---

## Middleware Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      INCOMING REQUEST                            │
└────────────────────────────┬──────────────────────────────────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │  Is Public Route?    │
                  │  (e.g., "/" or docs)│
                  └──────────────┬───────┘
                        │        │
                   Yes  │        │  No
                        │        │
                        │        ▼
                        │   ┌────────────────────┐
                        │   │ auth.js            │
                        │   │ - Extract headers  │
                        │   │ - Validate role    │
                        │   │ - Attach req.user  │
                        │   └────────┬───────────┘
                        │            │
                        │            ▼
                        │   ┌────────────────────┐
                        │   │ Route Handler      │
                        │   │ (e.g., POST, GET)  │
                        │   └────────┬───────────┘
                        │            │
                        │            ▼
                        │   ┌────────────────────┐
                        │   │ rbac.js            │
                        │   │ authorize()        │
                        │   │ Check permission   │
                        │   └────────┬───────────┘
                        │            │
                        │       Permission?
                        │       │        │
                        │   Yes │        │ No
                        │       │        │
                        │       ▼        ▼
                        │    Controller  403 Error
                        │       │
                        │       ▼
                        │    Response
                        │       │
                        │       ▼
                        │    Any Errors?
                        │       │
                        │   Yes │ No
                        │       │
                        │       ▼
                        └─► errorHandler.js
                            │
                            ▼
                   ┌─────────────────────┐
                   │  Final Response     │
                   │  (JSON with status) │
                   └─────────────────────┘
```

---

## Permission Check Logic

```
┌──────────────────────────┐
│  authorize('vendor:create')
│  Check: Can user create?
└────────────┬─────────────┘
             │
             ▼
    ┌─────────────────────┐
    │ Get req.user.role   │
    │ (Admin/Manager/etc) │
    └────────┬────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Lookup in rolePermissions    │
    │ Get all permissions for role │
    └────────┬─────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │ Check 'vendor:create'        │
    │ Is it true?                  │
    └────────┬────────┬────────────┘
             │        │
          Yes│        │No
             │        │
             ▼        ▼
         Next()    403 Error
```

---

## Data Flow for CRUD Operations

### Example: Create Employee (POST /api/employees)

```
1. Client sends:
   POST /api/employees
   Headers: x-user-id, x-user-role, x-vendor-id
   Body: {name, email, phone, ...}

2. app.js receives request
   │
   ├─ Checks if /api/employees is public → NO
   │
   └─ Calls authenticate middleware
      │
      ├─ Extracts headers
      ├─ Validates role (must be Admin/Manager/Staff/Viewer)
      ├─ Creates req.user = {id, role, vendorId}
      └─ Calls next()

3. Routes dispatcher
   └─ Routes to POST /api/employees handler
      │
      ├─ Calls authorize('employee:create')
      │
      └─ rbac.js checks:
         ├─ Is req.user exists? YES
         ├─ Get user's role permissions
         ├─ Check if 'employee:create' = true?
         │  ├─ Admin: true ✅
         │  ├─ Manager: true ✅
         │  ├─ Staff: false ❌
         │  ├─ Viewer: false ❌
         │  └─ If true, call next()
         │  └─ If false, return 403 error

4. Controller executes
   ├─ Validates request body
   ├─ Creates employee record
   └─ Returns response

5. errorHandler middleware
   ├─ Catches any errors
   └─ Formats and sends final response
```

---

## Role Hierarchy & Inheritance (Concept)

```
                        ┌─────────────────┐
                        │     ADMIN       │
                        │  (Super User)   │
                        └────────┬────────┘
                        All Operations
                                 │
                                 │ Can manage
                                 ▼
                        ┌─────────────────┐
                        │    MANAGER      │
                        │  (Department)   │
                        └────────┬────────┘
                   Vendor + Employee + Module
                                 │
                                 │ Can manage
                                 ▼
                        ┌─────────────────┐
                        │     STAFF       │
                        │  (Employee)     │
                        └────────┬────────┘
                   Own Records + Read Access
                                 │
                                 │ Can view
                                 ▼
                        ┌─────────────────┐
                        │     VIEWER      │
                        │   (Auditor)     │
                        └─────────────────┘
                   Read-Only Access
```

---

## Request-Response Cycle Example

### Scenario: Manager trying to create a vendor

```
REQUEST:
POST /api/vendors HTTP/1.1
Host: localhost:3000
x-user-id: mgr123
x-user-role: Manager
Content-Type: application/json

{
  "name": "New Vendor",
  "enterpriseName": "New Ent",
  "phone": "9876543210",
  "email": "vendor@test.com",
  "vendorLicense": "LIC001"
}

═════════════════════════════════════════════════════════════════

SERVER PROCESSING:
1. auth.js
   ├─ Extract: x-user-id: "mgr123"
   ├─ Extract: x-user-role: "Manager"
   ├─ Validate: "Manager" in ['Admin','Manager','Staff','Viewer'] ✅
   └─ Set: req.user = {id: "mgr123", role: "Manager", vendorId: null}

2. authorize('vendor:create')
   ├─ Get rolePermissions["Manager"]
   ├─ Check: permissions["vendor:create"]
   ├─ Value: false ❌
   └─ Permission denied!

═════════════════════════════════════════════════════════════════

RESPONSE:
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "success": false,
  "message": "Access denied. Manager role does not have permission for vendor:create",
  "requiredPermission": "vendor:create",
  "userRole": "Manager"
}
```

---

## Integration Checklist

-   [x] Created middleware/auth.js
-   [x] Created middleware/rbac.js
-   [x] Created middleware/errorHandler.js
-   [x] Updated app.js with middleware integration
-   [x] Created routes/employeeRoutes.js
-   [x] Created routes/billingRoutes.js
-   [x] Created routes/moduleRoutes.js
-   [x] Updated routes/vendorRoutes.js
-   [x] Created RBAC_GUIDE.md documentation
-   [x] Created RBAC_TESTING.md documentation
-   [x] Created RBAC_IMPLEMENTATION_SUMMARY.md
-   [x] Created RBAC_ARCHITECTURE.md (this file)

---

## Controller Integration Pattern

All controllers should follow this pattern:

```javascript
// Example Controller with RBAC
import { validateRequest } from "../utils/validation.js";
import Model from "../models/Model.js";

export const createResource = async (req, res) => {
    try {
        // Validation
        const { error, value } = validateRequest(req.body);
        if (error) {
            return res.status(400).json({
                success: false,
                message: "Validation error",
                error: error.details,
            });
        }

        // Business logic
        const resource = await Model.create(value);

        // Response
        res.status(201).json({
            success: true,
            message: "Resource created successfully",
            data: resource,
        });
    } catch (err) {
        // Error handling (will be caught by errorHandler middleware)
        throw err;
    }
};
```

---

## Environment Variables (Recommended)

Add to your `.env` file:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGO_URI=mongodb://...

# RBAC Settings
ENABLE_RBAC=true
DEFAULT_ROLE=Viewer

# JWT (when ready to implement)
JWT_SECRET=your_secret_key_here
JWT_EXPIRY=7d

# Logging
LOG_LEVEL=info
```

---

## Performance Considerations

1. **Permission Caching**: Cache role permissions in Redis for faster lookups
2. **Token Validation**: Cache JWT validation results
3. **Database Queries**: Use indexes on user and role fields
4. **Middleware Order**: Keep authentication before authorization
5. **Error Handling**: Avoid expensive operations in error handlers

---

## Security Best Practices

1. ✅ **Always authenticate before authorization**
2. ✅ **Use HTTPS in production** (not HTTP)
3. ✅ **Validate all inputs** before processing
4. ✅ **Never expose sensitive data** in error messages (dev only)
5. ✅ **Log all access attempts** for audit trail
6. ✅ **Implement rate limiting** per role
7. ✅ **Use secure headers** (helmet.js recommended)
8. ✅ **Rotate secrets regularly** (JWT keys, etc.)
9. ✅ **Keep dependencies updated**
10. ✅ **Test permission changes** before deployment

---

## Scalability Path

```
Phase 1 (Current):
├─ Header-based auth
├─ Hardcoded permissions
├─ In-memory role definitions
└─ Single server

Phase 2 (Enhancement):
├─ JWT-based auth
├─ Database-backed roles
├─ Caching layer
└─ Multiple servers

Phase 3 (Advanced):
├─ OAuth2/OIDC
├─ Resource-specific permissions
├─ Fine-grained access control
├─ Microservices architecture
└─ Distributed caching
```

---

## Troubleshooting Guide

| Issue            | Cause                | Solution                           |
| ---------------- | -------------------- | ---------------------------------- |
| 401 Unauthorized | Missing headers      | Add x-user-id and x-user-role      |
| 403 Forbidden    | Wrong role           | Check role permissions             |
| 404 Not Found    | Route not registered | Check app.js routes                |
| 500 Server Error | Controller error     | Check server logs                  |
| Invalid role     | Typo in role name    | Use: Admin, Manager, Staff, Viewer |

---

## Files Reference

| File              | Purpose             |
| ----------------- | ------------------- |
| auth.js           | User authentication |
| rbac.js           | Permission checking |
| errorHandler.js   | Error handling      |
| vendorRoutes.js   | Vendor endpoints    |
| employeeRoutes.js | Employee endpoints  |
| billingRoutes.js  | Billing endpoints   |
| moduleRoutes.js   | Module endpoints    |
| RBAC_GUIDE.md     | Complete guide      |
| RBAC_TESTING.md   | Test commands       |

---

End of Architecture Documentation
