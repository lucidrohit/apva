# MongoDB Setup Guide

This project has been configured with MongoDB using Mongoose and Zod for validation.

## 🚀 Quick Setup

### 1. Environment Variables

Copy the `env.template` file to `.env.local`:

```bash
cp env.template .env.local
```

The MongoDB connection string is already configured:

```
MONGODB_URI=mongodb+srv://mrityunjay:mrityunjay@cluster0.rvzswdt.mongodb.net/apva_db?retryWrites=true&w=majority
```

### 2. Test the Connection

Start your development server and test the database connection:

```bash
npm run dev
```

Then visit: `http://localhost:3000/api/test-db`

You should see a success message if the connection works.

## 📁 Project Structure

```
src/
├── lib/
│   ├── mongodb.ts              # Database connection utility
│   ├── db-utils.ts             # Service classes for database operations
│   ├── types.ts                # Global type declarations
│   └── validations/
│       ├── user.ts             # User validation schemas (Zod)
│       └── post.ts             # Post validation schemas (Zod)
├── models/
│   ├── User.ts                 # User Mongoose model
│   └── Post.ts                 # Post Mongoose model
└── app/api/
    └── test-db/
        └── route.ts            # Database connection test endpoint
```

## 🔧 Usage Examples

### User Operations

```typescript
import { UserService } from "@/lib/db-utils";
import { createUserSchema } from "@/lib/validations/user";

// Create a user
const userData = createUserSchema.parse({
  email: "user@example.com",
  name: "John Doe",
  password: "password123",
});

const user = await UserService.createUser(userData);

// Get user by ID
const user = await UserService.getUserById("user_id");

// Get all users with pagination
const { users, total } = await UserService.getAllUsers(1, 10);
```

### Post Operations

```typescript
import { PostService } from "@/lib/db-utils";
import { createPostSchema } from "@/lib/validations/post";

// Create a post
const postData = createPostSchema.parse({
  title: "My First Post",
  content: "This is the content...",
  published: true,
});

const post = await PostService.createPost({
  ...postData,
  author: userId,
});

// Get published posts
const { posts, total } = await PostService.getPublishedPosts(1, 10);
```

### API Route Example

```typescript
// src/app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { UserService } from "@/lib/db-utils";
import { createUserSchema } from "@/lib/validations/user";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const userData = createUserSchema.parse(body);
    const user = await UserService.createUser(userData);

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 400 }
    );
  }
}
```

## 🛠 Available Models

### User Model

- **Fields**: email, name, password, avatar, role, isEmailVerified
- **Validation**: Zod schemas in `src/lib/validations/user.ts`
- **Service**: `UserService` class with CRUD operations

### Post Model

- **Fields**: title, content, excerpt, author, tags, published, views, likes
- **Validation**: Zod schemas in `src/lib/validations/post.ts`
- **Service**: `PostService` class with CRUD operations

## 🔍 Features

- ✅ MongoDB connection with connection pooling
- ✅ Mongoose models with TypeScript interfaces
- ✅ Zod validation schemas
- ✅ Service classes for database operations
- ✅ Pagination support
- ✅ Full-text search on posts
- ✅ User authentication ready structure
- ✅ Database connection testing endpoint

## 📝 Next Steps

1. **Authentication**: Integrate with your existing Clerk setup or implement custom auth
2. **API Routes**: Create API endpoints using the service classes
3. **Forms**: Use React Hook Form with Zod validation schemas
4. **Error Handling**: Implement proper error handling and logging
5. **Indexing**: Add more database indexes based on your query patterns

## 🔐 Security Notes

- Passwords should be hashed before storing (implement in User model pre-save hook)
- Always validate user input using Zod schemas
- Use proper authentication middleware for protected routes
- Consider implementing rate limiting for API endpoints

## 🐛 Troubleshooting

### Connection Issues

1. Check if your IP is whitelisted in MongoDB Atlas
2. Verify the connection string in `.env.local`
3. Ensure the database user has proper permissions

### Common Errors

- **MongoServerError**: Usually connection/authentication issues
- **ValidationError**: Check your Zod schemas and model validations
- **CastError**: Invalid ObjectId format

Visit `/api/test-db` to verify your connection status.
