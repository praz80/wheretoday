/* WhereToday? — place bank.
 * Fields: n = name, c = country, r = region/continent, lat/lon in degrees,
 * k = clue ladder [vague region/fact, stronger country-level hint, near-giveaway].
 * Pure data + pure helpers: safe to reuse on the Devvit server later.
 */
'use strict';

const PLACES = [
  /* ---------------- Indonesia ---------------- */
  { n: 'Jakarta', c: 'Indonesia', r: 'Asia', lat: -6.21, lon: 106.85, k: [
    'A sprawling tropical capital in Southeast Asia, close to the equator.',
    'This city floods in the rainy season, loves fried rice at midnight, and speaks Bahasa.',
    'Home to the Monas tower and the old port of Sunda Kelapa — the capital of Indonesia.'] },
  { n: 'Yogyakarta', c: 'Indonesia', r: 'Asia', lat: -7.80, lon: 110.36, k: [
    'A cultural heartland city on a large Southeast Asian island.',
    'Ruled by a sultan, famous for batik, gamelan and sweet gudeg stew.',
    'Gateway to the Borobudur and Prambanan temples on the island of Java.'] },
  { n: 'Surabaya', c: 'Indonesia', r: 'Asia', lat: -7.25, lon: 112.75, k: [
    'A hot port city on the north coast of a big Southeast Asian island.',
    'Known as the City of Heroes after a fierce 1945 battle against the British.',
    'Second-largest city of Indonesia, facing the island of Madura across a strait.'] },
  { n: 'Medan', c: 'Indonesia', r: 'Asia', lat: 3.59, lon: 98.67, k: [
    'A trading city near the northern tip of a long Southeast Asian island.',
    'Famous for durian, Lake Toba trips and a sultan\u2019s palace called Maimun.',
    'The largest city on the island of Sumatra, in Indonesia.'] },
  { n: 'Denpasar', c: 'Indonesia', r: 'Asia', lat: -8.67, lon: 115.21, k: [
    'The main city of a small, very famous holiday island in Southeast Asia.',
    'Hindu temples, offerings on the pavement and surf beaches are everywhere here.',
    'Capital of Bali, the Island of the Gods.'] },
  { n: 'Makassar', c: 'Indonesia', r: 'Asia', lat: -5.15, lon: 119.43, k: [
    'A port city on the southwestern arm of a K-shaped Southeast Asian island.',
    'Sailors from here crossed the sea in pinisi ships for centuries.',
    'Gateway to eastern Indonesia, on the island of Sulawesi.'] },
  { n: 'Bandung', c: 'Indonesia', r: 'Asia', lat: -6.91, lon: 107.61, k: [
    'A cool highland city surrounded by volcanoes in Southeast Asia.',
    'Art-deco streets, factory outlets and the 1955 Asia-Africa Conference happened here.',
    'The capital of West Java, nicknamed the Paris of Java.'] },
  { n: 'Palembang', c: 'Indonesia', r: 'Asia', lat: -2.99, lon: 104.76, k: [
    'One of the oldest cities in Southeast Asia, built along a wide river.',
    'Once the heart of the Srivijaya maritime empire; locals love pempek fish cakes.',
    'The Ampera Bridge spans the Musi River in this Sumatran city.'] },
  { n: 'Balikpapan', c: 'Indonesia', r: 'Asia', lat: -1.24, lon: 116.83, k: [
    'An oil-and-timber port on the east coast of a huge rainforest island.',
    'It sits near the site chosen for a brand-new national capital, Nusantara.',
    'A city on Borneo\u2019s east coast, in East Kalimantan.'] },
  { n: 'Jayapura', c: 'Indonesia', r: 'Asia', lat: -2.53, lon: 140.72, k: [
    'A city on the far eastern edge of Southeast Asia, near a Pacific border.',
    'It overlooks Yos Sudarso Bay and sits close to the border with Papua New Guinea.',
    'The capital of Papua province, on the island of New Guinea.'] },

  /* ---------------- Asia (rest) ---------------- */
  { n: 'Tokyo', c: 'Japan', r: 'Asia', lat: 35.68, lon: 139.69, k: [
    'A giant coastal metropolis in East Asia.',
    'The busiest pedestrian crossing on Earth is here, in Shibuya.',
    'Capital of Japan, home to the Skytree and the Imperial Palace.'] },
  { n: 'Kyoto', c: 'Japan', r: 'Asia', lat: 35.01, lon: 135.77, k: [
    'An old imperial city in East Asia, spared the worst of wartime bombing.',
    'Thousands of vermilion gates climb a mountain shrine above this city.',
    'Japan\u2019s former capital, famous for Fushimi Inari and golden Kinkaku-ji.'] },
  { n: 'Seoul', c: 'South Korea', r: 'Asia', lat: 37.57, lon: 126.98, k: [
    'A mountain-ringed capital on an East Asian peninsula.',
    'Kimchi, K-pop and a river called the Han flow through its story.',
    'Capital of South Korea, home to Gyeongbokgung Palace.'] },
  { n: 'Beijing', c: 'China', r: 'Asia', lat: 39.90, lon: 116.40, k: [
    'A vast northern capital in East Asia.',
    'A forbidden city of emperors sits at its centre, near a very great wall.',
    'Capital of China, home to Tiananmen Square and the Forbidden City.'] },
  { n: 'Shanghai', c: 'China', r: 'Asia', lat: 31.23, lon: 121.47, k: [
    'A futuristic river-mouth megacity in East Asia.',
    'Its skyline across the Huangpu River is one of the most photographed on Earth.',
    'China\u2019s largest city, famous for the Bund and the Oriental Pearl Tower.'] },
  { n: 'Hong Kong', c: 'China', r: 'Asia', lat: 22.32, lon: 114.17, k: [
    'A dense harbour city of skyscrapers on the South China Sea.',
    'A former British colony handed back in 1997; dim sum is a way of life.',
    'Its Peak tram overlooks Victoria Harbour.'] },
  { n: 'Taipei', c: 'Taiwan', r: 'Asia', lat: 25.03, lon: 121.57, k: [
    'An island capital in East Asia, famous for night markets.',
    'One of the world\u2019s tallest towers, shaped like a bamboo stalk, rises here.',
    'Home to Taipei 101 and the original Din Tai Fung.'] },
  { n: 'Bangkok', c: 'Thailand', r: 'Asia', lat: 13.76, lon: 100.50, k: [
    'A steamy river capital in mainland Southeast Asia.',
    'Golden wats, floating markets and famously spicy street food.',
    'Capital of Thailand, home to the Grand Palace and Wat Pho.'] },
  { n: 'Chiang Mai', c: 'Thailand', r: 'Asia', lat: 18.79, lon: 98.98, k: [
    'A cooler mountain city in the north of a Southeast Asian kingdom.',
    'Every November, thousands of lanterns rise into its night sky.',
    'The old walled city of the Lanna kingdom, in northern Thailand.'] },
  { n: 'Hanoi', c: 'Vietnam', r: 'Asia', lat: 21.03, lon: 105.85, k: [
    'A thousand-year-old capital in Southeast Asia, full of lakes.',
    'Pho for breakfast and a mausoleum for its founding leader, Ho Chi Minh.',
    'Capital of Vietnam, home to the Old Quarter and Hoan Kiem Lake.'] },
  { n: 'Ho Chi Minh City', c: 'Vietnam', r: 'Asia', lat: 10.82, lon: 106.63, k: [
    'A buzzing southern port city in Southeast Asia, all motorbikes.',
    'Older maps call it Saigon; the war history museums here are sobering.',
    'Vietnam\u2019s largest city, home to Ben Thanh Market.'] },
  { n: 'Kuala Lumpur', c: 'Malaysia', r: 'Asia', lat: 3.14, lon: 101.69, k: [
    'A capital at the muddy confluence of two rivers in Southeast Asia.',
    'Twin towers joined by a skybridge dominate its skyline.',
    'Capital of Malaysia, home to the Petronas Towers.'] },
  { n: 'Singapore', c: 'Singapore', r: 'Asia', lat: 1.35, lon: 103.82, k: [
    'A tiny island city-state just off a peninsula\u2019s southern tip.',
    'Supertrees glow at night and a ship seems to float on three towers.',
    'The Lion City, home to Marina Bay Sands and Gardens by the Bay.'] },
  { n: 'Manila', c: 'Philippines', r: 'Asia', lat: 14.60, lon: 120.98, k: [
    'A bay-side capital on the largest island of a Southeast Asian archipelago.',
    'Spanish walls of Intramuros, jeepneys, and some of Asia\u2019s oldest Chinatown streets.',
    'Capital of the Philippines, on the island of Luzon.'] },
  { n: 'Mumbai', c: 'India', r: 'Asia', lat: 19.08, lon: 72.88, k: [
    'A financial and film powerhouse on South Asia\u2019s west coast.',
    'Bollywood dreams and the dabbawala lunchbox runners call it home.',
    'India\u2019s largest city, home to the Gateway of India.'] },
  { n: 'Delhi', c: 'India', r: 'Asia', lat: 28.61, lon: 77.21, k: [
    'A layered capital in South Asia, old city beside new.',
    'Mughal tombs, a towering minaret and chaotic Old City bazaars.',
    'India\u2019s capital territory, home to India Gate and the Red Fort.'] },
  { n: 'Jaipur', c: 'India', r: 'Asia', lat: 26.91, lon: 75.79, k: [
    'A desert-edge city in South Asia painted a famous colour.',
    'Its old town was painted pink in 1876 to welcome a prince.',
    'The Pink City of Rajasthan, home to the Hawa Mahal.'] },
  { n: 'Kathmandu', c: 'Nepal', r: 'Asia', lat: 27.71, lon: 85.32, k: [
    'A valley capital in the foothills of the world\u2019s highest mountains.',
    'Trekkers bound for Everest start their journeys from here.',
    'Capital of Nepal, home to Durbar Square and Swayambhunath.'] },
  { n: 'Colombo', c: 'Sri Lanka', r: 'Asia', lat: 6.93, lon: 79.86, k: [
    'A port capital on a teardrop island south of India.',
    'Cinnamon gardens and a lotus-shaped tower mark its skyline.',
    'The commercial capital of Sri Lanka, on the Indian Ocean.'] },
  { n: 'Dhaka', c: 'Bangladesh', r: 'Asia', lat: 23.81, lon: 90.41, k: [
    'A river-delta capital in South Asia, dense and lively.',
    'It may be the rickshaw capital of the world — hundreds of thousands of them.',
    'Capital of Bangladesh, on the Buriganga River.'] },
  { n: 'Dubai', c: 'United Arab Emirates', r: 'Asia', lat: 25.20, lon: 55.27, k: [
    'A desert city on the Gulf that grew at astonishing speed.',
    'The tallest building on Earth pierces its skyline.',
    'Home to the Burj Khalifa and palm-shaped islands.'] },
  { n: 'Doha', c: 'Qatar', r: 'Asia', lat: 25.29, lon: 51.53, k: [
    'A peninsular capital on the Gulf, rich from gas beneath the sea.',
    'It hosted the 2022 football World Cup final tournament.',
    'Capital of Qatar, home to the Museum of Islamic Art.'] },
  { n: 'Ulaanbaatar', c: 'Mongolia', r: 'Asia', lat: 47.89, lon: 106.91, k: [
    'One of the coldest capitals on Earth, on a high Central Asian steppe.',
    'Nomads\u2019 round ger tents ring its Soviet-era centre.',
    'Capital of Mongolia, land of Genghis Khan.'] },
  { n: 'Almaty', c: 'Kazakhstan', r: 'Asia', lat: 43.24, lon: 76.89, k: [
    'A leafy city beneath snowy peaks in Central Asia.',
    'Its name echoes the apples that grow wild in the hills nearby.',
    'Kazakhstan\u2019s largest city, under the Trans-Ili Alatau mountains.'] },
  { n: 'Tbilisi', c: 'Georgia', r: 'Asia', lat: 41.72, lon: 44.78, k: [
    'A cliff-and-river capital in the Caucasus, at Europe\u2019s edge.',
    'Sulphur baths, wine older than writing and a fortress above the old town.',
    'Capital of Georgia, home to the Narikala Fortress.'] },

  /* ---------------- Europe ---------------- */
  { n: 'London', c: 'United Kingdom', r: 'Europe', lat: 51.51, lon: -0.13, k: [
    'A rainy river capital in northwestern Europe.',
    'A famous clock tower watches over its parliament by the Thames.',
    'Capital of the United Kingdom, home to Big Ben and Tower Bridge.'] },
  { n: 'Edinburgh', c: 'United Kingdom', r: 'Europe', lat: 55.95, lon: -3.19, k: [
    'A hilly northern city in Europe, built on old volcanoes.',
    'Its castle sits on a rock above a Royal Mile; August brings the Fringe festival.',
    'Capital of Scotland, home to Arthur\u2019s Seat.'] },
  { n: 'Dublin', c: 'Ireland', r: 'Europe', lat: 53.35, lon: -6.26, k: [
    'A literary capital on an island in Europe\u2019s northwest.',
    'A dark stout was first brewed here; a famous old library guards a gilded book.',
    'Capital of Ireland, home to Trinity College and the Book of Kells.'] },
  { n: 'Paris', c: 'France', r: 'Europe', lat: 48.86, lon: 2.35, k: [
    'A romantic river capital in western Europe.',
    'An iron lady of a tower was built here for the 1889 World\u2019s Fair.',
    'Capital of France, home to the Eiffel Tower and the Louvre.'] },
  { n: 'Berlin', c: 'Germany', r: 'Europe', lat: 52.52, lon: 13.40, k: [
    'A capital in central Europe once split in two by a wall.',
    'The wall fell in 1989; a gate called Brandenburg still stands.',
    'Capital of Germany, home to the Reichstag and Museum Island.'] },
  { n: 'Munich', c: 'Germany', r: 'Europe', lat: 48.14, lon: 11.58, k: [
    'A southern city in central Europe, gateway to high mountains.',
    'Every autumn it hosts the world\u2019s biggest beer festival.',
    'Home of Oktoberfest and Bayern\u2019s football club, in Bavaria.'] },
  { n: 'Rome', c: 'Italy', r: 'Europe', lat: 41.90, lon: 12.50, k: [
    'An ancient capital in southern Europe, layered with ruins.',
    'Gladiators fought in its great oval arena, the Colosseum.',
    'Capital of Italy, surrounding the Vatican City.'] },
  { n: 'Venice', c: 'Italy', r: 'Europe', lat: 45.44, lon: 12.32, k: [
    'A city in southern Europe where streets are made of water.',
    'Gondolas glide under hundreds of bridges; cars are banned.',
    'The floating city on the Adriatic, home to St Mark\u2019s Square.'] },
  { n: 'Florence', c: 'Italy', r: 'Europe', lat: 43.77, lon: 11.25, k: [
    'A Renaissance jewel in southern Europe, on the Arno River.',
    'Brunelleschi\u2019s great dome crowns its cathedral; Michelangelo\u2019s David stands here.',
    'Capital of Tuscany, birthplace of the Renaissance.'] },
  { n: 'Milan', c: 'Italy', r: 'Europe', lat: 45.46, lon: 9.19, k: [
    'A fashion and finance capital in northern southern Europe.',
    'One of the largest Gothic cathedrals in the world anchors its centre.',
    'Home to the Duomo and Leonardo\u2019s Last Supper, in Lombardy.'] },
  { n: 'Madrid', c: 'Spain', r: 'Europe', lat: 40.42, lon: -3.70, k: [
    'A high-plateau capital in southwestern Europe.',
    'Late dinners, the Prado\u2019s masterpieces and two giant football clubs.',
    'Capital of Spain, home to the Royal Palace and Retiro Park.'] },
  { n: 'Barcelona', c: 'Spain', r: 'Europe', lat: 41.39, lon: 2.17, k: [
    'A Mediterranean port city in southwestern Europe.',
    'Gaud\u00ed\u2019s unfinished basilica has been under construction since 1882.',
    'Capital of Catalonia, home to the Sagrada Fam\u00edlia.'] },
  { n: 'Lisbon', c: 'Portugal', r: 'Europe', lat: 38.72, lon: -9.14, k: [
    'A hilly Atlantic capital at Europe\u2019s western edge.',
    'Yellow trams climb its streets; custard tarts were invented nearby.',
    'Capital of Portugal, home to the Bel\u00e9m Tower.'] },
  { n: 'Amsterdam', c: 'Netherlands', r: 'Europe', lat: 52.37, lon: 4.90, k: [
    'A canal city in northwestern Europe, below sea level in places.',
    'More bicycles than people, and a ring of canals from its Golden Age.',
    'Capital of the Netherlands, home to the Rijksmuseum.'] },
  { n: 'Brussels', c: 'Belgium', r: 'Europe', lat: 50.85, lon: 4.35, k: [
    'A bilingual capital in western Europe, seat of a union.',
    'Waffles, chocolate and the headquarters of the European Union.',
    'Capital of Belgium, home to the Grand-Place and the Atomium.'] },
  { n: 'Vienna', c: 'Austria', r: 'Europe', lat: 48.21, lon: 16.37, k: [
    'An imperial capital on a great central European river.',
    'Mozart and Strauss waltzed here; coffee houses are institutions.',
    'Capital of Austria, home to Sch\u00f6nbrunn Palace.'] },
  { n: 'Prague', c: 'Czechia', r: 'Europe', lat: 50.08, lon: 14.44, k: [
    'A fairy-tale capital in the heart of Europe.',
    'A medieval astronomical clock performs hourly on its old town square.',
    'Capital of Czechia, home to Charles Bridge and a great castle.'] },
  { n: 'Budapest', c: 'Hungary', r: 'Europe', lat: 47.50, lon: 19.05, k: [
    'Twin cities joined across a great river in central Europe.',
    'Thermal baths steam all winter beneath a neo-Gothic parliament.',
    'Capital of Hungary, where Buda meets Pest on the Danube.'] },
  { n: 'Warsaw', c: 'Poland', r: 'Europe', lat: 52.23, lon: 21.01, k: [
    'A capital in eastern-central Europe, rebuilt from wartime rubble.',
    'Chopin was born nearby; its old town is a meticulous reconstruction.',
    'Capital of Poland, on the Vistula River.'] },
  { n: 'Krak\u00f3w', c: 'Poland', r: 'Europe', lat: 50.06, lon: 19.94, k: [
    'An old royal city in central Europe that survived the war intact.',
    'A dragon legend lives under its castle hill on the Vistula.',
    'Poland\u2019s former capital, home to Wawel Castle and Europe\u2019s largest medieval square.'] },
  { n: 'Athens', c: 'Greece', r: 'Europe', lat: 37.98, lon: 23.73, k: [
    'One of the oldest capitals in Europe, in its sunny southeast.',
    'A marble temple to a goddess of wisdom crowns its rocky hill.',
    'Capital of Greece, home to the Acropolis and the Parthenon.'] },
  { n: 'Istanbul', c: 'T\u00fcrkiye', r: 'Europe', lat: 41.01, lon: 28.98, k: [
    'A megacity straddling two continents across a famous strait.',
    'It was Byzantium, then Constantinople, before its current name.',
    'Home to the Hagia Sophia and the Grand Bazaar, on the Bosphorus.'] },
  { n: 'Copenhagen', c: 'Denmark', r: 'Europe', lat: 55.68, lon: 12.57, k: [
    'A harbour capital in northern Europe, built for cyclists.',
    'A little mermaid statue sits on a rock in its harbour.',
    'Capital of Denmark, home to Nyhavn and Tivoli Gardens.'] },
  { n: 'Stockholm', c: 'Sweden', r: 'Europe', lat: 59.33, lon: 18.07, k: [
    'A capital spread across an archipelago in northern Europe.',
    'Fourteen islands, a royal palace and a 1628 warship raised from the sea.',
    'Capital of Sweden, home to Gamla Stan and the Vasa Museum.'] },
  { n: 'Oslo', c: 'Norway', r: 'Europe', lat: 59.91, lon: 10.75, k: [
    'A fjord-side capital in northern Europe.',
    'Viking ships, a screaming painting and ski jumps above the city.',
    'Capital of Norway, home to the MUNCH museum.'] },
  { n: 'Helsinki', c: 'Finland', r: 'Europe', lat: 60.17, lon: 24.94, k: [
    'A Baltic capital in Europe\u2019s far north, land of saunas.',
    'A white cathedral watches over its harbour; winter days are very short.',
    'Capital of Finland, the Daughter of the Baltic.'] },
  { n: 'Reykjav\u00edk', c: 'Iceland', r: 'Europe', lat: 64.15, lon: -21.94, k: [
    'The world\u2019s northernmost capital, on a volcanic Atlantic island.',
    'Geothermal pools, northern lights and a church shaped like basalt columns.',
    'Capital of Iceland, home to Hallgr\u00edmskirkja.'] },
  { n: 'Zurich', c: 'Switzerland', r: 'Europe', lat: 47.38, lon: 8.54, k: [
    'A lake-side banking city in the middle of Europe.',
    'Chocolate, watches and very punctual trains define it.',
    'Switzerland\u2019s largest city, at the north end of its lake.'] },
  { n: 'Dubrovnik', c: 'Croatia', r: 'Europe', lat: 42.65, lon: 18.09, k: [
    'A walled Adriatic city in southeastern Europe.',
    'Its marble streets played King\u2019s Landing in a famous TV series.',
    'The Pearl of the Adriatic, in southern Croatia.'] },
  { n: 'Valletta', c: 'Malta', r: 'Europe', lat: 35.90, lon: 14.51, k: [
    'A tiny fortress capital on a Mediterranean island.',
    'Built by the Knights of St John after the Great Siege of 1565.',
    'Capital of Malta, one of Europe\u2019s smallest capitals.'] },

  /* ---------------- Africa ---------------- */
  { n: 'Cairo', c: 'Egypt', r: 'Africa', lat: 30.04, lon: 31.24, k: [
    'A vast desert-edge capital in North Africa.',
    'The last surviving wonder of the ancient world stands on its outskirts.',
    'Capital of Egypt, gateway to the Pyramids of Giza.'] },
  { n: 'Marrakech', c: 'Morocco', r: 'Africa', lat: 31.63, lon: -7.99, k: [
    'A rose-red city at the foot of snowy mountains in North Africa.',
    'Its medina buzzes around the Jemaa el-Fnaa square at dusk.',
    'The Red City of Morocco, beneath the Atlas Mountains.'] },
  { n: 'Casablanca', c: 'Morocco', r: 'Africa', lat: 33.57, lon: -7.59, k: [
    'A Atlantic port city in North Africa, made famous by a film.',
    'One of the world\u2019s largest mosques stands partly over the ocean here.',
    'Morocco\u2019s largest city, home to the Hassan II Mosque.'] },
  { n: 'Tunis', c: 'Tunisia', r: 'Africa', lat: 36.80, lon: 10.18, k: [
    'A Mediterranean capital in North Africa, near ancient ruins.',
    'The ruins of Carthage lie just outside this city.',
    'Capital of Tunisia, on the Gulf of Tunis.'] },
  { n: 'Lagos', c: 'Nigeria', r: 'Africa', lat: 6.52, lon: 3.37, k: [
    'A mega-port on West Africa\u2019s Atlantic coast.',
    'Africa\u2019s largest city by some counts, built around lagoons and islands.',
    'Nigeria\u2019s commercial giant, home to Victoria Island.'] },
  { n: 'Accra', c: 'Ghana', r: 'Africa', lat: 5.60, lon: -0.19, k: [
    'A coastal capital in West Africa, proud and musical.',
    'A giant Black Star monument honours independence in 1957.',
    'Capital of Ghana, home to Black Star Square.'] },
  { n: 'Dakar', c: 'Senegal', r: 'Africa', lat: 14.72, lon: -17.47, k: [
    'The westernmost capital on mainland Africa.',
    'A huge African Renaissance monument overlooks the Atlantic here.',
    'Capital of Senegal, on the Cap-Vert peninsula.'] },
  { n: 'Addis Ababa', c: 'Ethiopia', r: 'Africa', lat: 8.98, lon: 38.76, k: [
    'A high-altitude capital in the Horn of Africa.',
    'The fossil Lucy was found in this country; coffee began here too.',
    'Capital of Ethiopia and seat of the African Union.'] },
  { n: 'Nairobi', c: 'Kenya', r: 'Africa', lat: -1.29, lon: 36.82, k: [
    'A safari capital in East Africa with skyscrapers and savanna.',
    'Giraffes graze in a national park right against its skyline.',
    'Capital of Kenya, home to Nairobi National Park.'] },
  { n: 'Zanzibar City', c: 'Tanzania', r: 'Africa', lat: -6.17, lon: 39.19, k: [
    'A spice-island city in the Indian Ocean, off East Africa.',
    'Its Stone Town of carved doors was a hub of the spice and ivory trades.',
    'Freddie Mercury was born in this Tanzanian island city.'] },
  { n: 'Cape Town', c: 'South Africa', r: 'Africa', lat: -33.92, lon: 18.42, k: [
    'A port city in the far south of Africa, under a flat-topped mountain.',
    'Penguins waddle on a beach nearby; Robben Island lies offshore.',
    'South Africa\u2019s Mother City, beneath Table Mountain.'] },
  { n: 'Johannesburg', c: 'South Africa', r: 'Africa', lat: -26.20, lon: 28.05, k: [
    'A high inland city in southern Africa built on gold.',
    'Soweto, Mandela\u2019s home township, is part of this city.',
    'South Africa\u2019s largest city, nicknamed Joburg or Egoli.'] },
  { n: 'Antananarivo', c: 'Madagascar', r: 'Africa', lat: -18.91, lon: 47.52, k: [
    'A hill capital on a huge island off Africa\u2019s southeast coast.',
    'Lemurs live only on this island; the city climbs twelve sacred hills.',
    'Capital of Madagascar, home to the Rova palace complex.'] },

  /* ---------------- North America ---------------- */
  { n: 'New York City', c: 'United States', r: 'North America', lat: 40.71, lon: -74.01, k: [
    'A harbour metropolis on North America\u2019s east coast.',
    'A copper lady with a torch guards its harbour entrance.',
    'Home to Times Square, Central Park and the Statue of Liberty.'] },
  { n: 'Boston', c: 'United States', r: 'North America', lat: 42.36, lon: -71.06, k: [
    'A historic harbour city in the northeast of North America.',
    'A tea party in its harbour helped spark a revolution in 1773.',
    'Home to Harvard\u2019s neighbour Cambridge and the Freedom Trail, in Massachusetts.'] },
  { n: 'Washington, D.C.', c: 'United States', r: 'North America', lat: 38.90, lon: -77.04, k: [
    'A planned capital on North America\u2019s east coast.',
    'A white house, a capitol dome and a tall marble obelisk define it.',
    'Capital of the United States, on the Potomac River.'] },
  { n: 'Miami', c: 'United States', r: 'North America', lat: 25.76, lon: -80.19, k: [
    'A subtropical beach city at a peninsula\u2019s tip in North America.',
    'Art-deco hotels line its Ocean Drive; Spanish is heard everywhere.',
    'The Magic City of Florida, gateway to the Caribbean.'] },
  { n: 'New Orleans', c: 'United States', r: 'North America', lat: 29.95, lon: -90.07, k: [
    'A river port near the Gulf in the south of North America.',
    'Jazz was born here; Mardi Gras fills its French Quarter.',
    'The Big Easy, on the Mississippi River in Louisiana.'] },
  { n: 'Chicago', c: 'United States', r: 'North America', lat: 41.88, lon: -87.63, k: [
    'A windy city on a great lake in North America\u2019s midwest.',
    'The first skyscrapers rose here; deep-dish pizza is its claim to fame.',
    'The Windy City, on Lake Michigan in Illinois.'] },
  { n: 'Denver', c: 'United States', r: 'North America', lat: 39.74, lon: -104.99, k: [
    'A city exactly one mile above sea level in North America.',
    'The Rocky Mountains fill its western horizon.',
    'The Mile High City, capital of Colorado.'] },
  { n: 'Las Vegas', c: 'United States', r: 'North America', lat: 36.17, lon: -115.14, k: [
    'A neon oasis in a North American desert.',
    'Casinos recreate Paris, Venice and ancient Egypt on one boulevard.',
    'Sin City, home to the Strip in Nevada.'] },
  { n: 'Los Angeles', c: 'United States', r: 'North America', lat: 34.05, lon: -118.24, k: [
    'A sprawling Pacific city in western North America.',
    'A famous sign spells out HOLLYWOOD in its hills.',
    'The City of Angels, in Southern California.'] },
  { n: 'San Francisco', c: 'United States', r: 'North America', lat: 37.77, lon: -122.42, k: [
    'A foggy, hilly bay city in western North America.',
    'An orange-red suspension bridge spans its golden gate.',
    'Home to Alcatraz and the Golden Gate Bridge, in California.'] },
  { n: 'Seattle', c: 'United States', r: 'North America', lat: 47.61, lon: -122.33, k: [
    'A rainy port in North America\u2019s Pacific Northwest.',
    'A space needle from the 1962 World\u2019s Fair pierces its skyline.',
    'The Emerald City, home to Pike Place Market in Washington state.'] },
  { n: 'Anchorage', c: 'United States', r: 'North America', lat: 61.22, lon: -149.90, k: [
    'A far-northern city in North America, where summer days barely end.',
    'Moose wander its streets beneath the Chugach Mountains.',
    'The largest city of Alaska.'] },
  { n: 'Honolulu', c: 'United States', r: 'North America', lat: 21.31, lon: -157.86, k: [
    'A Pacific island capital, far from any mainland.',
    'Surfers ride Waikiki beneath the Diamond Head crater.',
    'Capital of Hawaii, on the island of Oahu.'] },
  { n: 'Toronto', c: 'Canada', r: 'North America', lat: 43.65, lon: -79.38, k: [
    'A great-lakes metropolis in eastern North America.',
    'A 553-metre needle tower was the world\u2019s tallest free-standing structure for decades.',
    'Canada\u2019s largest city, home to the CN Tower on Lake Ontario.'] },
  { n: 'Vancouver', c: 'Canada', r: 'North America', lat: 49.28, lon: -123.12, k: [
    'A Pacific port where mountains meet the sea in North America.',
    'A huge seaside park of rainforest sits minutes from its downtown.',
    'Home to Stanley Park, in British Columbia.'] },
  { n: 'Montreal', c: 'Canada', r: 'North America', lat: 45.50, lon: -73.57, k: [
    'A French-speaking island city in eastern North America.',
    'It hosted the 1976 Olympics and gave the world poutine and Cirque du Soleil.',
    'Quebec\u2019s largest city, on the Saint Lawrence River.'] },
  { n: 'Mexico City', c: 'Mexico', r: 'North America', lat: 19.43, lon: -99.13, k: [
    'A high-altitude megacity in North America, built on a lake bed.',
    'Beneath it lie the ruins of the Aztec capital, Tenochtitlan.',
    'Capital of Mexico, one of the largest Spanish-speaking cities on Earth.'] },
  { n: 'Canc\u00fan', c: 'Mexico', r: 'North America', lat: 21.16, lon: -86.85, k: [
    'A resort city on a Caribbean peninsula in North America.',
    'Mayan ruins like Chich\u00e9n Itz\u00e1 are a day trip from its hotel zone.',
    'The famous beach city of Mexico\u2019s Yucat\u00e1n Peninsula.'] },
  { n: 'Havana', c: 'Cuba', r: 'North America', lat: 23.11, lon: -82.37, k: [
    'A Caribbean island capital of crumbling grandeur.',
    '1950s American cars cruise its Malec\u00f3n sea wall.',
    'Capital of Cuba, home to the El Capitolio.'] },
  { n: 'Panama City', c: 'Panama', r: 'North America', lat: 8.98, lon: -79.52, k: [
    'A Pacific skyline at the narrow waist of the Americas.',
    'Ships cross between two oceans through a canal just outside it.',
    'Capital of Panama, at the Pacific entrance of the Panama Canal.'] },

  /* ---------------- South America ---------------- */
  { n: 'Rio de Janeiro', c: 'Brazil', r: 'South America', lat: -22.91, lon: -43.17, k: [
    'A beach-and-mountain city on South America\u2019s Atlantic coast.',
    'A giant open-armed statue watches over it from Corcovado mountain.',
    'Home to Copacabana and Christ the Redeemer, in Brazil.'] },
  { n: 'S\u00e3o Paulo', c: 'Brazil', r: 'South America', lat: -23.55, lon: -46.63, k: [
    'A colossal inland metropolis in South America.',
    'The largest city in the Southern Hemisphere by many measures.',
    'Brazil\u2019s financial engine, on the Tiet\u00ea River.'] },
  { n: 'Buenos Aires', c: 'Argentina', r: 'South America', lat: -34.60, lon: -58.38, k: [
    'An elegant capital on a wide estuary in South America.',
    'The tango was born in its port district of La Boca.',
    'Capital of Argentina, home to the pink Casa Rosada.'] },
  { n: 'Santiago', c: 'Chile', r: 'South America', lat: -33.45, lon: -70.67, k: [
    'A capital in a long, thin country, ringed by the Andes.',
    'On clear days the snow-capped cordillera fills the whole eastern sky.',
    'Capital of Chile, in the Maipo Valley.'] },
  { n: 'Lima', c: 'Peru', r: 'South America', lat: -12.05, lon: -77.04, k: [
    'A desert-coast capital in South America that almost never sees rain.',
    'Its chefs made ceviche world-famous; pre-Inca pyramids hide among its districts.',
    'Capital of Peru, founded by Pizarro in 1535.'] },
  { n: 'Cusco', c: 'Peru', r: 'South America', lat: -13.53, lon: -71.97, k: [
    'A high Andean city in South America, 3,400 metres up.',
    'It was the capital of the Inca Empire and the gateway to Machu Picchu.',
    'Its cathedral stands on Inca stone walls in Peru\u2019s Sacred Valley region.'] },
  { n: 'Bogot\u00e1', c: 'Colombia', r: 'South America', lat: 4.71, lon: -74.07, k: [
    'A high-altitude capital in the northern Andes.',
    'A museum here glitters with pre-Columbian gold, including a famous raft.',
    'Capital of Colombia, home to the Gold Museum and Monserrate.'] },
  { n: 'Quito', c: 'Ecuador', r: 'South America', lat: -0.18, lon: -78.47, k: [
    'A capital almost exactly on the equator, high in the Andes.',
    'A monument nearby lets you stand with one foot in each hemisphere.',
    'Capital of Ecuador, the closest capital to the equator line.'] },
  { n: 'La Paz', c: 'Bolivia', r: 'South America', lat: -16.49, lon: -68.12, k: [
    'The world\u2019s highest seat of government, in the Andes.',
    'Cable cars, not subways, carry commuters across its canyon neighbourhoods.',
    'Bolivia\u2019s administrative capital at about 3,640 metres.'] },
  { n: 'Montevideo', c: 'Uruguay', r: 'South America', lat: -34.90, lon: -56.16, k: [
    'A laid-back capital on the R\u00edo de la Plata in South America.',
    'It hosted and won the very first football World Cup in 1930.',
    'Capital of Uruguay, across the river from Buenos Aires.'] },
  { n: 'Ushuaia', c: 'Argentina', r: 'South America', lat: -54.80, lon: -68.30, k: [
    'One of the southernmost cities on Earth.',
    'It calls itself the End of the World; Antarctic ships leave from here.',
    'Capital of Tierra del Fuego, in Argentine Patagonia.'] },
  { n: 'Cartagena', c: 'Colombia', r: 'South America', lat: 10.39, lon: -75.51, k: [
    'A walled Caribbean port in northern South America.',
    'Pirates besieged it for its gold; its old town is a blaze of bougainvillea.',
    'Colombia\u2019s jewel on the Caribbean Sea.'] },
  { n: 'Asunci\u00f3n', c: 'Paraguay', r: 'South America', lat: -25.26, lon: -57.58, k: [
    'A river capital in the heart of South America, in a landlocked country.',
    'One of the oldest cities on the continent, founded in 1537.',
    'Capital of Paraguay, on the Paraguay River.'] },

  /* ---------------- Oceania ---------------- */
  { n: 'Sydney', c: 'Australia', r: 'Oceania', lat: -33.87, lon: 151.21, k: [
    'A harbour city on the southeast coast of a southern continent.',
    'Its opera house looks like white sails billowing over the water.',
    'Australia\u2019s largest city, home to the Harbour Bridge and Bondi Beach.'] },
  { n: 'Melbourne', c: 'Australia', r: 'Oceania', lat: -37.81, lon: 144.96, k: [
    'A cultural capital in the southeast of a southern continent.',
    'Laneways of street art, flat whites and the Boxing Day Test at the MCG.',
    'Capital of Victoria, often ranked among the world\u2019s most liveable cities.'] },
  { n: 'Brisbane', c: 'Australia', r: 'Oceania', lat: -27.47, lon: 153.03, k: [
    'A subtropical river city in the northeast of a southern continent.',
    'It will host the 2032 Olympic Games.',
    'Capital of Queensland, the Sunshine State.'] },
  { n: 'Perth', c: 'Australia', r: 'Oceania', lat: -31.95, lon: 115.86, k: [
    'One of the most isolated big cities on Earth, on a western coast.',
    'Quokkas smile for selfies on an island just offshore.',
    'Capital of Western Australia, on the Swan River.'] },
  { n: 'Adelaide', c: 'Australia', r: 'Oceania', lat: -34.93, lon: 138.60, k: [
    'A planned city of churches and festivals in the south of a continent.',
    'Famous wine valleys — Barossa and McLaren Vale — surround it.',
    'Capital of South Australia.'] },
  { n: 'Hobart', c: 'Australia', r: 'Oceania', lat: -42.88, lon: 147.33, k: [
    'A harbour city on a cool island south of a continent.',
    'A provocative museum called MONA draws art lovers to its shores.',
    'Capital of Tasmania, beneath Mount Wellington.'] },
  { n: 'Auckland', c: 'New Zealand', r: 'Oceania', lat: -36.85, lon: 174.76, k: [
    'A city of sails between two harbours on a Pacific island.',
    'Dozens of extinct volcanoes dot its suburbs; a Sky Tower rises above.',
    'New Zealand\u2019s largest city, the City of Sails.'] },
  { n: 'Wellington', c: 'New Zealand', r: 'Oceania', lat: -41.29, lon: 174.78, k: [
    'A windy capital at the tip of a North Island.',
    'A beehive-shaped parliament building stands here; Middle-earth films were made nearby.',
    'Capital of New Zealand, on Cook Strait.'] },
  { n: 'Christchurch', c: 'New Zealand', r: 'Oceania', lat: -43.53, lon: 172.64, k: [
    'A garden city on the plains of a South Island.',
    'Rebuilt with creativity after the earthquakes of 2010 and 2011.',
    'The largest city on New Zealand\u2019s South Island.'] },
  { n: 'Suva', c: 'Fiji', r: 'Oceania', lat: -18.14, lon: 178.44, k: [
    'A rainy harbour capital on a South Pacific island.',
    'Rugby is a religion here; the country spans over 300 islands.',
    'Capital of Fiji, on the island of Viti Levu.'] },
  { n: 'Port Moresby', c: 'Papua New Guinea', r: 'Oceania', lat: -9.48, lon: 147.15, k: [
    'A dry coastal capital on the world\u2019s second-largest island.',
    'Over 800 languages are spoken in this country — the most on Earth.',
    'Capital of Papua New Guinea, on the Gulf of Papua.'] },
];

/* ---------- pure helpers (shared with a future server) ---------- */

/* Deterministic 32-bit string hash (FNV-1a). */
function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/* The place everyone gets on a given YYYY-MM-DD date. */
function placeIndexForDate(dateStr) {
  return hashString('WhereToday?' + dateStr) % PLACES.length;
}

function placeForDate(dateStr) {
  return PLACES[placeIndexForDate(dateStr)];
}

/* Great-circle distance in kilometres (haversine). */
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PLACES, hashString, placeIndexForDate, placeForDate, haversineKm };
}

/* Devvit app copy: ES-module exports so Vite can bundle this file.
 * (The CommonJS guard above still serves the standalone prototype tooling.) */
export { PLACES, hashString, placeIndexForDate, placeForDate, haversineKm };
