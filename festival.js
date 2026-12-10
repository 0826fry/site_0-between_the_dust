/* 행사 정보, 본문, 사진 경로를 여기서 수정합니다. 날짜는 YYYY-MM-DD 형식입니다. */
window.FESTIVAL = {
  name: "SITE 0 // BETWEEN THE DUST",
  type: "UNDERGROUND ROCK FESTIVAL",
  date: "2026-11-29",
  venue: "VANTAGE GALLERIA",
  designation: "DEMOLITION SITE 04",
  latitude: "37°34′00.5″N",
  longitude: "127°00′44.6″E",
  // 프로그램 북 p.11의 단일 무대 시간표. 공연 순서대로 표시합니다.
  doors: "13:30",
  lastEntry: "21:00",
  curfew: "23:30",
  lineup: [
    {
      name: "SMOKING GOOSE", start: "14:00", end: "14:30",
      genre: "PUNK ROCK", photo: "smoking-goose.jpg",
      bio: "KAIST alumni formed Smoking Goose in Daejeon. Their fast, loud punk carries the sound of the local scene they’ve kept alive. They open Site 0 with a half-hour set."
    },
    {
      name: "CHA SAE DAE", start: "14:45", end: "15:15",
      genre: "ROCK", photo: "cha-sae-dae.jpg",
      bio: "Their name means “The Next Generation.” Cha Sae Dae ran a live venue called Dangdase until they chose to close it. They built a room for music and let it go. Tonight they play a building that won’t exist much longer."
    },
    {
      name: "SEOUL ELECTRIC BAND", start: "15:30", end: "16:10",
      genre: "PSYCHEDELIC ROCK", photo: "seoul-electric-band.jpg",
      bio: "Led by guitarist Shin Yoon-chul, Seoul Electric Band bring the weight of classic rock to the outer edges of Korean psychedelia. Their music looks back and forward at once, much like this building caught between past and future."
    },
    {
      name: "REAL FRIENDS", start: "16:25", end: "17:00",
      genre: "EMO / POP-PUNK", photo: "real-friends.jpg",
      bio: "Midwest emo and pop-punk with restless guitars and lyrics about doubt, distance and growing up. Real Friends write for anyone who’s felt out of place in their twenties. Expect the first full-room singalong of the night."
    },
    {
      name: "TRASH BOAT", start: "17:15", end: "17:50",
      genre: "MELODIC HARDCORE", photo: "trash-boat.jpg",
      bio: "Raw vocals and heavy riffs drive this British melodic hardcore band. Trash Boat sound as jagged and stripped back as the building around them. This is where the floor starts moving."
    },
    {
      name: "STAND ATLANTIC", start: "18:05", end: "18:45",
      genre: "ALT-ROCK / POP-PUNK", photo: "stand-atlantic.jpg",
      bio: "Stand Atlantic bring sharp hooks and a fearless stage presence all the way from Sydney. Their songs slip between pop-punk, rock and whatever else fits."
    },
    {
      name: "AS IT IS", start: "19:00", end: "19:40",
      genre: "EMO / POST-HARDCORE", photo: "as-it-is.jpg",
      bio: "British emo-rock band As It Is stage each show like a chapter in a dark story. Brooding visuals and a crowd that knows every word suit a hideout lit by work lamps."
    },
    {
      name: "AGAINST THE CURRENT", start: "19:55", end: "20:40",
      genre: "POP-ROCK / ALT", photo: "against-the-current.jpg",
      bio: "A pop-rock trio built around powerhouse vocals and high-voltage playing. Their soaring melodies cut through the steel and concrete of Vantage Galleria."
    },
    {
      name: "NECK DEEP", start: "20:55", end: "21:45",
      genre: "POP-PUNK", photo: "neck-deep.jpg",
      bio: "Neck Deep come from Wrexham, Wales. Anthemic choruses and breakneck tempos pull the crowd into one huge pit, warming the concrete floor on a late-November night."
    },
    {
      name: "BREAKING BENJAMIN", start: "22:05", end: "23:25",
      genre: "ALT-METAL / POST-GRUNGE", photo: "breaking-benjamin.jpg",
      bio: "Down-tuned riffs, dark anthems and bass you can feel through the floor. The bare concrete carries the sound as Breaking Benjamin close Site 0. The next event on the building’s calendar is demolition."
    }
  ],
  introduction: "Ten bands play one stage inside an unfinished shopping mall awaiting demolition.",
  demolition: "THIS BUILDING WILL BE DESTROYED IN JANUARY 2027.",
  story: [
    "Vantage Galleria never opened. Where shop windows should be, rows of concrete columns frame a view straight through the building.",
    "On one November night, the empty floors become a space for live rock. A snare hit travels up the atrium. Guitars echo back from the concrete."
  ],
  rules: [
    ["LANYARD", "Your lanyard is your ticket. Wear it at all times. Damaged or removed lanyards are void."],
    ["AGE", "19+ only. Bring a valid photo ID for the gate check. No ID, no entry."],
    ["RE_ENTRY", "No re-entry after {lastEntry}. If you leave after that time, you cannot return."],
    ["PROHIBITED", "No glass, outside alcohol, weapons, fireworks, flares, professional cameras or drones."],
    ["RESTRICTED_ZONES", "Stay out of areas marked with tape or NO_ACCESS. The building was never finished."],
    ["NO_CLIMBING", "Do not climb scaffolding, rebar, stairwells without rails or any part of the structure."],
    ["STAY_ON_ROUTE", "Follow marked routes only. Floors outside the marked area are uneven and unlit."]
  ],
  tickets: {
    status: "Prices and on-sale date to be announced.",
    details: "The booking link will appear here when sales open.",
    salesUrl: ""
  },
  media: {
    area: {
      file: "seoul.svg",
      projection: { zoom: 14, column: 13972, row: 6344, extent: 4096, viewBox: [409.367, 1941.151, 3072, 2048] },
      label: "Area map",
      alt: "Street blocks, building footprints and the stream around Dongdaemun, Seoul.",
      caption: "Dongdaemun, Seoul. Fictional site location. Entrance unconfirmed.",
      source: "https://www.openstreetmap.org/#map=17/37.566806/127.012389",
      tile: "https://tiles.openfreemap.org/planet/20261122_124456_pt/14/13972/6344.pbf",
      credits: [
        ["OpenFreeMap", "https://openfreemap.org/"],
        ["© OpenMapTiles", "https://www.openmaptiles.org/"],
        ["Data from OpenStreetMap", "https://www.openstreetmap.org/copyright"]
      ]
    },
    structure: {
      file: "frame.jpg",
      label: "Site structure",
      alt: "An unfinished concrete frame with repeated open floors and columns.",
      caption: "Architectural reference for the fictional venue.",
      by: "Thea Harrison",
      source: "https://unsplash.com/photos/unfinished-concrete-building-with-repeating-columns-and-floors-LZDtT6gJgZQ"
    }
  }
};
