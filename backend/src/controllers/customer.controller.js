import mongoose from "mongoose";
import { Customer } from "../models/customer.model.js";

const leadStatuses = ["new", "contacted", "qualified", "won", "lost"];

// Get all customers
export const getCustomers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;

    const filter = { ownerId: req.user._id };

    if (status) {
      if (!leadStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid lead status",
        });
      }

      filter.leadStatus = status;
    }

    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { phone: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [customers, total] = await Promise.all([
      Customer.find(filter)
        .sort({ updatedAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),

      Customer.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      customers,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

// Get a single customer
export const getCustomerById = async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findOne({
      _id: customerId,
      ownerId: req.user._id,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    console.error("Get customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer",
    });
  }
};

// Update customer details
export const updateCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "instagramHandle",
      "leadStatus",
      "followUpDate",
      "tags",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: customerId,
        ownerId: req.user._id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid customer details",
      });
    }

    console.error("Update customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update customer",
    });
  }
};

// Add customer note
export const addCustomerNote = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Note must contain 1–2000 characters",
      });
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: customerId,
        ownerId: req.user._id,
      },
      {
        $push: {
          notes: {
            content: content.trim(),
            createdAt: new Date(),
          },
        },
      },
      { new: true, runValidators: true },
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Note added successfully",
      customer,
    });
  } catch (error) {
    console.error("Add note error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add note",
    });
  }
};

// Get pending and overdue follow-ups
export const getFollowUps = async (req, res) => {
  try {
    const customers = await Customer.find({
      ownerId: req.user._id,
      followUpDate: { $type: "date" },
      leadStatus: { $nin: ["won", "lost"] },
    }).sort({ followUpDate: 1 });

    return res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    console.error("Get follow-ups error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch follow-ups",
    });
  }
};
