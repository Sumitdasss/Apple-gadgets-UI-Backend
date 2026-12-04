import express from "express";

import upload from "../midddlewere/upload.js";
import {
  addProduct,
  getAllProduct,
  getProductById,
  getProducts,
  updateProduct,
  deleteProduct,
  getReviewSummary,
  getProductReviews,
  createReview,
  getDesktopProducts,
  getProductCostsForReport,
  getPublicCompareProducts
} from "../Controller/addproduct.js";
import {
  receiveWebhook,
  verifyWebhook,
} from "../Controller/messengerController.js";
import { checkFacebookToken } from "../Service/messengerController.js";
import {
  createMainCategory,
  createSubCategory,
  createChildCategory,
  createSubChildCategory,
  getFullCategoryTree,
  updateCategoryBanner,
} from "../Controller/Catgorihandelar.js";
import { categoryCacheMiddleware } from "../utils/categoryCache.js";
import {  assignCourierRider, createOrder, getAllOrders, getOrderByOrderId, getOrderDetails, getOrderNavigation  } from "../Controller/CREATODER.js";
import { OderActivity } from "../Controller/ShowOderactivity.js";
import { getDashboardSummary } from "../Controller/Deshbord.js";
import { bulkUpdateOrders, deleteOrder, getOrders, updateOrder } from "../Controller/OrderMange.js";
import { deleteCustomer, getAllCustomers, getCustomerById, getMyProfile, login, register, resendEmailOtp, updateCustomerRole, updateCustomerStatus, verifyEmailOtp, verifyLoginOtp } from "../Controller/AuthController.js";
import { verifyToken } from "../Middleware/authMiddleware.js";
import { authorizeRoles } from "../Middleware/roleMiddleware.js";
import { createLandingPage, deleteLandingPage, getLandingPageById, getLandingPages, getPublishedLandingPage, getPublishedLandingPageBanners, getPublishedOffers, setLandingPageStatus, updateLandingPage } from "../Controller/LandingPageController.js";
import { assignOrder, getEmployeeReportById, getEmployeeReportSummary, getEmployees, getMyOrders, reassignOrder, updateEmployeeOrderStatus } from "../Controller/EmployeeController.js";
 import { initiateSSLCommerzPayment, sslcommerzCancel, sslcommerzFail, sslcommerzIPN, sslcommerzSuccess } from "../Controller/sslcommerzController.js";
import { getCustomerOrdersByPhone, getMyOrderTracking, getOrderTracking } from "../Controller/OrderTrackingController.js";
import { startOtpCleanup } from "../utils/otpCleanup.js";
import { adminLogin, getAdminProfile, verifyAdminLoginOtp } from "../Controller/AdminAuthController.js";
import { forgotPassword, resetPassword, verifyResetOtp } from "../Controller/Passwordcontroller.js";
const router = express.Router();

router.post(
  "/addproduct",
  upload.fields([
    {
      name: "images",
      maxCount: 10,
    },
    {
      name: "colorImages",
      maxCount: 20,
    },
    {
      name: "descriptionSectionImages",
      maxCount: 20,
    },
  ]),
  addProduct,
);


router.get("/webhook", verifyWebhook);

router.post("/webhook", receiveWebhook);
router.get("/webhook/check-token", checkFacebookToken);

router.get("/getALLproducts", getAllProduct);
router.post("/CreateOrder", createOrder);

router.post( "/main", upload.fields([ { name: "image", maxCount: 1 }, { name: "bannerImage", maxCount: 1 }, ]), createMainCategory ); 
// 

router.post( "/sub", upload.fields([ { name: "image", maxCount: 1 }, { name: "bannerImage", maxCount: 1 }, ]), createSubCategory ); 
 router.post( "/child", upload.fields([ { name: "image", maxCount: 1 }, { name: "bannerImage", maxCount: 1 }, ]), createChildCategory ); 
  router.post( "/sub-child", upload.fields([ { name: "image", maxCount: 1 }, { name: "bannerImage", maxCount: 1 }, ]), createSubChildCategory );
router.get("/tree", categoryCacheMiddleware, getFullCategoryTree);
router.get("/order-activity", OderActivity);
router.get("/summary", getDashboardSummary);
router.get("/public-search", verifyToken,
  authorizeRoles("customer","employee","admin"), getPublicCompareProducts); 

router.get(
  "/products",
  verifyToken,
  authorizeRoles("customer","employee","admin"),
  getProducts
);
router.get("/order", getOrders);
router.patch("/bulk-update", bulkUpdateOrders);
router.put("/orders/:id", updateOrder);
router.delete("/orders/:id", deleteOrder);
router.get("/Allorders", getAllOrders);
router.get("/desktop-products", getDesktopProducts);

// GET /api/orders/:orderId/navigation

