
import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import type { ISellerApplication } from "./seller-application.interface.js";

const getApplicationCollection = () => {
  return getDB().collection<ISellerApplication>(
    "sellerApplications"
  );
};

// Submit Seller Application
export const createSellerApplication = async (
  applicationData: Omit<
    ISellerApplication,
    "_id" | "status" | "createdAt" | "updatedAt"
  >
) => {
  const now = new Date();

  const application: ISellerApplication = {
    ...applicationData,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  const result = await getApplicationCollection().insertOne(
    application
  );

  return {
    ...application,
    _id: result.insertedId,
  };
};

// Get Logged-in Buyer's Application
export const getMySellerApplication = async (
  userId: string
) => {
  return getApplicationCollection().findOne(
    { userId },
    { sort: { createdAt: -1 } }
  );
};

// Get All Seller Applications (Admin)
export const getAllSellerApplications = async () => {
  return getApplicationCollection()
    .find()
    .sort({ createdAt: -1 })
    .toArray();
};

// Get Pending Seller Applications (Admin)
export const getPendingSellerApplications = async () => {
  return getApplicationCollection()
    .find({ status: "pending" })
    .sort({ createdAt: -1 })
    .toArray();
};

// Get Single Application
export const getSellerApplicationById = async (
  applicationId: string
) => {
  if (!ObjectId.isValid(applicationId)) {
    return null;
  }

  return getApplicationCollection().findOne({
    _id: new ObjectId(applicationId),
  });
};

// Approve Seller Application
export const approveSellerApplication = async (
  applicationId: string,
  adminId: string
) => {
  if (!ObjectId.isValid(applicationId)) {
    return null;
  }

  const application = await getApplicationCollection().findOne({
    _id: new ObjectId(applicationId),
    status: "pending",
  });

  if (!application) {
    return null;
  }

  if (!ObjectId.isValid(application.userId)) {
    return null;
  }

  const userCollection = getDB().collection("user");

  const userUpdate = await userCollection.updateOne(
    {
      _id: new ObjectId(application.userId),
      role: "buyer",
    },
    {
      $set: {
        role: "seller",
      },
    }
  );

  if (userUpdate.matchedCount === 0) {
    return null;
  }

  const result = await getApplicationCollection().updateOne(
    {
      _id: new ObjectId(applicationId),
      status: "pending",
    },
    {
      $set: {
        status: "approved",
        reviewedBy: adminId,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      },
    }
  );

  if (result.modifiedCount === 0) {
    return null;
  }

  return getApplicationCollection().findOne({
    _id: new ObjectId(applicationId),
  });
};

// Reject Seller Application
export const rejectSellerApplication = async (
  applicationId: string,
  adminId: string,
  reason: string
) => {
  if (!ObjectId.isValid(applicationId)) {
    return null;
  }

  return getApplicationCollection().findOneAndUpdate(
    {
      _id: new ObjectId(applicationId),
      status: "pending",
    },
    {
      $set: {
        status: "rejected",
        rejectionReason: reason,
        reviewedBy: adminId,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
    }
  );
};

