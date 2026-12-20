import { Router } from "express";

import {
  getCustomers,
  getCustomerById,
  updateCustomer,
  addCustomerNote,
  getFollowUps,
} from "../controllers/customer.controller.js";

import { verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use(verifyToken);

router.get("/", getCustomers);
router.get("/follow-ups", getFollowUps);
router.get("/:customerId", getCustomerById);
router.patch("/:customerId", updateCustomer);
router.post("/:customerId/notes", addCustomerNote);

export default router;