router.patch(
  "/:type/:id/banner",
  updateCategoryBanner
);
router.post("/register", register);
router.post("/verify-email-otp", verifyEmailOtp);
router.post("/resend-email-otp", resendEmailOtp);
router.post("/login", login);
router.post("/verify-login-otp", verifyLoginOtp);
router.get("/order-id/:orderId", getOrderByOrderId);
router.get(
  "/me",
  verifyToken,
  authorizeRoles("customer","employee","admin"),
  getMyProfile
);

router.put(
  "/updateproduct/:id",
  upload.fields([
    {
      name: "images",
      maxCount: 10,
    },
    {
      name: "colorImages",
      maxCount: 20,
    },
     {
      name: "descriptionSectionImages",
      maxCount: 20,
    },
  ]),
  updateProduct,
);
router.get("/:orderId/navigation", getOrderNavigation);
router.post("/forgot-password", forgotPassword);
 
// POST /api/users/verify-reset-otp  { email, otp }
router.post("/verify-reset-otp", verifyResetOtp);
 
// POST /api/users/reset-password    { email, resetToken, newPassword }
router.post("/reset-password", resetPassword);
// GET /api/orders/:orderId

router.get("/AllCustomers", getAllCustomers);
router.get("/getCustomer/:id", getCustomerById);
router.patch("/updateCustomerStatus/:id", updateCustomerStatus);
router.delete("/deleteCustomer/:id", deleteCustomer);
router.patch("/updateCustomerRole/:id", updateCustomerRole);
router.get("/:productId/reviews/summary", getReviewSummary);
router.get("/:productId/reviews", getProductReviews);

router.get(
  "/published/banners",
  getPublishedLandingPageBanners
);
router.get("/public/offers", getPublishedOffers);
router.get("/public/:slug", getPublishedLandingPage);

// Admin routes
router.get("/getLandingPages",  getLandingPages);


router.post(
  "/createLandingPage",
  upload.fields([
    { name: "sectionImages", maxCount: 20 },
    { name: "bannerImages", maxCount: 20 },
    { name: "offerImages", maxCount: 20 },
  ]),
  createLandingPage,
);




router.get("/cleanup-expired-otps", async (req, res) => {
  try {
    const result = await startOtpCleanup();

    return res.status(200).json({
      success: true,
      message: "Expired OTP cleanup completed successfully",
      data: result,
    });
  } catch (error) {
    console.error("OTP cleanup error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to clean expired OTPs",
    });
  }
});




router.get("/getLandingPage/:id",  getLandingPageById);

router.put("/updateLandingPage/:id",  updateLandingPage);

router.patch(
  "/updateLandingPageStatus/:id",
  
  setLandingPageStatus
);

router.delete("/deleteLandingPage/:id",  deleteLandingPage);
// employeeMange route
router.post("/assignOrder",  assignOrder);
router.patch("/reassignOrder/:orderId", reassignOrder);
router.get(
  "/my-orders",
  verifyToken,
  authorizeRoles("employee"),
  getMyOrders
);
router.get(
  "/product-costs-report",
  getProductCostsForReport
);
router.patch(
  "/:orderId/status",
  verifyToken,
  authorizeRoles("employee"),
  updateEmployeeOrderStatus
);
router.get(
  "/Coustomer-orders",
  verifyToken,
  getCustomerOrdersByPhone
);

// Customer's own order tracking.
router.get(
  "/orders/:orderId",
  verifyToken,
  getMyOrderTracking
);

// Admin, assigned employee, or order owner.
router.get(
  "/Coustomer-orders/:orderId",
  verifyToken,
  getOrderTracking
);


router.patch(
  "/orders/:id/courier-rider",
  
  assignCourierRider
);


router.post("/Admin-login", adminLogin);
router.post("/Admin-verify-otp", verifyAdminLoginOtp);
router.get(
  "/Admin-me",
  verifyToken,
  authorizeRoles("admin", "subadmin","order_manager"),
  getAdminProfile
);




router.post("/initiate", verifyToken, initiateSSLCommerzPayment);


router.get("/successGet", sslcommerzSuccess);
router.post("/successGet", sslcommerzSuccess);

router.get("/failGet", sslcommerzFail);
router.post("/failGet", sslcommerzFail);

router.get("/cancelGet", sslcommerzCancel);
router.post("/cancelGet", sslcommerzCancel);

router.get("/ipnPost", sslcommerzIPN);
router.post("/ipnPost", sslcommerzIPN);





router.get("/employee-summary",  getEmployeeReportSummary);
router.get("/getEmployees",  getEmployees);
router.get("/getEmployeeReportById/:employeeId", getEmployeeReportById);



router.post(
  "/:productId/reviews",
  upload.array("images", 5),
  createReview
);







router.delete("/:id", deleteProduct);
router.get("/:id", getProductById);

export default router;
