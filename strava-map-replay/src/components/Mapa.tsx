import { useEffect, useRef } from "react";
import { GeoJSONSource, LngLatBounds, Map, Marker, setWorkerUrl } from 'maplibre-gl';
import type { MapaProps, Coordinates } from "../utils/types";
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { MapVideoEncoder } from "../utils/videoEncoder";
import CanvasComposer from "../utils/canvasComposer";

setWorkerUrl(workerUrl);

function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

function calculateBearing(dx: number, dy: number): number {
    const angle = Math.atan2(dx, dy);
    const bearing = angle * (180 / Math.PI);
    return bearing;
}

//calculate difference to implement angle wrapping
function calculateDifference(targetBearing: number, currentBearing: number) {
    let difference = targetBearing - currentBearing;

    if (difference > 180)
        difference -= 360;

    if (difference < -180)
        difference += 360;

    return difference;
}

function extendBounds(llb: LngLatBounds, coordinates: Coordinates[]) {
    for (let i = 0; i < coordinates.length; i++) {
        llb.extend(coordinates[i]);
    }
}

export default function Mapa({ coordinates }: MapaProps) {
    const totalDuration = 10 * 1000; //secs * milliseconds in a second
    let frameId: number
    const container = useRef<HTMLDivElement>(null);
    let llb = new LngLatBounds();
    extendBounds(llb, coordinates);


    useEffect(() => {
        if (!container.current) return;

        const map = new Map({
            container: container.current,
            style: "https://tiles.openfreemap.org/styles/bright",
        });
        const mapCanvas = map.getCanvas();
        const videoEncoder = new MapVideoEncoder(30, mapCanvas.width, mapCanvas.height);
        const canvasComposer = new CanvasComposer();

        canvasComposer.setupRenderCanvas(mapCanvas);

        let marker = new Marker()
            .setLngLat([coordinates[0][0], coordinates[0][1]])
            .addTo(map);

        map.on("render", async () => {
            canvasComposer.drawToCtx();
            await videoEncoder.encodeFramesToVideo(canvasComposer.renderingCanvas);
        })
        map.on("load", () => {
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

            let cameraOptions = map.cameraForBounds(llb, { padding: { top: 25, bottom: 25, left: 15, right: 5 } });
            if (cameraOptions) {
                map.jumpTo(cameraOptions);
            }

        });

        map.once("idle", async () => {
            await videoEncoder.start();
            let start: number | undefined;
            const source = map.getSource("route") as GeoJSONSource;
            let currentBearing = 0;
            function animate(now: number) {
                if (start === undefined) start = now;

                const progress = (now - start) / totalDuration;
                const rawIndex = progress * (coordinates.length - 1); //calculate index via progress
                const index = Math.floor(rawIndex);
                const t = rawIndex - index;

                if (index >= coordinates.length - 1) {
                    source.setData({
                        type: "Feature",
                        properties: {},
                        geometry: {
                            type: "LineString",
                            coordinates: coordinates
                        }
                    });

                    map.once("moveend", async () => {
                        await videoEncoder.finishEncoding();
                    })
                    marker.setLngLat(coordinates[coordinates.length - 1]);
                    map.easeTo({ zoom: 15, center: marker.getLngLat() })
                    return;
                }

                const a = coordinates[index];
                const b = coordinates[index + 1];

                const point = [
                    lerp(a[0], b[0], t),
                    lerp(a[1], b[1], t)
                ];

                const dx = b[0] - a[0];
                const dy = b[1] - a[1];

                const targetBearing = calculateBearing(dx, dy);
                currentBearing += calculateDifference(targetBearing, currentBearing) * 0.003;

                marker.setLngLat([point[0], point[1]])

                map.jumpTo({
                    //     // center: [point[0], point[1]],//[coordinates[coordinates.length / 2][0], coordinates[coordinates.length / 2][1]],//if moves with map[point[0], point[1]],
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
        })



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
