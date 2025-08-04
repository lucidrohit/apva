import { NextRequest, NextResponse } from "next/server";
import { PostService } from "@/lib/db-utils";
import { createPostSchema } from "@/lib/validations/post";
import { ZodError } from "zod";

// GET /api/posts - Get published posts with pagination and search
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search");
    const authorId = searchParams.get("authorId");

    let result;

    if (search) {
      // Search posts
      result = await PostService.searchPosts(search, page, limit);
    } else if (authorId) {
      // Get posts by author
      result = await PostService.getPostsByAuthor(authorId, page, limit);
    } else {
      // Get all published posts
      result = await PostService.getPublishedPosts(page, limit);
    }

    return NextResponse.json({
      posts: result.posts,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

// POST /api/posts - Create a new post
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body with Zod
    const postData = createPostSchema.parse(body);

    // Note: In a real app, you'd get the author ID from the authenticated user
    // For now, you'll need to pass authorId in the request body
    if (!body.authorId) {
      return NextResponse.json(
        { error: "Author ID is required" },
        { status: 400 }
      );
    }

    const post = await PostService.createPost({
      ...postData,
      author: body.authorId,
    });

    return NextResponse.json(
      {
        message: "Post created successfully",
        post,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
