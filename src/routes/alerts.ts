import { Router } from "express";
import { getAlerts } from "../njt/alerts.js";

const router = Router();

router.get("/alerts", async (req, res) => {
    try {
        let alerts = await getAlerts();
        const { train, route } = req.query;

        if (typeof train === "string") {
            alerts = alerts.filter((a) => a.trainNumbers.includes(train));
        }

        if (typeof route === "string") {
            alerts = alerts.filter((a) => a.routeIds.includes(route));
        }

        res.json(alerts);
    } catch (err) {
        res.status(502).json({ error: String(err) });
    }
});

export default router;

