import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js" 
import { errorHandler } from "./middlewares/error.middleware.js";
import secteurRoutes from "./routes/secteur.routes.js";
import siteRoutes from "./routes/site.routes.js";
import interventionRoutes from "./routes/intervention.routes.js";
import technicienRoutes from "./routes/technicien.routes.js";
import statistiqueRoutes from "./routes/statistique.routes.js"
const app = express();

app.use(cors());
app.use(express.json())


app.get("/api/health", (req, res)=> {
    res.status(200).json({ status: "ok", message: "GeoAssist API is running" });
})

app.use("/api/auth", authRoutes)
app.use("/api/secteurs", secteurRoutes)
app.use("/api/sites", siteRoutes)
app.use("/api/interventions", interventionRoutes)
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statistiqueRoutes)
app.use(errorHandler)

export default app;
