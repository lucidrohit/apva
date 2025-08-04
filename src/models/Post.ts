import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { IUser } from "./User";

// Interface for Post document
export interface IPost extends Document {
  title: string;
  content: string;
  excerpt?: string;
  author: Types.ObjectId | IUser;
  tags: string[];
  published: boolean;
  views: number;
  likes: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

// Post schema definition
const postSchema = new Schema<IPost>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    excerpt: {
      type: String,
      maxlength: [200, "Excerpt cannot exceed 200 characters"],
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required"],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (tags: string[]) {
          return tags.length <= 10;
        },
        message: "Cannot have more than 10 tags",
      },
    },
    published: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Create indexes
postSchema.index({ author: 1 });
postSchema.index({ published: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ title: "text", content: "text" });

// Create and export the model
const Post: Model<IPost> =
  mongoose.models.Post || mongoose.model<IPost>("Post", postSchema);

export default Post;
