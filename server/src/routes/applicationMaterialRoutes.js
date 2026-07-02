import { Router } from "express";
import { approveVersion, downloadPdf, generateVersion, listResumeVersions } from "../controllers/applicationMaterialController.js";

export const applicationMaterialRoutes = Router();
applicationMaterialRoutes.get("/", listResumeVersions);
applicationMaterialRoutes.post("/generate", generateVersion);
applicationMaterialRoutes.post("/approve", approveVersion);
applicationMaterialRoutes.get("/:id/pdf", downloadPdf);
