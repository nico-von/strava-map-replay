import { useState } from "react";
import { parseGpx } from "../utils/gpxParser";

export default function Selection() {

    const [gpxParsed, setGpxParsed] = useState<string>('');

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files && e.target.files.length > 0) {
            // setFile();
            setGpxParsed(await parseGpx(e.target.files[0]))
            
        }
    }

    return (
        <div>
            <input id="file" type="file" accept=".gpx" onChange={handleFileChange} />
        </div>
    )
}
