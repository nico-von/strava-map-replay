import { useEffect, useRef } from "react";
import { Map } from 'maplibre-gl';
import "maplibre-gl/dist/maplibre-gl.css"

export default function Mapa() {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        const map = new Map({
            container: container.current,
            style: "https://demotiles.maplibre.org/style.json",
            center: [120.6, 15.2],
            zoom: 10
        });

        map.on("load", () => {
            map.addSource("route", {
                type: "geojson",
                data: {
                    type: "Feature",
                    properties: {},
                    geometry: {
                        type: "LineString",
                        coordinates: [
                            [120.60, 15.20],
                            [120.62, 15.22],
                            [120.65, 15.25]
                        ]
                    }
                }
            });

            map.addLayer({
                id: "route-line",
                type: "line",
                source: "route",
                paint: {
                    "line-color": "#ff5500",
                    "line-width": 5
                }
            });
        });

        return () => map.remove();
    }, []);

    return (
        <div ref={container}
            style={{ width: "100%", height: "100vh" }} />
    );
}
