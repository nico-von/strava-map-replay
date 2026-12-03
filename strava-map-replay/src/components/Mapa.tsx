import { useEffect, useRef } from "react";
import { GeoJSONSource, Map, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

setWorkerUrl(workerUrl);

export default function Mapa() {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        const map = new Map({
            container: container.current,
            style: "https://tiles.openfreemap.org/styles/bright",
            center: [-77.0214, 38.897],
            zoom: 12
        });

        let timer: number;

        map.on("load", () => {
            const coordinates = [
                [-77.0366048812866, 38.89873175227713],
                [-77.03364372253417, 38.89876515143842],
                [-77.03364372253417, 38.89549195896866],
                [-77.02982425689697, 38.89549195896866],
                [-77.02400922775269, 38.89387200688839],
                [-77.01519012451172, 38.891416957534204],
                [-77.01521158218382, 38.892068305429156],
                [-77.00813055038452, 38.892051604275686],
                [-77.00832366943358, 38.89143365883688],
                [-77.00818419456482, 38.89082405874451],
                [-77.00815200805664, 38.88989712255097]
            ]
            map.addSource("route", {
                type: "geojson",
                data: {
                    type: "Feature",
                    properties: {},
                    geometry: {
                        type: "LineString",
                        coordinates: coordinates.slice(0, 2)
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

            let index = 2;

            const source = map.getSource("route") as GeoJSONSource;

            timer = window.setInterval(() => {
                index++;
                source.setData({
                    type: "Feature",
                    properties: {},
                    geometry: {
                        type: "LineString",
                        coordinates: coordinates.slice(0, index)
                    }
                });

                if (index >= coordinates.length) {
                    window.clearInterval(timer);
                }
            }, 500);

        });

        return () => {
            window.clearInterval(timer);
            map.remove();
        }
    }, []);

    return (
        <div ref={container}
            style={{ width: "100%", height: "100vh" }} />
    );
}
