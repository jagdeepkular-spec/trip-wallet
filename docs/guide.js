// City guide content. These are editor's picks written for this app, not live rankings.
// Each city: lat/lon (for weather and the map), then three lists of [name, short note, where].
// "where" is what Google Maps gives directions to. Sights without it use the name and the city; advice without it has no directions link.
window.GUIDE = {
  'Phuket': {
    lat: 7.8936, lon: 98.2966, country: 'Thailand',
    top: [
      ['Big Buddha', 'Hilltop statue with island views'],
      ['Old Phuket Town', 'Sino-Portuguese shophouses and cafés'],
      ['Wat Chalong', 'The island’s main temple'],
      ['Promthep Cape', 'Best known sunset point'],
      ['Phi Phi Islands', 'Full-day boat trip', 'Phi Phi Islands, Thailand'],
      ['Phang Nga Bay', 'Limestone cliffs and James Bond Island', 'Phang Nga Bay, Thailand'],
      ['Kata Beach', 'Calmer than Patong, good swimming'],
      ['Karon Viewpoint', 'Three beaches in one view'],
      ['Freedom Beach', 'Quiet cove near Patong, by longtail boat'],
      ['Bangla Road', 'Patong’s night-time strip']
    ],
    eat: [
      ['No.6 Restaurant', 'Busy, simple Thai in Patong'],
      ['Baan Rim Pa', 'Thai dining on the cliff at Kalim'],
      ['Raya Restaurant', 'Classic Phuket dishes in Old Town'],
      ['Kan Eang @ Pier', 'Seafood by the water at Chalong'],
      ['Banzaan Fresh Market', 'Market and food stalls behind Jungceylon']
    ],
    must: [
      ['Watch sunset at Promthep Cape', 'Arrive 45 minutes early', 'Promthep Cape, Phuket, Thailand'],
      ['Take a longtail boat', 'Short hop to Freedom or Paradise Beach'],
      ['Walk Old Town on Sunday evening', 'Lard Yai walking street market', 'Lard Yai Sunday Walking Street, Phuket, Thailand'],
      ['Try a Thai massage', 'Plenty of good shops around Patong'],
      ['Book island trips a day ahead', 'Boats leave early in the morning']
    ]
  },
  'Barcelona': {
    lat: 41.3874, lon: 2.1686, country: 'Spain',
    top: [
      ['Sagrada Família', 'Gaudí’s basilica · book ahead'],
      ['Park Güell', 'Mosaic terraces and city views'],
      ['Gothic Quarter', 'Old lanes, cathedral, tapas bars'],
      ['Casa Batlló', 'Gaudí house on Passeig de Gràcia'],
      ['La Pedrera (Casa Milà)', 'Rooftop chimneys'],
      ['La Boqueria Market', 'Food market off La Rambla'],
      ['Montjuïc', 'Cable car, castle and gardens'],
      ['Barceloneta Beach', 'City beach and seafront walk'],
      ['Picasso Museum', 'Early works in El Born'],
      ['Palau de la Música Catalana', 'Stained-glass concert hall']
    ],
    eat: [
      ['Cervecería Catalana', 'Popular tapas, expect a queue'],
      ['El Xampanyet', 'Cava and tapas in El Born'],
      ['Bar Cañete', 'Counter dining near La Rambla'],
      ['7 Portes', 'Old-school paella restaurant'],
      ['La Boqueria Market', 'Stalls and counters for lunch']
    ],
    must: [
      ['Book Sagrada Família tickets early', 'Timed entry sells out in summer', 'Sagrada Família, Barcelona, Spain'],
      ['Walk Passeig de Gràcia', 'Gaudí houses and shopping', 'Passeig de Gràcia, Barcelona, Spain'],
      ['Evening in El Born', 'Tapas bars and narrow streets', 'El Born, Barcelona, Spain'],
      ['Sunset from Bunkers del Carmel', 'Whole-city viewpoint', 'Bunkers del Carmel, Barcelona, Spain'],
      ['Watch for pickpockets', 'Especially La Rambla and the metro']
    ]
  },
  'Palma de Mallorca': {
    lat: 39.5696, lon: 2.6502, country: 'Spain',
    top: [
      ['Palma Cathedral (La Seu)', 'Gothic cathedral by the sea'],
      ['Bellver Castle', 'Round castle with bay views'],
      ['Old Town', 'Lanes, courtyards and shops'],
      ['Royal Palace of La Almudaina', 'Next to the cathedral'],
      ['Passeig des Born', 'Tree-lined boulevard']
    ],
    eat: [['Mercat de l’Olivar', 'Market with tapas counters'], ['Ca’n Joan de S’Aigo', 'Historic café, ensaimadas and ice cream']],
    must: [['Try an ensaimada', 'Mallorca’s spiral pastry'], ['Stay near the old town', 'Ship is in port until late afternoon only']]
  },
  'Marseille': {
    lat: 43.2965, lon: 5.3698, country: 'France',
    top: [
      ['Notre-Dame de la Garde', 'Hilltop basilica and views'],
      ['Vieux-Port', 'Old harbour and fish market'],
      ['Le Panier', 'Oldest quarter, street art'],
      ['MuCEM', 'Museum on the waterfront'],
      ['Calanques', 'Sea cliffs, by boat from the port']
    ],
    eat: [['Vieux-Port restaurants', 'Bouillabaisse is the local dish'], ['Le Panier cafés', 'Light lunch in the old quarter']],
    must: [['Take the little train or bus up to the basilica', 'Steep walk otherwise', 'Notre-Dame de la Garde, Marseille, France'], ['Aix-en-Provence is 40 minutes away', 'If you prefer a Provence town', 'Aix-en-Provence, France']]
  },
  'La Spezia': {
    lat: 44.1025, lon: 9.8241, country: 'Italy',
    top: [
      ['Cinque Terre', 'Five cliff villages by train or boat', 'Monterosso al Mare, Italy'],
      ['Pisa', 'Leaning Tower, about an hour away', 'Leaning Tower of Pisa, Italy'],
      ['Florence', 'Duomo and Uffizi, about two hours away', 'Florence Cathedral, Italy'],
      ['Portovenere', 'Harbour village by boat', 'Portovenere, Italy'],
      ['Lucca', 'Walled town, quieter than Pisa', 'Lucca, Italy']
    ],
    eat: [['Focaccia and pesto', 'Liguria is where both come from'], ['Seafood in Vernazza or Monterosso', 'Lunch in Cinque Terre']],
    must: [['Pick one: Cinque Terre, Pisa or Florence', 'Not enough time for all in one port day'], ['Check the last train back', 'Ship leaves in the evening']]
  },
  'Rome': {
    lat: 41.9028, lon: 12.4964, country: 'Italy',
    top: [
      ['Colosseum', 'Book a timed ticket'],
      ['Roman Forum', 'Same ticket as the Colosseum'],
      ['Vatican Museums and Sistine Chapel', 'Book ahead'],
      ['St Peter’s Basilica', 'Free entry, security queue'],
      ['Trevi Fountain', 'Busy all day'],
      ['Pantheon', 'Ticket needed'],
      ['Piazza Navona', 'Fountains and cafés']
    ],
    eat: [['Trastevere', 'Trattorias for a long lunch'], ['Campo de’ Fiori area', 'Pizza and pasta near the centre']],
    must: [['Allow travel time from Civitavecchia', 'About 70–90 minutes each way'], ['Cover shoulders and knees', 'Required at the Vatican']]
  },
  'Naples': {
    lat: 40.8518, lon: 14.2681, country: 'Italy',
    top: [
      ['Pompeii', 'Roman city under Vesuvius', 'Pompeii Archaeological Park, Italy'],
      ['Capri', 'Ferry from the port', 'Capri, Italy'],
      ['Naples historic centre', 'Spaccanapoli and churches'],
      ['Naples Archaeological Museum', 'Pompeii’s treasures'],
      ['Sorrento', 'Clifftop town across the bay', 'Sorrento, Italy']
    ],
    eat: [['L’Antica Pizzeria da Michele', 'Famous, simple pizza'], ['Gino e Toto Sorbillo', 'Pizza on Via dei Tribunali'], ['Gran Caffè Gambrinus', 'Coffee and sfogliatella']],
    must: [['Eat a pizza in the city where it began', 'Margherita or marinara'], ['Pick Pompeii or Capri', 'Each takes most of the day']]
  },
  'Dubai': {
    lat: 25.2048, lon: 55.2708, country: 'United Arab Emirates',
    top: [
      ['Burj Khalifa', 'World’s tallest tower · book a timed ticket'],
      ['Dubai Fountain', 'Evening shows on the lake by Dubai Mall'],
      ['Museum of the Future', 'Ring-shaped museum · book ahead'],
      ['Dubai Frame', 'Views of old and new Dubai'],
      ['Al Fahidi Historical Neighbourhood', 'Old lanes, wind towers and small museums'],
      ['Gold Souk', 'Gold market in Deira'],
      ['Dubai Creek abra station', 'Cross the creek in a wooden boat'],
      ['Palm Jumeirah', 'Palm-shaped island and its boardwalk'],
      ['Dubai Marina Walk', 'Waterside walk among the towers'],
      ['Jumeirah Mosque', 'Guided visits for non-Muslims'],
      ['Dubai Miracle Garden', 'Flower garden, open in the cooler months']
    ],
    eat: [],
    must: [
      ['See the fountain after dark', 'Shows repeat through the evening', 'Dubai Fountain, Dubai, United Arab Emirates'],
      ['Take a desert safari', 'Dunes and dinner; the operator usually collects you'],
      ['Shop at Dubai Mall', 'Also has the aquarium and an ice rink', 'The Dubai Mall, Dubai, United Arab Emirates'],
      ['Browse the Spice Souk', 'A short walk from the Gold Souk', 'Spice Souk, Deira, Dubai, United Arab Emirates'],
      ['Visit Global Village', 'Evening fair with country pavilions, in the winter season', 'Global Village, Dubai, United Arab Emirates'],
      ['Dress modestly at mosques and in old Dubai', 'Cover shoulders and knees']
    ]
  },
  'Vancouver': {
    lat: 49.2827, lon: -123.1207, country: 'Canada',
    top: [
      ['Stanley Park', 'Forest, seawall and totem poles'],
      ['Granville Island Public Market', 'Food market, crafts and small ferries'],
      ['Capilano Suspension Bridge Park', 'High bridge and treetop walk', 'Capilano Suspension Bridge Park, North Vancouver, Canada'],
      ['Grouse Mountain', 'Gondola, snow and city views', 'Grouse Mountain, North Vancouver, Canada'],
      ['Gastown Steam Clock', 'Oldest part of the city'],
      ['Canada Place', 'White sails on the harbour'],
      ['Museum of Anthropology at UBC', 'First Nations art and carvings'],
      ['Vancouver Aquarium', 'Inside Stanley Park'],
      ['Queen Elizabeth Park', 'Gardens, conservatory and skyline view'],
      ['Science World', 'Hands-on science, good with children'],
      ['Kitsilano Beach', 'Beach walk with mountain views']
    ],
    eat: [],
    must: [
      ['Walk or cycle the seawall', 'The loop around Stanley Park is about 9 km', 'Stanley Park Seawall, Vancouver, Canada'],
      ['Ride the little ferry to Granville Island', 'Short hop across False Creek', 'Aquabus Hornby Street dock, Vancouver, Canada'],
      ['Shop on Robson Street', 'Main downtown shopping street', 'Robson Street, Vancouver, Canada'],
      ['Punjabi Market', 'Indian shops and sweets on Main Street', 'Punjabi Market, Main Street, Vancouver, Canada'],
      ['Pack a rain jacket', 'January is cool and often wet']
    ]
  },
  'Milan': {
    lat: 45.4642, lon: 9.19, country: 'Italy',
    top: [
      ['Duomo di Milano', 'Walk on the rooftop terraces'],
      ['Galleria Vittorio Emanuele II', 'Glass-roofed arcade'],
      ['The Last Supper', 'Tickets sell out weeks ahead'],
      ['Sforza Castle', 'Castle and park'],
      ['Navigli', 'Canals, best in the evening'],
      ['Brera', 'Art gallery and small streets']
    ],
    eat: [['Luini', 'Panzerotti near the Duomo'], ['Navigli district', 'Aperitivo by the canals'], ['Risotto alla milanese', 'The local dish, widely served']],
    must: [['Book The Last Supper as soon as dates open', 'Entry is timed and limited', 'Santa Maria delle Grazie, Milan, Italy'], ['Aperitivo hour', 'Drinks with snacks from about 18:00']]
  }
};

