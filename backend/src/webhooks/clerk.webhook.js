import express from "express";
import User from "../models/user.model.js";
import { verifyWebhook } from "@clerk/express/webhooks";
import { upsertUserFromClerk } from "../lib/syncUser.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const signingSecret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
  if (!signingSecret) {
    return res.status(503).json({ message: "Webhook secret is not provided" });
  }

  let evt;
  try {
    // verifyWebhook reads the raw body from express.raw and verifies the Svix signature.
    evt = await verifyWebhook(req, { signingSecret });
  } catch (error) {
    console.error("Error verifying Clerk webhook:", error);
    return res.status(400).json({ message: "Webhook verification failed" });
  }

  try {
    if (evt.type === "user.created" || evt.type === "user.updated") {
      await upsertUserFromClerk(evt.data);
    }

    if (evt.type === "user.deleted") {
      if (evt.data.id) {
        await User.findOneAndDelete({ clerkId: evt.data.id });
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error processing Clerk webhook:", error);
    return res.status(500).json({ message: "Failed to process webhook" });
  }
});

export default router;
