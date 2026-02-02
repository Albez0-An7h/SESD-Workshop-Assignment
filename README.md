# Library Management API

A backend API for library management with JWT authentication and role-based access control.

## Setup

```bash
npm install
npm run dev
```

Create `.env` file:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update current user profile

### Authors
- `GET /api/authors` - List all authors
- `GET /api/authors/:id` - Get author by ID
- `POST /api/authors` - Create author (Admin only)
- `PUT /api/authors/:id` - Update author (Admin only)
- `DELETE /api/authors/:id` - Delete author (Admin only)

### Categories
- `GET /api/categories` - List all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create category (Admin only)
- `PUT /api/categories/:id` - Update category (Admin only)
- `DELETE /api/categories/:id` - Delete category (Admin only)

### Books
- `GET /api/books` - Search books with filters
- `GET /api/books/:id` - Get book by ID
- `GET /api/books/isbn/:isbn` - Get book by ISBN
- `POST /api/books` - Create book (Admin only)
- `PUT /api/books/:id` - Update book (Admin only)
- `DELETE /api/books/:id` - Delete book (Admin only)

### Loans
**Member endpoints:**
- `POST /api/loans/issue` - Issue book to current user
- `GET /api/loans/my-loans` - Get current user's active loans
- `GET /api/loans/my-history` - Get current user's loan history

**Admin endpoints:**
- `POST /api/loans/admin/issue` - Issue book to any user
- `POST /api/loans/return` - Return book
- `GET /api/loans` - List all loans with filters
- `GET /api/loans/overdue` - Get overdue loans
- `GET /api/loans/:id` - Get loan details

## Query Parameters

### Pagination
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

### Book Search
- `search` - Search in title, ISBN
- `author` - Filter by author ID
- `category` - Filter by category ID
- `available` - Filter by availability (true/false)
- `sortBy` - Sort by (title, createdAt, author)
- `sortOrder` - Sort order (asc, desc)

### Loan Queries
- `userId` - Filter by user ID
- `bookId` - Filter by book ID
- `status` - Filter by loan status
- `overdue` - Show only overdue loans (true/false)

