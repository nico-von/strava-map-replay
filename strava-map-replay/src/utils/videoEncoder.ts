import {
    Output,
    Mp4OutputFormat,
    BufferTarget,
    EncodedVideoPacketSource,
    EncodedPacket
} from "mediabunny";


function getOutputObj(videoSource: EncodedVideoPacketSource, fps: number) {
    const output = new Output({
        format: new Mp4OutputFormat(),
        target: new BufferTarget()
    });

    output.addVideoTrack(videoSource, {
        frameRate: fps
    })

    return output;
}

function getVideoEncoder(pendingWrites: Promise<void>[], videoSource: EncodedVideoPacketSource) {
    return new VideoEncoder({
        output: (chunk, metadata) => {
            const encodedPacket = EncodedPacket.fromEncodedChunk(chunk);
            const promise = videoSource.add(encodedPacket, metadata);
            pendingWrites.push(promise);
        },
        error: (error) => {
            console.error(error);
        }
    })
}


export class MapVideoEncoder {
    private fps: number;
    private width: number;
    private height: number;
    private videoSource = new EncodedVideoPacketSource("avc");
    private pendingWrites: Promise<void>[] = [];
    private output: Output<Mp4OutputFormat, BufferTarget>;
    private encoder = getVideoEncoder(this.pendingWrites, this.videoSource);
    private isRecording = false;
    private frameIndex = 0;

    constructor(fps: number, width: number, height: number) {
        this.fps = fps;
        this.width = width;
        this.height = height;
        this.output = getOutputObj(this.videoSource, this.fps);
        this.init();
    }

    private init(): void {
        this.encoder.configure({
            codec: "avc1.420033",
            width: this.width, //compCanvas.width,
            height: this.height,//compCanvas.height,
            bitrate: 5_000_000,
            framerate: this.fps
        });

    }

    public async start(): Promise<void> {
        await this.output.start();
        this.isRecording = true;
    }


    public async encodeFramesToVideo(canvas: HTMLCanvasElement) {
        if (!this.isRecording) return;
        const frame = new VideoFrame(canvas, {
            timestamp: Math.round(this.frameIndex * 1_000_000 / this.fps)
        })
        this.encoder.encode(frame);
        frame.close();
        this.frameIndex++;

    }


    public async finishEncoding() {
        this.isRecording = false;
        await this.encoder.flush();
        await Promise.all(this.pendingWrites);
        await this.output.finalize();
        const buffer = this.output.target.buffer;

        if (!buffer) return;

        const blob = new Blob([buffer], {
            type: "video/mp4",
        })

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "activity.mp4";
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1500);
        this.encoder.close();
    }



}
