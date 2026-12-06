import express from "express";
import upload from "../midddlewere/upload.js";

import {
  addProduct,
  getAllProduct,
  getProductById,
  getProducts,
  updateProduct,
  deleteProduct,
  getProductCostsForReport,
} from "../Controller/addproduct.js";

import {
  createMainCategory,
  createSubCategory,
  createChildCategory,
  createSubChildCategory,
  getFullCategoryTree,
  updateCategoryBanner,
  // ---- নতুন: update ----
  updateMainCategory,
  updateSubCategory,
  updateChildCategory,
  updateSubChildCategory,
  // ---- নতুন: delete (cascade) ----
  deleteMainCategory,
  deleteSubCategory,
  deleteChildCategory,
  deleteSubChildCategory,
} from "../Controller/Catgorihandelar.js";

import { categoryCacheMiddleware } from "../utils/categoryCache.js";

import {
  assignCourierRider,
  createOrder,
  getAllOrders,
  getOrderByOrderId,
  getOrderNavigation,
} from "../Controller/CREATODER.js";

import { OderActivity } from "../Controller/ShowOderactivity.js";
import { getDashboardSummary } from "../Controller/Deshbord.js";

import {
  bulkUpdateOrders,
  deleteOrder,
  getOrders,
  updateOrder,
} from "../Controller/OrderMange.js";

import {
  deleteCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomerRole,
  updateCustomerStatus,
} from "../Controller/AuthController.js";

import { verifyToken } from "../Middleware/authMiddleware.js";
import { authorizeRoles } from "../Middleware/roleMiddleware.js";

import {
  createLandingPage,
  deleteLandingPage,
  getLandingPageById,
  getLandingPages,
  setLandingPageStatus,
  updateLandingPage,
} from "../Controller/LandingPageController.js";

import {
  assignOrder,
  getEmployeeReportById,
  getEmployeeReportSummary,
  getEmployees,
  reassignOrder,
} from "../Controller/EmployeeController.js";

import {
  getAdminProfile,
} from "../Controller/AdminAuthController.js";

const router = express.Router();

/* ------------------------------------------------------------------ */
/* Admin auth guard — same as Admin-me                                  */
/* ------------------------------------------------------------------ */
const adminAuth = [
  verifyToken,
  authorizeRoles("admin", "subadmin", "order_manager"),
];

/* ------------------------------------------------------------------ */
/* Category image upload (create + update দুটোতেই একই)                 */
/* ------------------------------------------------------------------ */
const categoryUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "bannerImage", maxCount: 1 },
]);

/* ------------------------------------------------------------------ */
/* Admin profile                                                       */
/* ------------------------------------------------------------------ */
router.get("/Admin-me", ...adminAuth, getAdminProfile);

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */
router.get("/summary", ...adminAuth, getDashboardSummary);
router.get("/order-activity", ...adminAuth, OderActivity);

/* ------------------------------------------------------------------ */
/* Products (admin)                                                    */
/* ------------------------------------------------------------------ */
router.post(
  "/addproduct",
  ...adminAuth,
  upload.fields([
    { name: "images", maxCount: 10 },
    { name: "colorImages", maxCount: 20 },
    { name: "descriptionSectionImages", maxCount: 20 },
  ]),
  addProduct
);

router.put(
  "/updateproduct/:id",
  ...adminAuth,
  upload.fields([
    { name: "images", maxCount: 10 },
    { name: "colorImages", maxCount: 20 },
    { name: "descriptionSectionImages", maxCount: 20 },
  ]),
  updateProduct
);

router.get("/getALLproducts", ...adminAuth, getAllProduct);
router.get("/products", ...adminAuth, getProducts);
router.get("/product-costs-report", ...adminAuth, getProductCostsForReport);
router.get("/products/:id", ...adminAuth, getProductById);
router.delete("/products/:id", ...adminAuth, deleteProduct);
// legacy path used by some frontend calls

/* ------------------------------------------------------------------ */
/* Categories (admin create / update / delete / banner)                */
/* ------------------------------------------------------------------ */

