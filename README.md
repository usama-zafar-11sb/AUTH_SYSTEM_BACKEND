# Authentication System

A secure Node.js authentication system with JWT tokens, role-based access control, and MongoDB integration.

## Features

- User registration and login
- JWT-based authentication with access and refresh tokens
- Role-based authorization (user/admin)
- Password hashing with bcrypt
- Input validation with express-validator
- Security middleware (helmet, cors, rate limiting, XSS protection)
- Soft delete functionality
- Profile management

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
MONGO_URI=mongodb://localhost:27017/auth-system

# JWT Configuration
JWT_ACCESS_SECRET=your-super-secret-access-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here

# Server Configuration
PORT=5000
NODE_ENV=development
```

3. Start the server:

```bash
npm start
```

For development with auto-restart:

```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### User Management (Protected Routes)

- `GET /api/users/me` - Get user profile
- `PUT /api/users/update` - Update user profile
- `PUT /api/users/password` - Change password
- `DELETE /api/users/delete` - Soft delete user

### Admin Only

- `GET /api/users/getall` - Get all users (admin only)

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting
- XSS protection
- MongoDB injection protection
- Secure cookie settings
- Environment variable validation

## Error Handling

The application includes comprehensive error handling for:

- Database connection failures
- JWT token validation
- Input validation errors
- Duplicate email addresses
- Invalid credentials
- Missing environment variables