// Restaurants per city: [name, Google rating, number of reviews, cuisine, lat, lon].
// Taken from Google Maps results for "best restaurants in <city>" on the date below; ratings change over time.
window.GUIDE_RESTAURANTS_CHECKED = '2026-12-23';
window.GUIDE_RESTAURANTS = {
 "Barcelona": [
  ["Paisano Bistró", 4.9, 8078, "Italian", 41.40487, 2.17593],
  ["Prado de Flores", 4.8, 17108, "Mediterranean", 41.38515, 2.17116],
  ["Gourmet Sensi", 4.8, 9885, "Tapas", 41.38064, 2.17954],
  ["Fa Patxoca", 4.8, 9354, "Mediterranean", 41.38552, 2.17767],
  ["Le Bistro Sensi", 4.8, 8430, "Tapas", 41.38151, 2.17892],
  ["Cera 23", 4.8, 7133, "Mediterranean", 41.37888, 2.16632],
  ["Viana Barcelona", 4.8, 5337, "Fusion", 41.37981, 2.17619],
  ["Bistro Sagrada", 4.8, 4465, "Mediterranean", 41.40238, 2.17761],
  ["RAO Restaurant", 4.8, 2897, "Tapas", 41.38427, 2.16967],
  ["Amades Restaurant", 4.8, 2191, "Mediterranean", 41.38221, 2.17515]
 ],
 "Milan": [
  ["Gloria Osteria Milano", 4.8, 12958, "Italian", 45.47182, 9.18344],
  ["Via Pasteria - Corso Italia", 4.7, 11233, "Italian", 45.4579, 9.1874],
  ["Bosco Verticale Restaurant", 4.7, 1286, "Italian", 45.48671, 9.19104],
  ["DeRos Restaurant", 4.7, 1075, "Seafood", 45.46861, 9.19053],
  ["Ribot Restaurant", 4.6, 5360, "Italian", 45.48323, 9.13802],
  ["Trattoria Trippa", 4.6, 1826, "Italian", 45.45217, 9.20548]
 ],
 "Palma de Mallorca": [
  ["Ca n'Ela Restaurant Vegà", 4.8, 2550, "Vegan", 39.56825, 2.64554],
  ["Fera Palma", 4.8, 1124, "Fine dining", 39.57204, 2.64676],
  ["El Camino", 4.7, 3337, "Mediterranean", 39.57102, 2.64785],
  ["FERVOR", 4.6, 3412, "Mediterranean", 39.57059, 2.65268],
  ["Wine & Food Restaurant", 4.6, 2216, "Mediterranean", 39.57092, 2.65213],
  ["Adrian Quetglas", 4.6, 1792, "Tapas", 39.57327, 2.64318],
  ["La Malvasia", 4.5, 3674, "Restaurant", 39.57109, 2.64904]
 ],
 "Marseille": [
  ["Chez Nous", 4.9, 941, "French", 43.29178, 5.38417],
  ["O'Bidul", 4.9, 918, "French", 43.29196, 5.3807],
  ["Ourea", 4.9, 885, "Restaurant", 43.29059, 5.37337],
  ["Maison Charlie", 4.8, 1200, "Restaurant", 43.29698, 5.36735],
  ["Wood la cantine gourmande", 4.7, 1247, "French", 43.29679, 5.3705],
  ["AM par Alexandre Mazzia", 4.7, 957, "Fine dining", 43.27005, 5.38627],
  ["Le Bouchon Provençal", 4.6, 2710, "Restaurant", 43.29303, 5.3715],
  ["La Mercerie", 4.6, 1458, "Restaurant", 43.29581, 5.37842]
 ],
 "La Spezia": [
  ["La Taverna Del Metallo", 4.7, 1704, "Ligurian", 44.10772, 9.8181],
  ["Osteria da Bartali", 4.6, 2148, "Seafood", 44.10595, 9.8248],
  ["L'Osteria della Corte", 4.6, 1481, "Ligurian", 44.10863, 9.81555],
  ["Trattoria Bellavista", 4.6, 1213, "Ligurian", 44.10472, 9.81859],
  ["Vicolo Intherno", 4.5, 1349, "Italian", 44.10532, 9.81881],
  ["Ristorante Trattoria Roma", 4.5, 1177, "Italian", 44.11063, 9.81526],
  ["Antica Osteria Dei Camalli", 4.5, 877, "Ligurian", 44.10554, 9.82377]
 ],
 "Rome": [
  ["La Nuova Piazzetta", 4.8, 57451, "Italian", 41.89332, 12.48919],
  ["Pane e Salame", 4.8, 8933, "Italian", 41.90063, 12.48177],
  ["CiPASSO", 4.8, 5256, "Italian", 41.90202, 12.47589],
  ["Rione XIV Bistrot", 4.8, 2364, "Italian", 41.90361, 12.46224],
  ["Mimì e Cocò", 4.7, 10146, "Italian", 41.89814, 12.47139],
  ["Cantina e Cucina", 4.6, 18332, "Italian", 41.89795, 12.47164],
  ["La locanda del tempio", 4.6, 10679, "Roman", 41.89999, 12.48038],
  ["Ambrosia Rooftop Restaurant & Bar", 4.6, 2078, "Italian", 41.90082, 12.49365]
 ],
 "Naples": [
  ["La Locanda del Monacone", 4.9, 5399, "Neapolitan", 40.85921, 14.25043],
  ["La Locanda Gesù Vecchio", 4.7, 3585, "Neapolitan", 40.84724, 14.25715],
  ["Osteria da Ciccio e Mery", 4.7, 1200, "Restaurant", 40.84076, 14.2534],
  ["La Lazzara Trattoria e Pizzeria", 4.6, 7426, "Trattoria and pizza", 40.84038, 14.25438],
  ["Januarius", 4.6, 2243, "Restaurant", 40.85223, 14.25892],
  ["Taverna dell'Arte", 4.6, 868, "Italian", 40.84579, 14.25616]
 ],
 "Phuket": [
  ["Cappadocia Turkish Restaurant", 4.9, 10435, "Turkish", 7.90035, 98.30071],
  ["Zuri Restaurant", 4.9, 8777, "Restaurant", 7.89032, 98.2934],
  ["Tandoori Flames", 4.8, 25997, "Indian", 7.89205, 98.29462],
  ["Amritsr Restaurant", 4.8, 11983, "Indian", 7.89483, 98.29584],
  ["Naughty Nuri’s Phuket", 4.7, 6413, "Restaurant", 7.89812, 98.29968],
  ["BON Patong Beach", 4.7, 1186, "Asian", 7.89863, 98.29982],
  ["Patong Sunset View Restaurant", 4.7, 986, "Restaurant", 7.88443, 98.30574]
 ]
};

