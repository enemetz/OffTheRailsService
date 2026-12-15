import { Router } from "express";
import { getStations } from "../njt/railData.js";

const router = Router();

router.get("/stations", async (req, res) => {
    try {
        let stations = await getStations();
        res.json(stations);
    } catch (err) {
        console.log(err);
        res.status(502).json({ error: String(err) });
    }
});

export default router;