// The game's genres, from the slowest to the fastest.
export const G = [
  { id: "glitch-psydub", name: "Glitch-Psydub", two: ["Glitch-", "Psydub"], lo: 114, hi: 126, n: 8, acc: "#2bff88", track: "Never Spit Before", looks: ["gp-skip-stitch", "gp-rubber-bass", "gp-scratch-disc", "gp-dub-squelch"], pick: 3, blurb: "Rubbery dub bass and broken breakbeats that skip like a scratched record." },
  { id: "house", name: "House", lo: 120, hi: 132, n: 10, acc: "#ff6ec7", track: "Shitty Joe", looks: ["house-neon-mesh", "house-boiler-suit", "house-chrome-track", "house-tie-dye"], pick: 0, blurb: "Warm 4-on-the-floor disco groove — widest throw timing & smooth rhythm." },
  { id: "krushfunk", name: "Krushfunk", lo: 130, hi: 142, n: 23, acc: "#ff4d6d", track: "A Crime Against Men Who Spit", looks: ["kf-clip-kick", "kf-blown-woofer", "kf-redline", "kf-crush-boss"], pick: 3, blurb: "Distorted bass, a heavy kick and snare, and chopped vocals — hard-hitting krushfunk." },
  { id: "world-montagem", name: "World Montagem", two: ["World", "Montagem"], lo: 130, hi: 142, n: 8, acc: "#ff9e00", track: "Big Uncle Clean Jeans", looks: ["wm-saz-runner", "wm-cimbalom-kid", "wm-kantele-bass", "wm-panduri-titan"], pick: 0, blurb: "Brazilian funk montagem with a folk accent in every language: tamborzão kick, clipped sub, and a saz or a cimbalom on top." },
  { id: "uk-garage", name: "UK Garage", lo: 130, hi: 142, n: 12, acc: "#4deeea", track: "Bum Warmed Butter", looks: ["garage-cargo-camo", "garage-hoodie", "garage-denim", "garage-track"], pick: 0, blurb: "Two-step sidewalk shuffle with snappy off-beat catches." },
  { id: "phonk", name: "Phonk", lo: 130, hi: 142, n: 14, acc: "#c6ff3d", track: "Secret Boys Only Menu", looks: ["ph-cold-hashbrown", "ph-cowbell-cutlery", "ph-grease-trap-drift", "ph-manager-final"], pick: 0, blurb: "Cowbell lead, blown-out 808s and choir stabs over a funk drum that never lets up." },
  { id: "synthwave", name: "Synthwave", lo: 132, hi: 144, n: 14, acc: "#ff2a85", track: "Open Tab Since 1984", looks: ["synthwave-outrun", "synthwave-grid", "synthwave-diner", "synthwave-cassette"], pick: 0, blurb: "Outrun chrome basslines at 3 AM diner pace." },
  { id: "techno", name: "Techno", lo: 136, hi: 148, n: 10, acc: "#00f0ff", track: "Black Belt In Shut The Fuck Up", looks: ["techno-boiler", "techno-console", "techno-303", "techno-grey"], pick: 2, blurb: "Relentless warehouse kick & TB-303 pressure; brisker patrons." },
  { id: "psytrance", name: "Psytrance", lo: 138, hi: 146, n: 10, acc: "#b967ff", track: "Cosmic Counter Orbit", looks: ["psy-spiral", "psy-lowrider", "psy-crystalfly", "psy-vortex"], pick: 0, blurb: "Rolling triplets and hypnotic UV jukebox spirals." },
  { id: "dubstep", name: "Dubstep", lo: 140, hi: 144, n: 10, acc: "#74ee15", track: "Booth Shaker Wobble", looks: ["dub-welding", "dub-subwoofer", "dub-mechanic", "dub-razor"], pick: 0, blurb: "Heavy half-time sub wobbles — crushing slams on the drop." },
  { id: "purplesound", name: "Purple Sound", two: ["Purple", "Sound"], lo: 140, hi: 152, n: 8, acc: "#d946ef", track: "Eating The Poo Poo", looks: ["purple-gfunk-glide", "purple-pixel-woofer", "purple-honorable-titan", "purple-nebula-sub"], pick: 0, blurb: "Bristol synth-funk bounce: G-funk portamento leads, 8-bit arcade arps, and electric ultraviolet sub." },
  { id: "uk-grime", name: "UK Grime", lo: 140, hi: 152, n: 20, acc: "#8fd3ff", track: "Certainly Not Mobile", looks: ["ug-estate-eski", "ug-rinse-cycle", "ug-sixteen-bars", "ug-block-sound"], pick: 0, blurb: "Square-wave eskis and eight-bar clashes, cold as the rinse cycle — and the raw lo-fi wave that came after them." },
  { id: "tech-house", name: "Tech House", two: ["Tech", "House"], lo: 145, hi: 149, n: 4, acc: "#ff8a3d", track: "Five Dollar Peck Cam", looks: ["th-mop-bucket", "th-condiment-slide", "th-dish-pit-groove", "th-afterhours-bouncer"], pick: 0, blurb: "Rolling low-end shuffles & filtered stabs; the floor never quite settles." },
  { id: "jungle", name: "Jungle", lo: 160, hi: 168, n: 10, acc: "#ffe700", track: "Crouton Inspector", looks: ["jungle-runner", "jungle-sound", "jungle-break", "jungle-tape"], pick: 0, blurb: "Chopped Amen breaks & double-speed kitchen mayhem." },
  { id: "dnb-gabber", name: "DnB / Gabber", two: ["DnB /", "Gabber"], lo: 168, hi: 180, n: 16, acc: "#ff3838", track: "Sit On The Hibachi Grill", looks: ["dnb-stomper", "dnb-coroner", "dnb-riot", "dnb-sonic"], pick: 2, blurb: "Rotterdam overdrive & hyper-speed throws for max multiplier." },
];

// The word on the tape, taken from the opening tempo so the line never contradicts itself.
export const WORDS = [["Chill", 0], ["Groove", 125], ["Driving", 135], ["Hard", 140], ["Intense", 150], ["Hyper", 165]];
export const stepOf = (bpm) => WORDS.findLastIndex((w) => bpm >= w[1]);

export const PCOL = ["#ff3b3b", "#3b8bff", "#4cff6a", "#ffd23b"];

// Four players on a desk: the busiest the screen gets. A phone is always one player.
export const CREW = [
  { p: 0, at: 1, look: "house-neon-mesh", name: "Neon Mesh", weight: "Normal", key: "X" },
  { p: 1, at: 6, voted: true, look: "synthwave-grid", name: "Grid Runner", weight: "Overweight", key: "L" },
  { p: 2, at: 6, look: "synthwave-diner", name: "Neon Diner", weight: "Obese", key: "X" },
  { p: 3, at: 13, look: "jungle-tape", name: "Tape Machine", weight: "Hyper-Obese", key: "X" },
];
// what each seat is rolled when Synthwave carries
export const ROLLED = [["synthwave-outrun", "Outrun"], ["synthwave-grid", "Grid Runner"], ["synthwave-diner", "Neon Diner"], ["synthwave-cassette", "Cassette Deck"]].map(([look, name]) => ({ look, name }));
export const SOLO = [{ p: 0, at: 6, armed: true, look: "synthwave-outrun", name: "Outrun", weight: "Normal", key: "" }];