// Vegetarian-friendly places per city: [name, Google rating, reviews, cuisine, lat, lon, kind].
// kind: "veg" = Google lists it as a vegetarian restaurant, "vegan" = as a vegan restaurant,
// "options" = another kind of restaurant that Google returned for a vegetarian search (check the menu).
window.GUIDE_VEG = {
 "Barcelona": [
  ["Restaurant L'Encant Vegetarià", 4.9, 1522, "Vegetarian", 41.40389, 2.1819, "veg"],
  ["Mad Mad Vegan", 4.8, 2084, "Vegan", 41.38863, 2.15867, "vegan"],
  ["All you eat is love", 4.7, 2927, "Restaurant", 41.39169, 2.19145, "options"],
  ["Vegan Tulsi Restaurant", 4.7, 1622, "Vegan", 41.38201, 2.16879, "vegan"],
  ["The Vegan Corner", 4.7, 1065, "Vegan", 41.38141, 2.17845, "vegan"],
  ["Vegan Mount", 4.7, 851, "Vegan", 41.40488, 2.17983, "vegan"],
  ["Fat Veggies", 4.6, 2157, "Vegetarian", 41.39622, 2.17137, "veg"],
  ["Restaurant Amaltea", 4.5, 1140, "Vegetarian", 41.38362, 2.15835, "veg"],
  ["Teresa Carles", 4.4, 7335, "Vegetarian", 41.38514, 2.16803, "veg"]
 ],
 "Milan": [
  ["Joia", 4.6, 1312, "Vegetarian", 45.47714, 9.20186, "veg"],
  ["Govinda Restaurant", 4.6, 864, "Indian", 45.46199, 9.18547, "options"],
  ["GIARDÍ", 4.6, 731, "Vegan", 45.48074, 9.20345, "vegan"],
  ["La Colubrina", 4.5, 1473, "Vegan", 45.47737, 9.20643, "vegan"],
  ["Alhambra Risto veg", 4.5, 1433, "Vegan", 45.47842, 9.20637, "vegan"],
  ["Cactus Milano", 4.5, 525, "Italian", 45.47884, 9.18463, "options"],
  ["Saravanaa Bhavan Milano", 4.3, 810, "Indian", 45.46137, 9.19123, "options"]
 ],
 "Palma de Mallorca": [
  ["Ca n'Ela Restaurant Vegà", 4.8, 2550, "Vegan", 39.56825, 2.64554, "vegan"],
  ["Madras Indian Restaurant", 4.8, 1649, "Indian", 39.56865, 2.6319, "options"],
  ["La Mujer De Verde (Bon Lloc)", 4.8, 1396, "Vegan", 39.57063, 2.64277, "vegan"],
  ["Avocado Mallorca", 4.8, 1252, "Health food", 39.55367, 2.60554, "options"],
  ["Mouna", 4.8, 509, "Vegetarian", 39.56919, 2.644, "veg"],
  ["Temple Natura Café Garden", 4.7, 1647, "Vegan", 39.56775, 2.65457, "vegan"],
  ["GUSTAR Restaurante", 4.7, 1116, "Mediterranean", 39.57167, 2.65295, "options"],
  ["Sabores de Sandra", 4.5, 893, "Vegan", 39.57709, 2.63792, "vegan"]
 ],
 "Marseille": [
  ["Mauvaise Herbe Bistrot", 4.9, 833, "Restaurant", 43.29442, 5.37683, "options"],
  ["C’est Bon", 4.8, 1896, "Vegetarian", 43.30206, 5.39785, "veg"],
  ["Maison Charlie", 4.8, 1200, "Restaurant", 43.29698, 5.36735, "options"],
  ["Maison Nosh", 4.8, 695, "Vegetarian", 43.2927, 5.37153, "veg"],
  ["Wood la cantine gourmande", 4.7, 1247, "French", 43.29679, 5.3705, "options"],
  ["Mariposas", 4.5, 952, "Vegan", 43.29287, 5.3833, "vegan"],
  ["Café l'Écomotive", 4.4, 1402, "Vegetarian", 43.30139, 5.38083, "veg"]
 ],
 "La Spezia": [
  ["Naruto Ramen", 4.9, 903, "Japanese", 44.10767, 9.81782, "options"],
  ["Bjoin", 4.8, 2637, "Brunch", 44.10957, 9.81632, "options"],
  ["CYBUS La Focaccia Gourmet", 4.8, 329, "Ligurian", 44.10724, 9.8148, "options"],
  ["Origami House", 4.7, 992, "Vegan", 44.10476, 9.82191, "vegan"],
  ["Crazy Bruschetta", 4.7, 452, "Restaurant", 44.10547, 9.82388, "options"],
  ["La Nuova Spezia", 4.4, 3268, "Restaurant", 44.10318, 9.81856, "options"],
  ["L' Arte della Tigella", 4.3, 555, "Pizza", 44.1039, 9.82235, "options"]
 ],
 "Rome": [
  ["Vrindaa Restaurant and Food Studio", 4.8, 902, "Vegan", 41.91879, 12.49746, "vegan"],
  ["VEG-Joy", 4.7, 559, "Vegan", 41.88351, 12.51266, "vegan"],
  ["Écru", 4.6, 737, "Vegetarian", 41.89993, 12.4646, "veg"],
  ["Rifugio Romano", 4.5, 6787, "Vegan", 41.90444, 12.4996, "vegan"],
  ["Buddy Veggy Restaurant Cafè", 4.5, 4722, "Vegan", 41.89663, 12.47471, "vegan"],
  ["Saravanaa Bhavan (Rome)", 4.5, 2716, "Vegan", 41.90505, 12.49887, "vegan"],
  ["Ops!", 4.5, 2276, "Vegan", 41.91123, 12.50085, "vegan"],
  ["Ma Va? (Prati)", 4.5, 871, "Vegan", 41.92073, 12.45906, "vegan"],
  ["Vega Food (Indian)", 4.4, 594, "Vegan", 41.89982, 12.47015, "vegan"],
  ["Il Margutta", 4.3, 2952, "Vegetarian", 41.90948, 12.47837, "veg"]
 ],
 "Naples": [
  ["Green M'ama", 4.8, 998, "Vegan", 40.84085, 14.25021, "vegan"],
  ["La Locanda Gesù Vecchio", 4.7, 3585, "Neapolitan", 40.84724, 14.25715, "options"],
  ["Officina Vegana", 4.7, 432, "Vegan", 40.84515, 14.25672, "vegan"],
  ["Vegetarian Butcher Shop", 4.7, 345, "Vegetarian", 40.84266, 14.22555, "veg"],
  ["OVEN Forno Vegetariano", 4.7, 327, "Vegetarian", 40.8497, 14.25272, "veg"],
  ["Bowl Napoli", 4.6, 829, "Restaurant", 40.84671, 14.2597, "options"],
  ["O Grin", 4.6, 619, "Vegan", 40.84665, 14.2559, "vegan"],
  ["Un Sorriso Integrale Amico Bio", 4.4, 1473, "Vegetarian", 40.84972, 14.25238, "veg"],
  ["Zero Zero Grano", 4.4, 1099, "Vegetarian", 40.83755, 14.24696, "veg"]
 ]
};
