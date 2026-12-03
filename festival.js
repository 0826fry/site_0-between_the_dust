/* 행사 정보, 본문, 사진 경로를 여기서 수정합니다. 날짜는 YYYY-MM-DD 형식입니다. */
window.FESTIVAL = {
  name: "SITE 0 // BETWEEN THE DUST",
  type: "UNDERGROUND ROCK FESTIVAL",
  date: "2026-11-29",
  venue: "VANTAGE GALLERIA",
  designation: "DEMOLITION SITE 04",
  latitude: "37°34′00.5″N",
  longitude: "127°00′44.6″E",
  lineup: ["NECK DEEP", "AGAINST THE CURRENT", "BREAKING BENJAMIN", "AS IT IS", "CHASEDAE"],
  introduction: "One night of live rock in an unfinished mall before it comes down.",
  story: [
    "In the middle of a dense city block, the mall stands unfinished. Its storefronts are empty bays. Between the columns, you can see from one floor to the next.",
    "A snare hit carries up through the open floors. Guitars echo off the concrete. For one night before demolition, the building belongs to the bands and the crowd."
  ],
  schedule: [
    { title: "Doors", text: "Check back here for the opening time." },
    { title: "Set times", text: "The running order and set times will be announced together." },
    { title: "Getting here", text: "The entrance, travel directions and accessible routes will be published before the festival. Please wait for the official entrance details before visiting." }
  ],
  tickets: {
    status: "Ticket sales will be announced here.",
    details: "Prices and the on-sale date are still to be confirmed. The official booking link will appear here when sales open.",
    admission: "Entry requirements and admission instructions will be published with the ticket release.",
    salesUrl: ""
  },
  media: {
    area: {
      file: "seoul.svg",
      label: "Area map",
      alt: "Street blocks, building footprints and the stream around Dongdaemun, Seoul.",
      caption: "Dongdaemun, Seoul. Area reference only. No entrance or route is shown.",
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
      caption: "Architectural reference. An open frame like the one drawn in type above.",
      by: "Thea Harrison",
      source: "https://unsplash.com/photos/unfinished-concrete-building-with-repeating-columns-and-floors-LZDtT6gJgZQ"
    }
  }
};
