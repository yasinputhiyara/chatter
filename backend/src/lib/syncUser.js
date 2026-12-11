import User from "../models/user.model.js";

/**
 * Upserts a Clerk user (from Backend API User or webhook UserJSON) into MongoDB.
 */
export async function upsertUserFromClerk(clerkUser) {
  const emailAddresses = clerkUser.emailAddresses ?? clerkUser.email_addresses ?? [];
  const primaryEmailId =
    clerkUser.primaryEmailAddressId ?? clerkUser.primary_email_address_id;

  const primaryEmail = emailAddresses.find((e) => e.id === primaryEmailId);
  const email =
    primaryEmail?.emailAddress ??
    primaryEmail?.email_address ??
    emailAddresses[0]?.emailAddress ??
    emailAddresses[0]?.email_address;

  if (!email) {
    throw new Error(`Clerk user ${clerkUser.id} does not have an email address`);
  }

  const firstName = clerkUser.firstName ?? clerkUser.first_name;
  const lastName = clerkUser.lastName ?? clerkUser.last_name;
  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") ||
    clerkUser.username ||
    email.split("@")[0];

  const profilePic = clerkUser.imageUrl ?? clerkUser.image_url ?? "";

  return User.findOneAndUpdate(
    { clerkId: clerkUser.id },
    { clerkId: clerkUser.id, email, fullName, profilePic },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
}
