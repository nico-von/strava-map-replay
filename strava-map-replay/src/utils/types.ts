import type { Dispatch, SetStateAction } from "react";

export type Coordinates = [number, number];

export type CoordinatesSetter = Dispatch<SetStateAction<Coordinates[]>>

export type SelectionProps = {
    setCoordinates: CoordinatesSetter
}

export type MapaProps = {
    coordinates: Coordinates[]
}

export type RenderingCanvas = {
    canvas: HTMLCanvasElement,
    canvasCtx: CanvasRenderingContext2D | null
}
