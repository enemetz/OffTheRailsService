import express from "express";
import tokenRouter from "./routes/token.js";
import alertsRouter from "./routes/alerts.js";
import railRouter from "./routes/rail.js";

const app = express()

app.get("/health", (req, res) => {
    res.json({ok: true})
});

app.use(tokenRouter);
app.use(alertsRouter);
app.use(railRouter);


app.listen(3000, () => {
    console.log("Listening on port 3000");
});

