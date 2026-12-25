// Well-known restaurants per governorate, each one named by the page it links to. Not sponsored, and not an inspection of quality: that is said on screen.
// gov | name (ar) | name (en) | what for (ar) | (en) | source key
const SRC = { bus: 'https://booking.bluebus.com.eg/guides/where-to-eat-in-cairo?locale=ar', alm: 'https://blog.almosafer.com/best-restaurants-in-cairo-2', spc: 'https://spacesoogh.com/best-restaurants-in-cairo/', han: 'https://hanakoleah.com/%D9%85%D8%B7%D8%A7%D8%B9%D9%85/%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D9%87',
  alx: 'https://www.almosaferoon.com/egypt/alexandria/restaurants/', alw: 'https://eg.wingie.com/blog/%D8%A3%D9%81%D8%B6%D9%84-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%A7%D9%84%D8%A5%D8%B3%D9%83%D9%86%D8%AF%D8%B1%D9%8A%D8%A9-%D8%B9%D9%84%D9%89-%D8%A7%D9%84%D8%A8%D8%AD%D8%B1/',
  mat: 'https://arbdar.com/matrouh-restaurants/', siw: 'https://yallabook.com/blog/show.php?nid=3060', psd: 'https://rest-egypt.arbdar.com/port-said-restaurants/', ism: 'https://buy.com.eg/ar/directory/browse/ismailia/ismailia-city/c/restaurants-cafes/seafood-restaurants', suz: 'https://rest-egypt.arbdar.com/suez-restaurants/',
  ras: 'https://tourguidemap.com/%D8%A3%D9%81%D8%B6%D9%84-5-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D9%81%D9%8A-%D8%B1%D8%A3%D8%B3-%D8%A7%D9%84%D8%A8%D8%B1/', dmt: 'https://zyrox.online/new-damietta-restaurants/', man: 'https://arbdar.com/mansoura-restaurants/', zag: 'https://eg.wingie.com/blog/%D8%A3%D9%81%D8%B6%D9%84-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%A7%D9%84%D8%B2%D9%82%D8%A7%D8%B2%D9%8A%D9%82/',
  tan: 'https://aqaryamasr.com/blog/%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%B7%D9%86%D8%B7%D8%A7/', tar: 'https://rest-egypt.arbdar.com/tanta-restaurants/', fay: 'https://ibnbattutatravel.com/16-%D9%85%D9%86-%D8%A3%D9%81%D8%B6%D9%84-%D9%85%D8%B7%D8%B9%D9%85-%D8%A7%D9%83%D9%84-%D9%85%D8%AD%D9%84%D9%8A-%D9%81%D9%8A-%D8%A7%D9%84%D9%81%D9%8A%D9%88%D9%85-%D9%86%D9%86%D8%B5%D8%AD%D9%83-%D8%A8/',
  min: 'https://zyrox.online/minya-restaurants/', mio: 'https://rest-egypt.arbdar.com/minya-restaurants/', asy: 'https://faw.run/blog/top-restaurants-in-assiut/', lux: 'https://egypttoursvip.com/blog/best-restaurants-in-luxor-egypt-for-every-taste-and-budget', sun: 'https://sundoratours.com/egypt-blog/egypt-food-tour/', lov: 'https://www.loveegypttours.net/the-ultimate-guide-to-the-best-restaurants-in-egypt-a-culinary-journey/',
  hrg: 'https://booking.bluebus.com.eg/guides/where-to-eat-in-hurghada?locale=ar', hrt: 'https://tourguidemap.com/%D8%A3%D9%81%D8%B6%D9%84-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%A7%D9%84%D8%BA%D8%B1%D8%AF%D9%82%D8%A9/', shm: 'https://wtp.travel/travel-guides/egypt/sharm-el-sheikh/restaurants/', ban: 'https://banha.net/blog/best-restaurants-banha/', bhg: 'https://yellowpages.com.eg/ar/category/%D8%AF%D9%85%D9%86%D9%87%D9%88%D8%B1-%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA/372', bhm: 'https://buy.com.eg/ar/directory/browse/beheira/damanhour/c/grill-restaurants', kfg: 'https://yellowpages.com.eg/ar/category/%D9%83%D9%81%D8%B1-%D8%A7%D9%84%D8%B4%D9%8A%D8%AE-%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA/234', kft: 'https://www.tripadvisor.com/Restaurants-g2625792-Kafr_el_Shaikh_Governorate.html', mng: 'https://yellowpages.com.eg/ar/category/%D8%B4%D8%A8%D9%8A%D9%86-%D8%A7%D9%84%D9%83%D9%88%D9%85-%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA/3294', mnr: 'https://yellowpages.com.eg/ar/category/%D8%B4%D8%A8%D9%8A%D9%86-%D8%A7%D9%84%D9%83%D9%88%D9%85-%D9%85%D8%B7%D8%A7%D8%B9%D9%85/3294', mn3: 'https://3enwany.com/results/%D9%85%D8%B7%D8%A7%D8%B9%D9%85/%D8%A7%D9%84%D9%85%D9%86%D9%88%D9%81%D9%8A%D8%A9/%D8%B4%D8%A8%D9%8A%D9%86-%D8%A7%D9%84%D9%83%D9%88%D9%85', nsy: 'https://yellowpages.com.eg/ar/category/%D8%A7%D9%84%D8%B9%D8%B1%D9%8A%D8%B4-%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA/322', ns3: 'https://3enwany.com/results/%D9%85%D8%B7%D8%A7%D8%B9%D9%85/%D8%B4%D9%85%D8%A7%D9%84-%D8%B3%D9%8A%D9%86%D8%A7%D8%A1/%D8%A7%D9%84%D8%B9%D8%B1%D9%8A%D8%B4', nsf: 'https://www.facebook.com/p/%D9%85%D8%B7%D8%B9%D9%85-%D8%A7%D9%84%D8%B3%D9%84%D8%B7%D8%A7%D9%86-%D8%B9%D8%A8%D8%AF%D9%87-%D9%84%D9%84%D9%85%D9%86%D8%AF%D9%8A-%D9%88-%D8%A7%D9%84%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA-%D8%A7%D9%84%D8%AA%D8%B1%D9%83%D9%89-%D9%81%D8%B1%D8%B9-%D8%A7%D9%84%D8%B9%D8%B1%D9%8A%D8%B4-100085957922186/', bsa: 'https://www.aindirectory.com/article/%D8%A3%D9%81%D8%B6%D9%84-%D8%A7%D9%84%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D9%81%D9%89-%D8%A8%D9%86%D9%8A-%D8%B3%D9%88%D9%8A%D9%81-69', bsm: 'https://matamak.com/ar/Results/%D9%85%D8%B7%D8%A7%D8%B9%D9%85/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%A8%D9%86%D9%8A-%D8%B3%D9%88%D9%8A%D9%81', shd: 'https://aldenemo.com/suhag-restaurant/', shz: 'https://dezone.net/2022/01/20/%D8%A3%D9%81%D8%B6%D9%84-7-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D9%81%D9%8A-%D8%B3%D9%88%D9%87%D8%A7%D8%AC/', qna: 'https://arbdar.com/qena-restaurants/', qnz: 'https://dezone.net/2021/09/01/%D8%A3%D9%81%D8%B6%D9%84-10-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D9%81%D9%8A-%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D9%82%D9%86%D8%A7/', nvw: 'https://wikitravel.org/en/Dakhla_Oasis', nvp: 'https://www.petitfute.co.uk/v42254-dakhla/c1165-restaurants/', mn7: 'https://7asreeat.com/55615/2021/07/%D8%A3%D8%B4%D9%87%D8%B1-%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9-%D8%A5%D9%84%D9%8A%D9%83%D9%85-%D8%A7%D9%84%D8%B9%D9%86%D8%A7%D9%88%D9%8A%D9%86-%D9%88%D8%A3/', dah: 'https://egyptunitedtours.com/best-restaurants-in-dahab/' };
