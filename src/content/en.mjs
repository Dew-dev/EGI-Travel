export const site = {
  name: 'EGI Travel',
  origin: 'https://egi-travel.com',
  email: 'secretary@egiresources.com',
  tagline: 'Your trusted B2B DMC partner in Tashkent & Samarkand, Uzbekistan.',
  nav: [
    ['Destinations', '/destinations/'],
    ['Services', '/services/'],
    ['Our Hotels', '/hotels/'],
    ['Experiences', '/experiences/'],
    ['About', '/about/'],
    ['Articles', '/articles/'],
  ],
  inquiryTypes: ['Tailor-made itinerary', 'Hotel accommodation', 'Ground handling', 'B2B partnership', 'Other inquiry'],
};

export const credits = [
  ['Registan Square in the evening', 'Adam Harangozó', 'Registan_Square_in_the_evening.jpg', 'CC BY-SA 4.0', 'by-sa'],
  ['Panorama of Registan Square', 'LBM1948', 'Samarcanda,_Regist%C3%A1n.jpg', 'CC BY-SA 4.0', 'by-sa'],
  ['Chorsu Bazaar in Tashkent', 'Adam Harangozó', 'Chorsu_Bazaar_in_Tashkent.jpg', 'CC BY-SA 4.0', 'by-sa'],
  ['Hazrati Imam complex', 'Mamatkazy', 'Hazrati_Imam_complex_2024_September.jpg', 'CC BY-SA 4.0', 'by-sa'],
  ['Shah-i-Zinda, Samarqand', 'WWELNUR', 'Shah-i-Zinda,Samarqand.jpg', 'CC BY 4.0', 'by'],
];

export const destinations = [
  {
    id: 'tashkent',
    name: 'Tashkent',
    subtitle: 'The capital & gateway',
    cover: ['tashkent', 'Tiled entrance and domes of the Barak Khan Madrasah in Tashkent'],
    card: ['chorsu', 'The blue domed roof of Chorsu Bazaar in Tashkent'],
    summary: 'Step from the blue dome of Chorsu Bazaar into the grand metro halls of Uzbekistan’s capital.',
    intro: 'Uzbekistan’s capital is a natural starting point for an agency itinerary. Give arriving guests time to settle in, then pair the streets and markets of the old city with the architecture of the modern capital.',
    highlights: [
      ['Chorsu Bazaar', 'Begin beneath the blue dome, where stalls bring together spices, bread and produce from across the region.'],
      ['Hazrati Imam Complex', 'Visit the old city’s ensemble of mosques and madrasahs, including the tiled Barak Khan Madrasah.'],
      ['Tashkent Metro', 'Build in a short ride to see the chandeliers and decorative tilework of the city’s distinctive stations.'],
      ['Centre of Islamic Civilization', 'Include time around the cultural landmark, across from Mecca Boutique Hotel & Restaurant. Confirm access when planning.'],
    ],
    photos: [['chorsu', 'Chorsu Bazaar dome and market'], ['tashkent-evening', 'Tashkent architecture at dusk']],
    source: 'https://www.visituzbek.uz/destinations/tashkent',
  },
  {
    id: 'samarkand',
    name: 'Samarkand',
    subtitle: 'The Silk Road city',
    cover: ['registan-day', 'The three madrasahs of Registan Square in Samarkand'],
    card: ['registan-day', 'The three madrasahs of Registan Square in Samarkand'],
    summary: 'Explore monumental madrasahs, turquoise mosaics and the heritage of a Silk Road crossroads.',
    intro: 'Samarkand rewards a slower pace. Give guests time to take in the Registan, the blue-tiled passage at Shah-i-Zinda and the bustle of Siyob Bazaar. The Imam Al-Bukhari Complex in the Samarkand region adds a distinct heritage stop and is home to three partner stays.',
    highlights: [
      ['Registan Square', 'Take in the three madrasahs and their monumental portals, with time to look closely at the tilework.'],
      ['Shah-i-Zinda', 'Walk through an ensemble of mausoleums known for their richly patterned blue and turquoise ceramics.'],
      ['Gur-e-Amir & Siyob Bazaar', 'Pair the Timurid mausoleum with a visit to the market for local bread, dried fruits and everyday Samarkand life.'],
      ['Imam Al-Bukhari Complex', 'Allow a separate visit to the religious and cultural complex in the Samarkand region, where the three hotel partners are located.'],
    ],
    photos: [['shah-i-zinda', 'Blue and turquoise mosaics at Shah-i-Zinda'], ['bukhari-complex', 'Fountains at the Imam Al-Bukhari Complex at night']],
    source: 'https://uzbekistan.travel/en/i/samarkand/',
  },
];

