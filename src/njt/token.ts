import { readFile, writeFile } from "node:fs/promises";
import { NJT_USERNAME, NJT_PASSWORD } from "../config.js";

const TOKEN_URL = "https://raildata.njtransit.com/api/GTFSRT/getToken";
const CACHE_FILE = "token_cache.json";

const RAIL_TOKEN_URL = "https://raildata.njtransit.com/api/TrainData/getToken";
const RAIL_TOKEN_CACHE_FILE = "rail_token_cache.json";
const MAX_AGE_MS = 23 * 60 * 60 * 1000;

type CachedToken = { token: string; fetchedAt: number };
type TokenResponse = { Authenticated: string; UserToken: string };
type RailCachedToken = { token: string; fetchedAt: number };
type RailTokenResponse = { Authenticated: string; UserToken: string };

async function readCache(): Promise<CachedToken | null> {
    try {
        return JSON.parse(await readFile(CACHE_FILE, "utf-8"));
    } catch {
        return null;
    }
}

async function readRailCache(): Promise<RailCachedToken | null> {
    try {
        return JSON.parse(await readFile(RAIL_TOKEN_CACHE_FILE, "utf-8"));
    } catch {
        return null;
    }
}

async function requestToken(): Promise<string> {
    const form = new FormData();
    form.append("username", NJT_USERNAME);
    form.append("password", NJT_PASSWORD);

    const res = await fetch(TOKEN_URL, {
        method: "POST",
        headers: {accept: "text/plain"},
        body: form,
    });

    if (!res.ok) throw new Error("Rejected credentials");

    const data = (await res.json()) as TokenResponse;
    if (data.Authenticated !== "True") {
        throw new Error("token not authenticated");
    }

    return data.UserToken;
}

async function requestRailToken(): Promise<string> {
    const form = new FormData();
    form.append("username", NJT_USERNAME);
    form.append("password", NJT_PASSWORD);

    const res = await fetch(RAIL_TOKEN_URL, {
        method: "POST",
        headers: {accept: "text/plain"},
        body: form,
    });

    if (!res.ok) throw new Error("Rejected credentials");

    const data = (await res.json()) as RailTokenResponse;
    if (data.Authenticated !== "True") {
        throw new Error("token not authenticated");
    }

    return data.UserToken;
}

export async function getToken(force = false): Promise<string> {
    const cached = await readCache();
    if (!force && cached && Date.now() - cached.fetchedAt < MAX_AGE_MS) {
        return cached.token;
    }

    const token = await requestToken();
    await writeFile(CACHE_FILE, JSON.stringify({ token, fetchedAt: Date.now() }));
    return token;
}

export async function getRailDataToken(force = false): Promise<string> {
    const cached = await readRailCache();
    if (!force && cached && Date.now() - cached.fetchedAt < MAX_AGE_MS) {
        return cached.token;
    }

    const token = await requestRailToken();
    await writeFile(RAIL_TOKEN_CACHE_FILE, JSON.stringify({ token, fetchedAt: Date.now() }));
    return token;
}