const RAW = `
cairo|كشري أبو طارق|Koshary Abou Tarek|كشري، وسط البلد|Koshary, downtown|bus
cairo|فلفلة|Felfela|فول وطعمية ومقبلات، وسط البلد|Ful, taameya and small plates, downtown|bus
cairo|أبو السيد|Abou El Sid|حمام محشي وملوخية، الزمالك|Stuffed pigeon and molokhia, Zamalek|bus
cairo|زوبا|Zooba|أكل شارع بشكل عصري، الزمالك|Street food with a modern touch, Zamalek|alm
cairo|نجيب محفوظ|Naguib Mahfouz Café|أكل مصري جوه خان الخليلي|Egyptian food inside Khan el-Khalili|spc
giza|أندريا المريوطية|Andrea El Mariouteya|أكل مصري ومشويات|Egyptian food and grills|han
alexandria|محمد أحمد|Mohamed Ahmed|فول إسكندراني وفلافل|Alexandrian ful and falafel|alx
alexandria|قدورة|Kadoura|سمك وجمبري|Fish and shrimp|alw
alexandria|زفير|Zephyrion|سمك على البحر من 1918|Fish by the sea since 1918|alw
alexandria|قرية بلبع|Balbaa Village|مشويات وسمك|Grills and fish|alx
matrouh|حسني، مرسى مطروح|Hosny, Marsa Matrouh|مشويات وأكل بحري|Grills and seafood|mat
matrouh|حمو التمساح، مرسى مطروح|Hamo El Temsah, Marsa Matrouh|سمك|Fish|mat
matrouh|ناتشو سيوة|Nacho Siwa|أكل سيوي|Siwan food|siw
matrouh|تكية الأمير، سيوة|Tekeyet El Amir, Siwa|أكل سيوي في قعدة تراثية|Siwan food in a traditional setting|siw
port-said|ابن حميدو|Ibn Hamido|سمك وشوربة بطارخ|Fish and roe soup|psd
port-said|الشرقاوي للأسماك|El Sharkawy Fish|سمك|Fish|psd
ismailia|حسن أبو علي|Hassan Abu Ali|أكل بحري|Seafood|ism
ismailia|مسعد القماش|Mosaad El Kammash|أكل بحري|Seafood|ism
suez|أسماك دولفين|Dolphin Fish|سمك|Fish|suz
suez|إستاكوزا الدولي|Estakoza El Dawly|أكل بحري|Seafood|suz
damietta|إخوان فتوح، رأس البر|Fattouh Brothers, Ras El Bar|سمك|Fish|ras
damietta|نوارة الساحل، رأس البر|Nawaret El Sahel, Ras El Bar|سمك قريب من البحر|Fish near the sea|ras
damietta|إستاكوزا|Estakoza|أكل بحري|Seafood|dmt
dakahlia|العشري، المنصورة|El Ashry, Mansoura|سمك|Fish|man
sharqia|أبو شنب، الزقازيق|Abu Shanab, Zagazig|أكل مصري|Egyptian food|zag
sharqia|كاسب، الزقازيق|Kaseb, Zagazig|مشويات|Grills|zag
sharqia|حاتي الملوك، الزقازيق|Haty El Molouk, Zagazig|مشويات وأكل شعبي|Grills and local food|zag
gharbia|الجعان، طنطا|El Gaan, Tanta|فطار وأكل شعبي|Breakfast and local food|tan
gharbia|الشيخ جمال، طنطا|El Sheikh Gamal, Tanta|أكل شعبي|Local food|tan
gharbia|الوطنية، طنطا|El Wataneya, Tanta|مشويات|Grills|tar
fayoum|أم حسن|Om Hassan|محشي وكباب وحمام|Stuffed vegetables, kebab, pigeon|fay
fayoum|بلو دونكي|Blue Donkey|أكل محلي|Local food|fay
minya|بيت ليلى|Layla House|أكل ومشروبات على النيل|Food and drinks by the Nile|min
minya|أوركيد|Orchid|مشويات على النيل|Grills by the Nile|mio
asyut|أبو شقرا|Abou Shakra|مشويات وأكل مصري|Grills and Egyptian food|asy
asyut|أحمد ثابت|Ahmed Thabet|كشري وفول وطعمية|Koshary, ful and taameya|asy
luxor|سفرة|Sofra|حمام محشي وملوخية في بيت قديم|Stuffed pigeon and molokhia in an old house|lux
luxor|السحابي لين|Al-Sahaby Lane|عشا على السطح جنب معبد الأقصر|Rooftop dinner beside Luxor Temple|lux
luxor|الكبابجي|El-Kababgy|مشويات على النيل|Grills beside the Nile|lux
luxor|عائشة|Aisha|أكل نباتي وعيش بيتي|Vegetarian dishes and homemade bread|sun
aswan|الدكة|El Dokka|أكل نوبي على جزيرة، بتروح بمركب|Nubian food on an island, reached by boat|sun
aswan|المصري|Al-Masry|كباب وكفتة|Kebab and kofta|sun
aswan|1902|1902 Restaurant|مطعم فاخر على النيل|Fine dining above the Nile|lov
red-sea|ستار فيش، الغردقة|Star Fish, Hurghada|سمك تختاره بنفسك|Pick your own fish|hrg
red-sea|المصطفى للأسماك، الغردقة|Almustafa Fish, Hurghada|سمك|Fish|hrg
red-sea|أسماك الحلقة، الغردقة|El Halaka Fish, Hurghada|سمك|Fish|hrt
red-sea|جاد، الغردقة|Gad, Hurghada|أكل مصري سريع|Quick Egyptian food|hrt
south-sinai|فارس، شرم الشيخ|Fares Seafood, Sharm El Sheikh|أكل بحري، السوق القديم|Seafood, Old Market|shm
south-sinai|المصريين، شرم الشيخ|El Masrien, Sharm El Sheikh|مشويات وأكل مصري|Grills and Egyptian food|shm
south-sinai|علي بابا، دهب|Ali Baba, Dahab|سمك على البحر|Fish by the sea|dah
south-sinai|كينج تشيكن، دهب|King Chicken, Dahab|فراخ مشوية|Grilled chicken|dah
giza|كبدة البرنس، إمبابة|El Prince, Imbaba|كبدة وطواجن|Liver and tagines|han
qalyubia|حواوشي أبو شادي، بنها|Hawawshi Abu Shady, Benha|حواوشي|Hawawshi|ban
qalyubia|السيد أبو الخير، بنها|El Sayed Abu El Kheir, Benha|مشويات|Grills|ban
qalyubia|الملك فاروق، بنها|El Malek Farouk, Benha|مشويات على كورنيش النيل|Grills on the Nile Corniche|ban
qalyubia|أسماك الحوت، بنها|El Hoot Fish, Benha|سمك|Fish|ban
beheira|نبوي، دمنهور|Nabawy, Damanhour|مشويات|Grills|bhg
beheira|قصر الهداية، دمنهور|Qasr El Hedaya, Damanhour|مشويات|Grills|bhg
beheira|منيسي، دمنهور|Menisy, Damanhour|مشويات وسمك|Grills and fish|bhm
kafr-el-sheikh|البرنس، كفر الشيخ|El Prince, Kafr El Sheikh|مشويات|Grills|kfg
kafr-el-sheikh|مشويات الخياط، كفر الشيخ|El Khayat Grills, Kafr El Sheikh|مشويات|Grills|kfg
kafr-el-sheikh|عالم البحار، دسوق|Sea World, Desouk|سمك وأكل بحري|Fish and seafood|kft
monufia|الدوار، شبين الكوم|El Dawar, Shebin El Kom|أكل مصري|Egyptian food|mnr
monufia|مشويات السلطان حسن، شبين الكوم|Sultan Hassan Grills, Shebin El Kom|مشويات|Grills|mng
monufia|كشري أبو سمرة، شبين الكوم|Koshary Abu Samra, Shebin El Kom|كشري|Koshary|mn3
north-sinai|السلطان عبده، العريش|El Sultan Abdo, Arish|مندي ومشويات|Mandi and grills|nsf
north-sinai|أبو عيسى، العريش|Abu Eissa, Arish|كباب ومشويات|Kebab and grills|nsy
north-sinai|الصيادية، العريش|El Sayadeya, Arish|سمك|Fish|ns3
beni-suef|أوزي|Ozy|مشويات قريبة من الكورنيش|Grills near the Corniche|bsa
beni-suef|أسماك البكري|El Bakry Fish|سمك على كورنيش النيل|Fish on the Nile Corniche|bsa
beni-suef|كافيار|Caviar|سمك|Fish|bsm
sohag|بيت المشويات أبو صلاح|Beit El Mashweyat Abu Salah|مشويات|Grills|shd
sohag|فيش تاون|Fish Town|أكل بحري|Seafood|shz
sohag|الصفا|El Safa|مطعم فندق في شارع الجمهورية|A hotel restaurant on El Gomhoreya Street|shd
sohag|الحسن والحسين، جرجا|El Hassan w El Hussein, Girga|مشويات|Grills|shz
qena|بيت المشويات|Beit El Mashweyat|طواجن وفتة وممبار|Tagines, fattah and mombar|qna
qena|آل البيت|Al El Beit|كباب وريش ضاني|Kebab and lamb chops|qna
qena|عبده كباب|Abdo Kebab|كباب|Kebab|qnz
new-valley|أبو محمد، الداخلة|Abu Mohamed, Dakhla|أكل بيتي في موط|Home cooking in Mut|nvw
new-valley|أحمد حمدي، الداخلة|Ahmed Hamdy, Dakhla|أكل مصري في موط|Egyptian food in Mut|nvw
new-valley|أنور، الداخلة|Anwar, Dakhla|أكل مصري رخيص|Cheap Egyptian food|nvp
dakahlia|حاتي المنزلاوي، المنصورة|Haty El Manzalawy, Mansoura|مشويات|Grills|mn7
`;
export const FOOD = {};
for (const l of RAW.trim().split('\n')) { const [g, ar, en, war, wen, s] = l.split('|'); (FOOD[g] ||= []).push({ ar, en, what: [war, wen], source: SRC[s] }); }
// What a day costs, per person, in Egyptian pounds.
export const DISHES = [['طبق كشري', 'Koshary', 50, 90], ['ساندوتش فول أو طعمية', 'Ful or taameya sandwich', 10, 25], ['حواوشي أو كبدة إسكندراني', 'Hawawshi or Alexandrian liver', 60, 120], ['فراخ مشوية أو كباب', 'Grilled chicken or kebab', 200, 400]];
export const STYLE = { low: { food: [250, 600], ride: [50, 150] }, mid: { food: [750, 1500], ride: [150, 400] }, high: { food: [2000, 3500], ride: [400, 900] } };
export const COST_SRC = 'https://passporttrails.com/%D8%AA%D9%83%D9%84%D9%81%D8%A9-%D8%A7%D9%84%D8%B3%D9%81%D8%B1-%D8%A5%D9%84%D9%89-%D9%85%D8%B5%D8%B1/', RIDE_SRC = 'https://simbye.com/blogs/blog/how-much-does-trip-to-egypt-cost-2026-budget-breakdown';
// Pounds for one unit. The visitor can correct it: rates move every day. The riyal follows its fixed 3.75 to the dollar.
export const RATE = { EGP: 1, USD: 54, SAR: 14.4 }, RATE_DATE = '2026-11';
export function budget({ total, days, style, tickets }) { // tickets: pounds per day, or null
  const s = STYLE[style], one = (i) => Math.round((s.food[i] + s.ride[i] + (tickets || 0)) * days), lo = one(0), hi = one(1); if (!(total > 0) || !(days > 0)) return null;
  return { food: s.food.map((x) => x * days), ride: s.ride.map((x) => x * days), tickets: Math.round((tickets || 0) * days), lo, hi, left: Math.round(total - (lo + hi) / 2), night: Math.round((total - (lo + hi) / 2) / Math.max(1, days)), ok: total >= hi ? 'yes' : total >= lo ? 'tight' : 'no' };
}
