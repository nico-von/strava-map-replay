import { useEffect, useRef } from "react";
import { GeoJSONSource, Map, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

setWorkerUrl(workerUrl);

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

function calculateBearing(dx: number, dy: number): number {
    const angle = Math.atan2(dx, dy);
    const bearing = angle * (180/ Math.PI);
    return bearing;
}

//calculate difference to implement angle wrapping
function calculateDifference(targetBearing: number, currentBearing: number) {
    let difference = targetBearing - currentBearing;

    if(difference > 180)
        difference -= 360;

    if(difference < -180)
        difference += 360;

    return difference;
}

export default function Mapa() {
    let frameId: number
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        const map = new Map({
            container: container.current,
            style: "https://tiles.openfreemap.org/styles/bright",
            center: [-77.0214, 38.897],
            zoom: 12
        });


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

            const source = map.getSource("route") as GeoJSONSource;
            let currentBearing = 0;

            const duration = 500;
            let start: number | undefined;

            function animate(now: number) {
                if (start === undefined) start = now;

                const progress = (now - start) / duration;
                const index = Math.floor(progress);
                const t = progress - index;

                if (index >= coordinates.length - 1) {
                    source.setData({
                        type: "Feature",
                        properties: {},
                        geometry: {
                            type: "LineString",
                            coordinates: coordinates
                        }
                    });

                    return;
                }

                const a = coordinates[index];
                const b = coordinates[index + 1];

                const point = [
                    lerp(a[0], b[0], t),
                    lerp(a[1], b[1], t)
                ];

                const dx = b[0] - a[0];
                const dy  = b[1] - a[1];

                const targetBearing = calculateBearing(dx, dy);
                currentBearing += calculateDifference(targetBearing, currentBearing) * 0.003;

                map.jumpTo({
                    center: [point[0], point[1]],
                    zoom: 13,
                    bearing: currentBearing,
                    pitch: 45,
                })

                source.setData({
                    type: "Feature",
                    properties: {},
                    geometry: {
                        type: "LineString",
                        coordinates: [
                            ...coordinates.slice(0, index + 1),
                            point
                        ]
                    }
                });

                frameId = requestAnimationFrame(animate);
            }

            frameId = requestAnimationFrame(animate);

        });

        return () => {
            cancelAnimationFrame(frameId)
            map.remove();
        }
    }, []);

    return (
        <div ref={container}
            style={{ width: "100%", height: "100vh" }} />
    );
}
