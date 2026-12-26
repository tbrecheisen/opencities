import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// The Las Vegas valley, with Henderson and North Las Vegas. The map has about half of its houses.
export default {
  box: [35.9, -115.42, 36.36, -114.88], outlines: overturePieces, houses: unmapped,
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints", license: "ODbL-1.0", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
