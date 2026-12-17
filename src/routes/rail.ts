import { Router } from "express";
import { getStations } from "../njt/railData.js";
import { getStationMessages } from "../njt/railData.js";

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

router.get("/station-msgs", async (req, res) => {
    const station = req.query.station;
    
    if (typeof station !== "string" || station === "") {
        return res.status(400).json({ error: "station query param is required" });
    }
    
    try {
        let messages = await getStationMessages(station);
        res.json(messages);
    } catch (err){
        console.log(err);
    }
})

export default router;