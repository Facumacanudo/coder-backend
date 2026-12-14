import { Router } from "express";
import { fileURLToPath } from "node:url";
import ServiceManager from "../../managers/ServiceManager.js";
import { validateService } from "../../middlewares/validateService.middleware.js";
import { createServicesController } from "../../controllers/services.controller.js";

const router = Router();
const serviceManager = new ServiceManager(
  fileURLToPath(new URL("../../data/services.json", import.meta.url)),
);
const controller = createServicesController(serviceManager);

router.get("/", controller.getServices);
router.get("/:sid", controller.getServiceById);
router.post("/", validateService, controller.createService);
router.put("/:sid", validateService, controller.updateService);
router.delete("/:sid", controller.deleteService);

export default router;
