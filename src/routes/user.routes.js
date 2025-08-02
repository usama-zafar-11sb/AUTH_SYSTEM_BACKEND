const router = require("express").Router();
const {
  getAllUsers,
  getProfile,
  updateProfile,
  changePassword,
  softDelete,
  hardDelete,
} = require("../controllers/user.controller");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

router.use(protect);

router.get("/getall", restrictTo("admin"), getAllUsers);
router.get("/me", getProfile);
router.put("/update", updateProfile);
router.put("/password", changePassword);
router.delete("/delete", softDelete);
router.delete("/hard-delete", hardDelete);

module.exports = router;
