import mongoose, { Document, Model, Schema } from "mongoose";

// Interface for UserProfile document
export interface IUserProfile extends Document {
  clerkId: string;
  email: string;
  name: string;
  domainAcquisitionMode: string[];
  riskAppetite: "Conservative" | "Moderate" | "Aggressive";
  investmentStrategy: string[];
  monthlyBudget: string;
  profitTargetPercentage: number;
  annualRevenueTarget:
    | "Under $10K"
    | "$10K to $100K"
    | "$100K to $1 Million"
    | "Over $1 Million";
  preferredTLDs: string[];
  avoidCategories: string[];
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// UserProfile schema definition
const userProfileSchema = new Schema<IUserProfile>(
  {
    clerkId: {
      type: String,
      required: [true, "Clerk ID is required"],
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    domainAcquisitionMode: {
      type: [String],
      enum: [
        "Hand Registration",
        "Deleting Auctions",
        "Expired Auctions",
        "Closeouts",
      ],
      required: [true, "Domain acquisition mode is required"],
    },
    riskAppetite: {
      type: String,
      enum: ["Conservative", "Moderate", "Aggressive"],
      required: [true, "Risk appetite is required"],
    },
    investmentStrategy: {
      type: [String],
      enum: [
        "Long-Term Hold",
        "Medium-Term Growth",
        "Quick Flip",
        "Development",
      ],
      required: [true, "Investment strategy is required"],
    },
    monthlyBudget: {
      type: String,
      required: [true, "Monthly budget is required"],
      trim: true,
    },
    profitTargetPercentage: {
      type: Number,
      required: [true, "Profit target percentage is required"],
      min: [0, "Profit target cannot be negative"],
      max: [500, "Profit target cannot exceed 500%"],
    },
    annualRevenueTarget: {
      type: String,
      enum: [
        "Under $10K",
        "$10K to $100K",
        "$100K to $1 Million",
        "Over $1 Million",
      ],
      required: [true, "Annual revenue target is required"],
    },
    preferredTLDs: {
      type: [String],
      enum: ["Mostly .coms", "Mostly .ai", "Mostly ccTLDs", "Mostly ngTLDs"],
      required: [true, "Preferred TLDs is required"],
    },
    avoidCategories: {
      type: [String],
      enum: [
        "Generic",
        "Brandable",
        "Keyword",
        "Exact Match",
        "Acronym",
        "Geo-specific",
      ],
      default: [],
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
userProfileSchema.index({ clerkId: 1 });
userProfileSchema.index({ email: 1 });
userProfileSchema.index({ onboardingCompleted: 1 });

// Create and export the model
const UserProfile: Model<IUserProfile> =
  mongoose.models.UserProfile ||
  mongoose.model<IUserProfile>("UserProfile", userProfileSchema);

export default UserProfile;
