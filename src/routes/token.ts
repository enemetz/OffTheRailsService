import { Router } from "express";
import { getToken } from "../njt/token.js";

const router = Router();

router.get("/token", async (req, res) => {
    try {
        res.json({ token: await getToken() });
    } catch (err) {
        res.status(502).json({ error: String(err) });
    }
});

export default router;