// ---------- CREATE ----------
router.post("/main", ...adminAuth, categoryUpload, createMainCategory);
router.post("/sub", ...adminAuth, categoryUpload, createSubCategory);
router.post("/child", ...adminAuth, categoryUpload, createChildCategory);
router.post("/sub-child", ...adminAuth, categoryUpload, createSubChildCategory);

// ---------- UPDATE ----------
router.put("/main/:id", ...adminAuth, categoryUpload, updateMainCategory);
router.put("/sub/:id", ...adminAuth, categoryUpload, updateSubCategory);
router.put("/child/:id", ...adminAuth, categoryUpload, updateChildCategory);
router.put("/sub-child/:id", ...adminAuth, categoryUpload, updateSubChildCategory);

// ---------- DELETE (ভেতরের সব category সহ) ----------
router.delete("/main/:id", ...adminAuth, deleteMainCategory);
router.delete("/sub/:id", ...adminAuth, deleteSubCategory);
router.delete("/child/:id", ...adminAuth, deleteChildCategory);
router.delete("/sub-child/:id", ...adminAuth, deleteSubChildCategory);

// ---------- BANNER ----------
router.patch("/:type/:id/banner", ...adminAuth, updateCategoryBanner);

// Admin also needs tree for product forms — keep cache, require auth here
router.get("/tree", ...adminAuth, categoryCacheMiddleware, getFullCategoryTree);

/* ------------------------------------------------------------------ */
/* Orders (admin)                                                      */
/* ------------------------------------------------------------------ */
router.post("/CreateOrder", ...adminAuth, createOrder);
router.get("/order", ...adminAuth, getOrders);
router.get("/Allorders", ...adminAuth, getAllOrders);
router.get("/order-id/:orderId", ...adminAuth, getOrderByOrderId);
router.get("/:orderId/navigation", ...adminAuth, getOrderNavigation);
router.patch("/bulk-update", ...adminAuth, bulkUpdateOrders);
router.put("/orders/:id", ...adminAuth, updateOrder);
router.delete("/orders/:id", ...adminAuth, deleteOrder);
router.patch("/orders/:id/courier-rider", ...adminAuth, assignCourierRider);

/* ------------------------------------------------------------------ */
/* Customers (admin)                                                   */
/* ------------------------------------------------------------------ */
router.get("/AllCustomers", ...adminAuth, getAllCustomers);
router.get("/getCustomer/:id", ...adminAuth, getCustomerById);
router.patch("/updateCustomerStatus/:id", ...adminAuth, updateCustomerStatus);
router.patch("/updateCustomerRole/:id", ...adminAuth, updateCustomerRole);
router.delete("/deleteCustomer/:id", ...adminAuth, deleteCustomer);

/* ------------------------------------------------------------------ */
/* Landing pages (admin)                                               */
/* ------------------------------------------------------------------ */
router.get("/getLandingPages", ...adminAuth, getLandingPages);
router.get("/getLandingPage/:id", ...adminAuth, getLandingPageById);

router.post(
  "/createLandingPage",
  ...adminAuth,
  upload.fields([
    { name: "sectionImages", maxCount: 20 },
    { name: "bannerImages", maxCount: 20 },
    { name: "offerImages", maxCount: 20 },
  ]),
  createLandingPage
);

router.put("/updateLandingPage/:id", ...adminAuth, updateLandingPage);
router.patch("/updateLandingPageStatus/:id", ...adminAuth, setLandingPageStatus);
router.delete("/deleteLandingPage/:id", ...adminAuth, deleteLandingPage);

/* ------------------------------------------------------------------ */
/* Employees & assignment (admin)                                      */
/* ------------------------------------------------------------------ */
router.get("/getEmployees", ...adminAuth, getEmployees);
router.get("/employee-summary", ...adminAuth, getEmployeeReportSummary);
router.get(
  "/getEmployeeReportById/:employeeId",
  ...adminAuth,
  getEmployeeReportById
);
router.post("/assignOrder", ...adminAuth, assignOrder);
router.patch("/reassignOrder/:orderId", ...adminAuth, reassignOrder);

/* ------------------------------------------------------------------ */
/* Catch-all single-segment routes — সবসময় একদম শেষে থাকবে             */
/* ------------------------------------------------------------------ */
router.delete("/:id", ...adminAuth, deleteProduct);
router.get("/:id", ...adminAuth, getProductById);

export default router;