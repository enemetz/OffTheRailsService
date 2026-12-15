import GtfsRealtimeBindings from "gtfs-realtime-bindings";
import { getToken } from "./token.js";

export type Alert = {
    id: string;
    header: string;
    text: string;
    routeIds: string[];
    trainNumbers: string[]
};

const FEED_MAX_AGE_MS = 60 * 1000;
let cachedFeed: { alerts: Alert[]; fetchedAt: number } | null = null;

async function requestAlerts(token: string): Promise<Response> {
    const NJT_ALERTS_ENDPOINT = "https://raildata.njtransit.com/api/GTFSRT/getAlerts";
    const form = new FormData();
    form.append("token", token);
    return fetch(NJT_ALERTS_ENDPOINT, { method: "POST", body: form });
}

function unique(values: (string | null | undefined)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))];
}

function findTrainNumbers(id: string, text: string): string[] {
  // Text varies: "train #1006", "train# 3285", "train # 1173"
  const fromText = [...text.matchAll(/train\s*#\s*(\d+)/gi)].map((m) => m[1]);
  // Track-change alerts only have it in the ID: "TRAIN_1173_63"
  const fromId = id.match(/^TRAIN_(\d+)_/)?.[1];
  return unique([...fromText, fromId]);
}

async function fetchAndDecode(): Promise<Alert[]> {
    let res = await requestAlerts(await getToken());

    if (res.status === 401 || res.status === 403) {
        res = await requestAlerts(await getToken(true));
    }

    if (!res.ok) throw new Error(`Alerts request failed: ${res.status}`);
    
    const bytes = new Uint8Array(await res.arrayBuffer());
    const feed = GtfsRealtimeBindings.transit_realtime.FeedMessage.decode(bytes);

    return feed.entity.map((entity)=> {
        const alert = entity.alert;
        const informed = alert?.informedEntity ?? [];
        const text = alert?.descriptionText?.translation?.[0]?.text ?? "";
        return {
            id: entity.id,
            header: alert?.headerText?.translation?.[0]?.text ?? "",
            text,
            routeIds: unique(informed.map((e) => e.routeId)),
            trainNumbers: findTrainNumbers(entity.id, text)
        };
    });
}

export async function getAlerts(): Promise<Alert[]> {
    if (cachedFeed && Date.now() - cachedFeed.fetchedAt < FEED_MAX_AGE_MS) {
        return cachedFeed.alerts;
    }

    const alerts = await fetchAndDecode();
    cachedFeed = { alerts, fetchedAt: Date.now() };
    return alerts;
}
