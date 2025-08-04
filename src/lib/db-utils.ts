import connectToDatabase from "./mongodb";
import User, { IUser } from "@/models/User";
import Post, { IPost } from "@/models/Post";
import UserProfile, { IUserProfile } from "@/models/UserProfile";

// User utilities
export class UserService {
  static async createUser(userData: Partial<IUser>): Promise<IUser> {
    await connectToDatabase();
    const user = new User(userData);
    return await user.save();
  }

  static async getUserById(id: string): Promise<IUser | null> {
    await connectToDatabase();
    return await User.findById(id).select("-password");
  }

  static async getUserByEmail(email: string): Promise<IUser | null> {
    await connectToDatabase();
    return await User.findOne({ email }).select("-password");
  }

  static async updateUser(
    id: string,
    updateData: Partial<IUser>
  ): Promise<IUser | null> {
    await connectToDatabase();
    return await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");
  }

  static async deleteUser(id: string): Promise<boolean> {
    await connectToDatabase();
    const result = await User.findByIdAndDelete(id);
    return !!result;
  }

  static async getAllUsers(
    page = 1,
    limit = 10
  ): Promise<{ users: IUser[]; total: number }> {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await User.countDocuments();
    return { users, total };
  }
}

// Post utilities
export class PostService {
  static async createPost(postData: Partial<IPost>): Promise<IPost> {
    await connectToDatabase();
    const post = new Post(postData);
    return await post.save();
  }

  static async getPostById(id: string): Promise<IPost | null> {
    await connectToDatabase();
    return await Post.findById(id).populate("author", "name email avatar");
  }

  static async updatePost(
    id: string,
    updateData: Partial<IPost>
  ): Promise<IPost | null> {
    await connectToDatabase();
    return await Post.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("author", "name email avatar");
  }

  static async deletePost(id: string): Promise<boolean> {
    await connectToDatabase();
    const result = await Post.findByIdAndDelete(id);
    return !!result;
  }

  static async getPostsByAuthor(
    authorId: string,
    page = 1,
    limit = 10
  ): Promise<{ posts: IPost[]; total: number }> {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const posts = await Post.find({ author: authorId })
      .populate("author", "name email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await Post.countDocuments({ author: authorId });
    return { posts, total };
  }

  static async getPublishedPosts(
    page = 1,
    limit = 10
  ): Promise<{ posts: IPost[]; total: number }> {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const posts = await Post.find({ published: true })
      .populate("author", "name email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await Post.countDocuments({ published: true });
    return { posts, total };
  }

  static async searchPosts(
    query: string,
    page = 1,
    limit = 10
  ): Promise<{ posts: IPost[]; total: number }> {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const searchQuery = {
      $text: { $search: query },
      published: true,
    };
    const posts = await Post.find(searchQuery)
      .populate("author", "name email avatar")
      .sort({ score: { $meta: "textScore" }, createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await Post.countDocuments(searchQuery);
    return { posts, total };
  }
}

// UserProfile utilities
export class UserProfileService {
  static async createUserProfile(
    profileData: Partial<IUserProfile>
  ): Promise<IUserProfile> {
    await connectToDatabase();
    const profile = new UserProfile(profileData);
    return await profile.save();
  }

  static async getUserProfileByClerkId(
    clerkId: string
  ): Promise<IUserProfile | null> {
    await connectToDatabase();
    return await UserProfile.findOne({ clerkId });
  }

  static async updateUserProfile(
    clerkId: string,
    updateData: Partial<IUserProfile>
  ): Promise<IUserProfile | null> {
    await connectToDatabase();
    return await UserProfile.findOneAndUpdate({ clerkId }, updateData, {
      new: true,
      runValidators: true,
      upsert: true,
    });
  }

  static async completeOnboarding(
    clerkId: string
  ): Promise<IUserProfile | null> {
    await connectToDatabase();
    return await UserProfile.findOneAndUpdate(
      { clerkId },
      { onboardingCompleted: true },
      { new: true }
    );
  }

  static async isOnboardingCompleted(clerkId: string): Promise<boolean> {
    await connectToDatabase();
    const profile = await UserProfile.findOne({ clerkId });
    return profile?.onboardingCompleted || false;
  }
}

// Generic database utilities
export class DatabaseUtils {
  static async isConnected(): Promise<boolean> {
    try {
      await connectToDatabase();
      return true;
    } catch (error) {
      console.error("Database connection failed:", error);
      return false;
    }
  }

  static async getCollectionStats() {
    await connectToDatabase();
    const userCount = await User.countDocuments();
    const postCount = await Post.countDocuments();
    const publishedPostCount = await Post.countDocuments({ published: true });
    const userProfileCount = await UserProfile.countDocuments();
    const completedOnboardingCount = await UserProfile.countDocuments({
      onboardingCompleted: true,
    });

    return {
      users: userCount,
      posts: postCount,
      publishedPosts: publishedPostCount,
      userProfiles: userProfileCount,
      completedOnboarding: completedOnboardingCount,
    };
  }
}
