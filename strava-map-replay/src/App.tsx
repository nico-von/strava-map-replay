// import Mapa from "./components/Mapa.tsx"
import { useState } from "react";
import type { Coordinates } from "./utils/types.ts";
import Selection from "./components/Selection.tsx"
import Mapa from "./components/Mapa.tsx";
import './App.css'

function App() {
  const [coordinates, setCoordinates] = useState<Coordinates[]>([]);
  
  return coordinates.length === 0 ? <Selection setCoordinates={setCoordinates}/> : <Mapa coordinates={coordinates}/>;
}

export default App
