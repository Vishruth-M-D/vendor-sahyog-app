# RBAC Testing Guide - Quick Reference

## Quick Test Commands

### 1. Test as Admin (Full Access)

```bash
# Create vendor
curl -X POST http://localhost:3000/api/vendors \
  -H "x-user-id: admin1" \
  -H "x-user-role: Admin" \
  -H "Content-Type: application/json" \
  -d '{"name":"Vendor1","enterpriseName":"Ent1","phone":"1234567890","email":"v1@test.com","vendorLicense":"LIC1"}'

# List vendors
curl -X GET http://localhost:3000/api/vendors \
  -H "x-user-id: admin1" \
  -H "x-user-role: Admin"
```

---

### 2. Test as Manager (Limited Access)

```bash
# Create vendor (Should FAIL)
curl -X POST http://localhost:3000/api/vendors \
  -H "x-user-id: mgr1" \
  -H "x-user-role: Manager" \
  -H "Content-Type: application/json" \
  -d '{"name":"Vendor1","enterpriseName":"Ent1","phone":"1234567890","email":"v1@test.com","vendorLicense":"LIC1"}'

# List vendors (Should SUCCESS)
curl -X GET http://localhost:3000/api/vendors \
  -H "x-user-id: mgr1" \
  -H "x-user-role: Manager"

# Create employee (Should SUCCESS)
curl -X POST http://localhost:3000/api/employees \
  -H "x-user-id: mgr1" \
  -H "x-user-role: Manager" \
  -H "Content-Type: application/json" \
  -d '{"name":"Employee1","email":"emp1@test.com"}'
```

---

### 3. Test as Staff (Very Limited)

```bash
# Create vendor (Should FAIL)
curl -X POST http://localhost:3000/api/vendors \
  -H "x-user-id: staff1" \
  -H "x-user-role: Staff" \
  -H "Content-Type: application/json" \
  -d '{"name":"Vendor1",...}'

# List vendors (Should SUCCESS)
curl -X GET http://localhost:3000/api/vendors \
  -H "x-user-id: staff1" \
  -H "x-user-role: Staff"

# Create employee (Should FAIL)
curl -X POST http://localhost:3000/api/employees \
  -H "x-user-id: staff1" \
  -H "x-user-role: Staff" \
  -H "Content-Type: application/json" \
  -d '{"name":"Employee1",...}'

# Update own employee info (Should SUCCESS)
curl -X PUT http://localhost:3000/api/employees/staff1 \
  -H "x-user-id: staff1" \
  -H "x-user-role: Staff" \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'
```

---

### 4. Test as Viewer (Read-Only)

```bash
# List vendors (Should SUCCESS)
curl -X GET http://localhost:3000/api/vendors \
  -H "x-user-id: viewer1" \
  -H "x-user-role: Viewer"

# Create anything (Should FAIL)
curl -X POST http://localhost:3000/api/employees \
  -H "x-user-id: viewer1" \
  -H "x-user-role: Viewer" \
  -H "Content-Type: application/json" \
  -d '{"name":"Employee1",...}'
```

---

### 5. Test Authentication Failures

```bash
# Missing user ID header
curl -X GET http://localhost:3000/api/vendors \
  -H "x-user-role: Admin"

# Invalid role
curl -X GET http://localhost:3000/api/vendors \
  -H "x-user-id: user1" \
  -H "x-user-role: InvalidRole"

# Missing headers entirely
curl -X GET http://localhost:3000/api/vendors
```

---

## Expected Responses

### Success (200/201)

```json
{
    "success": true,
    "message": "Resource retrieved/created successfully"
}
```

### Authorization Denied (403)

```json
{
    "success": false,
    "message": "Access denied. Staff role does not have permission for vendor:create",
    "requiredPermission": "vendor:create",
    "userRole": "Staff"
}
```

### Authentication Failed (401)

```json
{
    "success": false,
    "message": "Authentication required. Please provide x-user-id and x-user-role headers."
}
```

### Not Found (404)

```json
{
    "success": false,
    "message": "Route not found",
    "path": "/api/nonexistent",
    "method": "GET"
}
```

---

## Testing Checklist

### Admin Role ✅

-   [ ] Can create vendors
-   [ ] Can list vendors
-   [ ] Can create employees
-   [ ] Can delete employees
-   [ ] Can manage billing
-   [ ] Can manage modules

### Manager Role ✅

-   [ ] Can list vendors
-   [ ] Can update vendors
-   [ ] Can create employees
-   [ ] Can delete employees
-   [ ] Cannot create vendors
-   [ ] Can manage modules

### Staff Role ✅

-   [ ] Can list vendors
-   [ ] Can read vendor details
-   [ ] Can update own employee info
-   [ ] Cannot create vendors
-   [ ] Cannot create employees
-   [ ] Cannot see billing list
-   [ ] Can read billing details

### Viewer Role ✅

-   [ ] Can read vendors
-   [ ] Can read employees
-   [ ] Can read billing
-   [ ] Can read modules
-   [ ] Cannot create anything
-   [ ] Cannot update anything
-   [ ] Cannot delete anything

---

## Using Postman/Insomnia

### Setup Environment Variables

```
BASE_URL: http://localhost:3000
USER_ID_ADMIN: admin1
USER_ROLE_ADMIN: Admin
USER_ID_MANAGER: mgr1
USER_ROLE_MANAGER: Manager
USER_ID_STAFF: staff1
USER_ROLE_STAFF: Staff
USER_ID_VIEWER: viewer1
USER_ROLE_VIEWER: Viewer
```

### Headers Template

```
x-user-id: {{USER_ID_ADMIN}}
x-user-role: {{USER_ROLE_ADMIN}}
Content-Type: application/json
```

---

## Notes

1. Replace header values with actual user IDs from your database
2. Currently using header-based auth for testing; should switch to JWT in production
3. All responses include `success` boolean for easy parsing
4. Error messages clearly indicate why access was denied
