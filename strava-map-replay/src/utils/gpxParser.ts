import type { Coordinates } from "../utils/types.ts"

function getCoordinates(xmlDoc: XMLDocument): Coordinates[] {
    const points = xmlDoc.getElementsByTagName("trkpt");
    const coordinates: Coordinates[] = [];
    for (let i = 0; i < points.length; i++) {
        const point = points[i];
        coordinates.push([Number(point.getAttribute("lon")), Number(point.getAttribute("lat"))])
    }
    return coordinates;
}
export async function parseGpx(file: File): Promise<Coordinates[]> {
    const parser = new DOMParser();
    const gpxString = await file.text();
    const gpxXML = parser.parseFromString(gpxString, "application/xml");
    const coordinates = getCoordinates(gpxXML);
    return coordinates;
}

