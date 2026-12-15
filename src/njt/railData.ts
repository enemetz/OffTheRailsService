import { getRailDataToken } from "./token.js";

export type Station = {
    STATION_2CHAR: string;
    STATIONNAME: string;
    STATION_14CHAR: string;
    WHEELCHAIR_ACCESSIBLE: string;
};

async function getStationListRequest(token: string): Promise<Response> {
    const STATION_ENDPOINT = "https://raildata.njtransit.com/api/TrainData/getStationList";
    const form = new FormData();
    form.append("token", token);
    return fetch(STATION_ENDPOINT, { method: "POST", body: form});
}

export async function getStations(): Promise<Station[]> {
    let res = await getStationListRequest(await getRailDataToken());

    if (res.status === 401 || res.status === 403) {
        res = await getStationListRequest(await getRailDataToken(true));
    }

    if (!res.ok) throw new Error(`Station list request failed: ${res.status} ${await res.text()}`);

    const data = (await res.json()) as Station[];
    return data;
}
