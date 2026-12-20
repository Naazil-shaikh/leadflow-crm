import { Customer } from "../models/customer.model.js";
import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";

export const getDashboardStats = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const now = new Date();
    const nextSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [
      totalCustomers,
      openConversations,
      totalConversations,
      totalMessages,
      leadStats,
      channelStats,
      unreadStats,
      overdueFollowUps,
      upcomingFollowUps,
      recentConversations,
    ] = await Promise.all([
      Customer.countDocuments({ ownerId }),

      Conversation.countDocuments({
        ownerId,
        status: "open",
      }),

      Conversation.countDocuments({ ownerId }),

      Message.countDocuments({ ownerId }),

      // Lead pipeline
      Customer.aggregate([
        { $match: { ownerId } },
        {
          $group: {
            _id: "$leadStatus",
            count: { $sum: 1 },
          },
        },
      ]),

      // Channel distribution
      Conversation.aggregate([
        { $match: { ownerId } },
        {
          $group: {
            _id: "$channel",
            count: { $sum: 1 },
          },
        },
      ]),

      // Total unread messages
      Conversation.aggregate([
        { $match: { ownerId } },
        {
          $group: {
            _id: null,
            total: { $sum: "$unreadCount" },
          },
        },
      ]),

      // Overdue follow-ups
      Customer.countDocuments({
        ownerId,
        followUpDate: {
          $type: "date",
          $lt: now,
        },
        leadStatus: { $nin: ["won", "lost"] },
      }),

      // Upcoming follow-ups
      Customer.find({
        ownerId,
        followUpDate: {
          $gte: now,
          $lte: nextSevenDays,
        },
        leadStatus: { $nin: ["won", "lost"] },
      })
        .select("name leadStatus followUpDate")
        .sort({ followUpDate: 1 })
        .limit(10),

      // Recent conversations
      Conversation.find({ ownerId })
        .populate("customerId", "name leadStatus")
        .sort({ lastMessageAt: -1 })
        .limit(5),
    ]);

    const leadPipeline = {
      new: 0,
      contacted: 0,
      qualified: 0,
      won: 0,
      lost: 0,
    };

    for (const item of leadStats) {
      leadPipeline[item._id] = item.count;
    }

    const channelDistribution = {
      website: 0,
      whatsapp: 0,
      instagram: 0,
    };

    for (const item of channelStats) {
      channelDistribution[item._id] = item.count;
    }

    const conversionRate =
      totalCustomers > 0
        ? Number(((leadPipeline.won / totalCustomers) * 100).toFixed(2))
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalCustomers,
          totalConversations,
          openConversations,
          resolvedConversations: totalConversations - openConversations,
          totalMessages,
          unreadMessages: unreadStats[0]?.total || 0,
          conversionRate,
          overdueFollowUps,
        },
        leadPipeline,
        channelDistribution,
        upcomingFollowUps,
        recentConversations,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};
