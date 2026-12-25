// Which English Wikipedia article goes with each place: used for "read more", and by tools/fetch-media.mjs,
// which downloads the photo (free licence only) and the exact position into the app. Wrong photo? Change the article here and run it again.
const RAW = `
giza-zoo|Giza Zoo
aquarium-grotto-garden|Aquarium Grotto Garden
antoniadis-gardens|Antoniadis Palace
shallalat-gardens|Shallalat Gardens
alexandria-zoo|Alexandria Zoo
saladin-citadel|Cairo Citadel
sultan-hassan-and-al-rifai-mosques|Mosque-Madrasa of Sultan Hassan
baron-empain-palace|Baron Empain Palace
al-muizz-street|Muizz Street
bayt-al-suhaymi|Bayt al-Suhaymi
bab-zuweila|Bab Zuweila
mosque-of-muhammad-abu-al-dahab|Mosque of Abu al-Dhahab
al-ghuri-complex|Sultan al-Ghuri Complex
wikala-of-al-ghuri|Wikala of al-Ghuri
mosque-of-ibn-tulun|Mosque of Ibn Tulun
nilometer|Nilometer
fustat|Fustat
prince-taz-palace|Amir Taz Palace
the-hanging-church|Hanging Church
abu-serga-church|Saints Sergius and Bacchus Church
ben-ezra-synagogue|Ben Ezra Synagogue
mosque-of-amr-ibn-al-as|Mosque of Amr ibn al-As
the-egyptian-museum|Egyptian Museum
museum-of-islamic-art|Museum of Islamic Art, Cairo
coptic-museum|Coptic Museum
manial-palace|Manial Palace
gayer-anderson-museum|Gayer-Anderson Museum
national-museum-of-egyptian-civilization|National Museum of Egyptian Civilization
khan-el-khalili|Khan el-Khalili
al-azhar-mosque|Al-Azhar Mosque
al-hussein-mosque|Al-Hussein Mosque
al-hakim-mosque|Al-Hakim Mosque
abdeen-palace|Abdeen Palace
cairo-tower|Cairo Tower
al-azhar-park|Al-Azhar Park
cairo-opera-house|Cairo Opera House
wadi-degla-protectorate|Wadi Degla Protected Area
giza-pyramids-and-sphinx|Giza pyramid complex
saqqara|Saqqara
dahshur|Dahshur
mit-rahina-memphis|Memphis, Egypt
bahariya-oasis-monuments|Bahariya Oasis
grand-egyptian-museum|Grand Egyptian Museum
orman-botanical-garden|Orman Garden
black-desert|Black Desert (Egypt)
tell-atrib-athribis-of-the-delta|Athribis (Lower Egypt)
qaitbay-citadel|Citadel of Qaitbay
abu-mena|Abu Mena
pompeys-pillar|Pompey's Pillar (column)
kom-al-dikka|Kom El Deka
catacombs-of-kom-al-shuqafa|Catacombs of Kom El Shoqafa
alexandria-national-museum|Alexandria National Museum
royal-jewelry-museum|Royal Jewelry Museum
graeco-roman-museum|Graeco-Roman Museum
bibliotheca-alexandrina|Bibliotheca Alexandrina
montaza-palace-and-gardens|Montaza Palace
abu-al-abbas-al-mursi-mosque|Abu al-Abbas al-Mursi Mosque
stanley-bridge|Stanley Bridge
rosetta-city-monuments|Rosetta
monastery-of-st-pishoy|Monastery of Saint Pishoy
monastery-of-the-syrians|Syrian Monastery, Egypt
monastery-of-al-baramus|Paromeos Monastery
monastery-of-st-macarius|Monastery of Saint Macarius the Great
temple-of-aghurmi-oracle-siwa|Siwa Oasis
great-sand-sea|Great Sand Sea
new-alamein|New Alamein
el-alamein-military-museum|El Alamein
tell-el-ruba-mendes|Mendes
ras-el-bar-and-al-lisan|Ras El Bar
tell-el-farain-buto|Buto
burullus-protectorate|Lake Burullus
al-sayyid-al-badawi-mosque|Ahmad al-Badawi Mosque
behbeit-el-hagar|Behbeit el-Hagar
sa-el-hagar-sais|Sais, Egypt
tell-basta|Bubastis
san-el-hagar-tanis|Tanis
tell-el-daba-avaris|Avaris
suez-canal-authority-building|Suez Canal Authority
lake-timsah|Lake Timsah
ain-sokhna|Ain Sokhna
tell-el-farama-pelusium|Pelusium
st-catherines-monastery|Saint Catherine's Monastery
mount-sinai|Mount Sinai
ras-mohammed-national-park|Ras Muhammad National Park
nabq-protectorate|Nabq Protected Area
blue-hole-dahab|Blue Hole (Red Sea)
tiran-island|Tiran Island
naama-bay|Naama Bay
serabit-el-khadim|Serabit el-Khadim
saladin-citadel-taba|Pharaoh's Island
qasr-qarun|Dionysias
hawara-pyramid|Hawara
lahun-pyramid|El Lahun
karanis|Karanis
medinet-madi|Medinet Madi
wadi-al-hitan-whale-valley|Wadi al Hitan
wadi-el-rayan-and-waterfalls|Wadi El Rayan
lake-qarun|Lake Moeris
tunis-village|Tunis, Egypt
meidum-pyramid|Meidum
ihnasya-el-medina|Heracleopolis Magna
zawyet-sultan|Zawyet el-Maiyin
al-bahnasa|Oxyrhynchus
tuna-al-gabal|Tuna el-Gebel
tell-al-amarna|Amarna
beni-hasan-tombs|Beni Hasan
mallawi-museum|Mallawi Museum
el-ashmunein-hermopolis|Hermopolis
speos-artemidos|Speos Artemidos
tombs-of-meir|Meir, Egypt
deir-al-muharraq|Muharraq Monastery
asyut-barrage|Assiut Barrage
temple-of-seti-i-abydos|Abydos, Egypt
meritamun-akhmim|Akhmim
shunet-al-zebib-and-kom-al-sultan|Shunet El Zebib
al-sheikh-hamad-athribis|Athribis (Upper Egypt)
the-white-monastery|White Monastery
the-red-monastery|Red Monastery
dendera-temple|Dendera Temple complex
karnak-temples|Karnak
temple-of-mut|Precinct of Mut
luxor-temple|Luxor Temple
avenue-of-sphinxes|Avenue of Sphinxes
valley-of-the-kings|Valley of the Kings
temple-of-hatshepsut|Mortuary Temple of Hatshepsut
deir-al-medina|Deir el-Medina
medinet-habu|Medinet Habu
valley-of-the-queens|Valley of the Queens
ramesseum|Ramesseum
tombs-of-the-nobles|Tombs of the Nobles (Luxor)
temple-of-seti-i-qurna|Mortuary Temple of Seti I
temple-of-isis-deir-el-shelwit|Deir el-Shelwit
temple-of-merenptah|Mortuary Temple of Merneptah
colossi-of-memnon|Colossi of Memnon
mummification-museum|Mummification Museum
luxor-museum|Luxor Museum
temple-of-esna|Esna
temple-of-tod|El-Tod
abu-simbel-temples|Abu Simbel
philae-temple|Philae
edfu-temple|Temple of Edfu
kom-ombo-temple|Temple of Kom Ombo
monastery-of-st-simeon|Monastery of St. Simeon
qubbet-al-hawa|Qubbet el-Hawa
elephantine-island|Elephantine
unfinished-obelisk|Unfinished obelisk
kalabsha-temple|Temple of Kalabsha
al-kab|El Kab
temples-of-amada|Temple of Amada
temples-of-wadi-al-sebua|Wadi es-Sebua
sehel-island|Sehel Island
gebel-al-silsila|Gebel el-Silsila
nubian-museum|Nubian Museum
aswan-high-dam|Aswan Dam
aga-khan-mausoleum|Mausoleum of Aga Khan
monastery-of-st-paul|Monastery of Saint Paul the Anchorite
monastery-of-st-anthony|Monastery of Saint Anthony
el-gouna|El Gouna
giftun-islands|Giftun Islands
sahl-hasheesh|Sahl Hasheesh
safaga|Safaga
gebel-elba-protectorate|Gebel Elba
mons-claudianus|Mons Claudianus
wadi-el-gemal-national-park|Wadi El Gamal National Park
temple-of-hibis|Temple of Hibis
al-bagawat-necropolis|El Bagawat
temple-of-dush|Dush, Egypt
temple-of-deir-al-hagar|Deir el-Hagar
qila-al-dabba-and-ayn-asil|Balat, Egypt
white-desert-national-park|White Desert National Park
djara-cave|Djara
gilf-kebir-and-cave-of-swimmers|Cave of Swimmers
`;
export const WIKI = Object.fromEntries(RAW.trim().split('\n').map((l) => l.split('|')));
let index = null; // { photos: { id: { by, license, page } }, coords: { id: [lat, lon] } }
export const media = () => (index ||= fetch('photos/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((v) => ({ photos: v.photos || {}, coords: v.coords || {} })));
