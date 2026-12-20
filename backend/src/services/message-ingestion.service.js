import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Customer } from "../models/customer.model.js";
import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";

const channels = ["website", "whatsapp", "instagram"];

const normalize = (value) => (typeof value === "string" ? value.trim() : "");

const serviceError = (message, statusCode = 400) =>
  Object.assign(new Error(message), { statusCode });

export const ingestMessage = async ({
  ownerId,
  channel,
  name,
  email,
  phone,
  instagramHandle,
  content,
  externalMessageId,
  isSimulated = false,
}) => {
  // 1. Normalize incoming data

  name = normalize(name);
  email = normalize(email).toLowerCase();
  phone = normalize(phone).replace(/[\s()-]/g, "");
  instagramHandle = normalize(instagramHandle).replace(/^@/, "").toLowerCase();

  content = normalize(content);
  externalMessageId = normalize(externalMessageId);

  // 2. Validate incoming data

  if (!mongoose.isValidObjectId(ownerId)) {
    throw serviceError("Invalid business ID");
  }

  if (!channels.includes(channel)) {
    throw serviceError("Invalid channel");
  }

  if (!name || name.length > 120) {
    throw serviceError("Valid customer name is required");
  }

  if (!content || content.length > 5000) {
    throw serviceError("Message must contain 1–5000 characters");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw serviceError("Invalid email address");
  }

  if (phone && !/^\+?\d{7,15}$/.test(phone)) {
    throw serviceError("Invalid phone number");
  }

  if (!email && !phone && !instagramHandle) {
    throw serviceError("Customer identity is required");
  }

  const ownerExists = await User.exists({ _id: ownerId });

  if (!ownerExists) {
    throw serviceError("Business not found", 404);
  }

  // 3. Build customer identity conditions

  const identities = [];

  if (email) identities.push({ email });
  if (phone) identities.push({ phone });

  if (instagramHandle) {
    identities.push({ instagramHandle });
  }

  // Transactions require MongoDB Atlas or a replica set.
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(async () => {
      // 4. Find existing customer

      const matches = await Customer.find({
        ownerId,
        $or: identities,
      })
        .limit(2)
        .session(session);

      if (matches.length > 1) {
        throw serviceError("Conflicting customer identities", 409);
      }

      let customer = matches[0];

      // 5. Create customer if not found

      if (!customer) {
        [customer] = await Customer.create(
          [
            {
              ownerId,
              name,
              ...(email && { email }),
              ...(phone && { phone }),
              ...(instagramHandle && { instagramHandle }),
              leadStatus: "new",
            },
          ],
          { session },
        );
      }

      // 6. Find or create conversation

      const conversation = await Conversation.findOneAndUpdate(
        {
          ownerId,
          customerId: customer._id,
          channel,
        },
        {
          $setOnInsert: {
            ownerId,
            customerId: customer._id,
            channel,
            status: "open",
            unreadCount: 0,
          },
        },
        {
          upsert: true,
          new: true,
          session,
        },
      );

      // 7. Prevent duplicate webhook messages

      if (externalMessageId) {
        const existingMessage = await Message.findOne({
          ownerId,
          conversationId: conversation._id,
          externalMessageId,
        }).session(session);

        if (existingMessage) {
          return {
            duplicate: true,
            customer,
            conversation,
            message: existingMessage,
          };
        }
      }

      // 8. Store incoming message

      const [message] = await Message.create(
        [
          {
            ownerId,
            conversationId: conversation._id,
            direction: "incoming",
            content,
            ...(externalMessageId && { externalMessageId }),
            deliveryStatus: "received",
            isSimulated,
          },
        ],
        { session },
      );

      // 9. Update conversation preview

      const updatedConversation = await Conversation.findOneAndUpdate(
        {
          _id: conversation._id,
          ownerId,
        },
        {
          $set: {
            lastMessage: message.content,
            lastMessageAt: message.createdAt,
            status: "open",
          },
          $inc: {
            unreadCount: 1,
          },
        },
        {
          new: true,
          session,
        },
      );

      return {
        duplicate: false,
        customer,
        conversation: updatedConversation,
        message,
      };
    });
  } finally {
    await session.endSession();
  }
};
