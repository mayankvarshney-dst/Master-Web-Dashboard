const express = require("express");
const router = express.Router();

const superAdminAuth = require("../middleware/superAdminAuth");
const controller = require("../controllers/staffController");

router.use(superAdminAuth);

router.get("/", controller.getStaff);
router.post("/", controller.createStaff);
router.patch("/:id/department", controller.updateDepartment);
router.patch("/:id/status", controller.updateStatus);

module.exports = router;