export const hotels = [
  {
    id: 'mecca-boutique-hotel',
    city: 'tashkent',
    name: 'Mecca Boutique Hotel & Restaurant',
    category: 'Boutique hotel',
    location: 'Across from the Centre of Islamic Civilization',
    summary: 'Thirty queen-bed rooms and Indonesian and Western dining across from the Centre of Islamic Civilization.',
    description: 'Mecca Boutique Hotel & Restaurant is a base for exploring Tashkent’s old city. The magazine describes 30 guest rooms inspired by the 30 Juz of the Holy Qur’an, alongside a café, restaurant and rooftop views.',
    facts: [['30', 'Guest rooms'], ['18 m²', 'Average room size'], ['Queen', 'Bed size']],
    amenities: ['Indonesian and Western cuisine', 'Café and bar', 'Rooftop views'],
    photo: ['mecca', 'Covered café terrace at Mecca Boutique Hotel & Restaurant'],
    photos: [['mecca-room', 'Queen-bed guest room'], ['mecca-dining', 'Indoor dining room'], ['mecca', 'Covered café terrace']],
  },
  {
    id: 'hadith-hotel',
    city: 'samarkand',
    name: 'Hadith Hotel',
    category: 'Hotel & wellness',
    location: 'Imam Al-Bukhari Complex, Samarkand region',
    summary: 'A 114-room hotel at the Imam Al-Bukhari Complex, with an indoor pool, sports courts and spa facilities.',
    description: 'At the Imam Al-Bukhari Complex, Hadith Hotel has rooms inspired by the surahs of the Holy Qur’an. The property combines accommodation with dining, recreation, and indoor wellness facilities.',
    facts: [['114', 'Guest rooms'], ['Deluxe', 'Room category'], ['Presidential', 'Suite category']],
    amenities: ['7oz Espresso Café', 'Bar and lounge', 'Courtyards and garden', 'Indoor swimming pool', 'Gym', 'Tennis and padel courts', 'Turkish hammam', 'Sauna', 'Massage suite', 'Beauty salon'],
    photo: ['hadith', 'Hadith Hotel exterior and fountains at dusk'],
    photos: [['hadith-deluxe', 'Deluxe room'], ['hadith-suite', 'Presidential Suite living room'], ['hadith-lounge', 'Bar and lounge'], ['hadith-pool', 'Indoor swimming pool'], ['hadith-hammam', 'Turkish hammam']],
  },
  {
    id: 'kampoeng-indonesia',
    city: 'samarkand',
    name: 'Kampoeng Indonesia',
    category: 'Hotel',
    location: 'Imam Al-Bukhari Complex, Samarkand region',
    summary: 'Indonesian hospitality and 22 guest rooms within the Imam Al-Bukhari Complex.',
    description: 'Kampoeng Indonesia welcomes individuals, families and groups at the Imam Al-Bukhari Complex. The magazine lists a mix of single, twin, triple and double room types, including doubles with a balcony.',
    facts: [['22', 'Guest rooms'], ['5 types', 'Room configurations']],
    amenities: ['Indonesian cuisine', 'Standard single', 'Standard twin', 'Standard triple', 'Double room', 'Double balcony'],
    photo: ['kampoeng', 'Kampoeng Indonesia entrance at twilight'],
    photos: [['kampoeng-balcony', 'Double balcony room'], ['kampoeng-twin', 'Standard twin room'], ['kampoeng-dining', 'Dining area']],
  },
  {
    id: 'graha-nusantara-villas',
    city: 'samarkand',
    name: 'Graha Nusantara Villas',
    category: 'Private villas',
    location: 'Imam Al-Bukhari Complex, Samarkand region',
    summary: 'Four private villas with shared living spaces suited to families, groups and extended stays.',
    description: 'Graha Nusantara Villas brings Indonesian hospitality to four private villas within the Imam Al-Bukhari Complex. The private format gives families and groups space to gather between visits around Samarkand.',
    facts: [['4', 'Private villas']],
    amenities: ['Living and dining spaces', 'Covered seating areas', 'Indonesian cuisine'],
    photo: ['villas', 'Covered outdoor lounge at Graha Nusantara Villas'],
    photos: [['villas-lounge', 'Villa living room'], ['villas-dining', 'Villa dining room'], ['villas-exterior', 'Villa exterior']],
  },
];

