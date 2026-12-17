import { Router } from "express";
import healthRoutes from "../src/modules/health/health.route.js";
const router = Router();
router.use("/health", healthRoutes);
export default router;
//# sourceMappingURL=index.js.map