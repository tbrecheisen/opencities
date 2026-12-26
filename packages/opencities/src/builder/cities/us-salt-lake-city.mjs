import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// The Salt Lake valley, from Bountiful to Draper, under the Wasatch Range, which goes on past every map's edge.
export default {
  box: [40.4, -112.15, 40.98, -111.7], outlines: overturePieces, houses: unmapped, mountains: true,
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints", license: "ODbL-1.0", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