export const experiences = [
  {
    id: 'tashkent-and-samarkand',
    name: 'Tashkent & Samarkand',
    cities: ['tashkent', 'samarkand'],
    duration: '4 days',
    photo: ['registan-day', 'A daytime panorama of Registan Square'],
    summary: 'An introduction to both cities, from the capital’s old town to the monumental squares of the Silk Road.',
    days: [
      ['Arrive in Tashkent', 'Keep time for airport arrival, hotel check-in and a relaxed evening.'],
      ['Explore the capital', 'Pair Chorsu Bazaar and Hazrati Imam with a short metro ride.'],
      ['Continue to Samarkand', 'Allow time for the intercity journey, then visit Registan Square.'],
      ['Samarkand heritage', 'Visit Shah-i-Zinda and Siyob Bazaar, then continue to your departure point as timing allows.'],
    ],
  },
  {
    id: 'tashkent-bazaars-and-metro',
    name: 'Tashkent’s bazaars & metro',
    cities: ['tashkent'],
    duration: '1 day',
    photo: ['chorsu', 'Dome of Chorsu Bazaar above the market'],
    summary: 'Spend a day between market stalls, the old city’s religious architecture and decorated metro stations.',
    days: [['A day in the capital', 'Start at Chorsu Bazaar and the Hazrati Imam Complex. Pause for lunch, then ride the metro to see its station interiors.']],
  },
  {
    id: 'samarkand-heritage',
    name: 'Samarkand’s tilework & heritage',
    cities: ['samarkand'],
    duration: '2 days',
    photo: ['shah-i-zinda', 'Tiled façades and a turquoise dome at Shah-i-Zinda'],
    summary: 'Make time for Samarkand’s blue-tiled monuments, market life and the Imam Al-Bukhari Complex.',
    days: [
      ['The historic city', 'Visit Registan Square, Gur-e-Amir and Siyob Bazaar at a pace that leaves time for photographs and lunch.'],
      ['Blue tiles and religious heritage', 'See Shah-i-Zinda, then plan a separate visit to the Imam Al-Bukhari Complex in the Samarkand region.'],
    ],
  },
];

export const services = [
  ['key', 'Partner accommodation', 'Compare documented properties in Tashkent and Samarkand and discuss room needs, meal preferences and availability.', '/hotels/'],
  ['route', 'Tailor-made itineraries', 'Develop a program around your travelers’ interests, group size and pace, from a one-city stay to a two-city itinerary.', '/experiences/'],
  ['compass', 'Local ground handling', 'Scope the on-the-ground arrangements your itinerary needs in Tashkent and Samarkand, including arrival, transfer and sightseeing requirements.', '/contact/?type=Ground+handling'],
];

export const partnership = [
  ['Share your brief', 'Tell us where your travelers want to go, when they plan to travel and what your agency needs on the ground.'],
  ['Review options together', 'Discuss itinerary pacing and match your requirements to the relevant partner properties.'],
  ['Agree the arrangements', 'Confirm scope, availability and commercial terms with EGI Travel before presenting a final program to your clients.'],
];
