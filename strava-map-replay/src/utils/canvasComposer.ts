export default class CanvasComposer {
    private mapCanvas?: HTMLCanvasElement;
    private _renderingCanvas: HTMLCanvasElement;
    private _renderingCanvasCtx: CanvasRenderingContext2D | null;

    constructor() {
        this._renderingCanvas = document.createElement("canvas");
        this._renderingCanvasCtx = this._renderingCanvas.getContext("2d");
    }


    public setupRenderCanvas(canvas: HTMLCanvasElement): void {
        this.mapCanvas = canvas;
        this._renderingCanvas.width = this.mapCanvas.width;
        this._renderingCanvas.height = this.mapCanvas.height;
    }

    get renderingCanvas(): HTMLCanvasElement{
        return this._renderingCanvas;
    }

    public drawToCtx() {
        if (!this.mapCanvas || !this._renderingCanvasCtx) {
            return;
        }

        this._renderingCanvasCtx.drawImage(
            this.mapCanvas,
            0,
            0,
            // this._renderingCanvas.width,
            // this._renderingCanvas.height
        )

        this._renderingCanvasCtx.font = "40px Arial";
        this._renderingCanvasCtx.fillStyle = "red";
        this._renderingCanvasCtx.fillText("test", 100, 100);
    }


}
