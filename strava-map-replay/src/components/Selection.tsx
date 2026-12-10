import { parseGpx } from "../utils/gpxParser";
import type { SelectionProps } from "../utils/types";

export default function Selection({setCoordinates}: SelectionProps) {


    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (e.target.files && e.target.files.length > 0) {
            setCoordinates(await parseGpx(e.target.files[0]));
        }
    }

    return (
        <div>
            <input id="file" type="file" accept=".gpx" onChange={handleFileChange} />
        </div>
    )
}
