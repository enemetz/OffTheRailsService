import { getRailDataToken } from "./token.js";

type RawStation = {
    STATION_2CHAR: string;
    STATIONNAME: string;
    STATION_14CHAR: string;
    WHEELCHAIR_ACCESSIBLE: string;
};

type RawMessage = {
    MSG_TEXT: string;
    MSG_PUBDATE: string;
}

export type Message = {
    message: string;
    publishedDate: string;
}

export type Station = {
    code: string;
    stationName: string;
    longName: string;
    wheelchairAccessible: boolean;
};

async function getStationListRequest(token: string): Promise<Response> {
    const STATION_ENDPOINT = "https://raildata.njtransit.com/api/TrainData/getStationList";
    const form = new FormData();
    form.append("token", token);
    return fetch(STATION_ENDPOINT, { method: "POST", body: form});
}

async function getStationMessagesRequest(token: string, station: string): Promise<Response> {
    const MESSAGES_ENDPOINT = "https://raildata.njtransit.com/api/TrainData/getStationMSG";
    const form = new FormData();
    form.append("token", token)
    form.append("station", station)
    return fetch(MESSAGES_ENDPOINT, { method: "POST", body: form});
}

export async function getStations(): Promise<Station[]> {
    let res = await getStationListRequest(await getRailDataToken());

    if (res.status === 401 || res.status === 403) {
        res = await getStationListRequest(await getRailDataToken(true));
    }

    if (!res.ok) throw new Error(`Station list request failed: ${res.status} ${await res.text()}`);

    const data = (await res.json()) as RawStation[];
    return data.map((s) => ({
        code: s.STATION_2CHAR,
        stationName: s.STATIONNAME,
        longName: s.STATION_14CHAR,
        wheelchairAccessible: s.WHEELCHAIR_ACCESSIBLE === "True",
    }));
}

export async function getStationMessages(station: string): Promise<Message[]> {
    let res = await getStationMessagesRequest(await getRailDataToken(), station);

    if (res.status === 401 || res.status === 403) {
        res = await getStationMessagesRequest(await getRailDataToken(), station);
    }

    const data = (await res.json()) as RawMessage[];
    return data.map((m) => ({
        message: m.MSG_TEXT,
        publishedDate: m.MSG_PUBDATE,
    }));
}
