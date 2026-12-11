import express from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { upsertUserFromClerk } from "../lib/syncUser.js";

const router = express.Router();

router.post("/sync", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const clerkUser = await clerkClient.users.getUser(userId);
    const user = await upsertUserFromClerk(clerkUser);

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Error syncing user:", error);
    return res.status(500).json({ message: "Failed to sync user" });
  }
});

export default router;
