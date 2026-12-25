// How a wheelchair user gets on, only where a source says so. easy | part (with help or on the main path) | hard. Everything else is "not recorded".
const O = 'https://thisis-egypt.com/guides/accessible-travel-egypt', S = 'https://www.pyramidsland.com/blog/egypt-for-seniors', N = 'https://www.nilecruiseholiday.com/blog/wheelchair-accessible-nile-cruise/', P = 'https://properlygood.substack.com/p/accessible-egypt-travelling-with', T = 'https://thisis-egypt.com/collections/egypt-accessible-tours';
export const ACCESS = {
  'grand-egyptian-museum': ['easy', 'أسانسيرات ومنحدرات وحمامات مجهزة وكراسي متحركة وعربيات جولف، والدخول مجاني لذوي الإعاقة.', 'Lifts, ramps, accessible toilets, wheelchairs and golf carts. Free entry for visitors with disabilities.', 'https://gem.eg/visit/accessibility/'],
  'national-museum-of-egyptian-civilization': ['easy', 'من غير سلالم، فيه أسانسير ومنحدرات.', 'Step-free, with lifts and ramps.', S],
  'nubian-museum': ['easy', 'منحدرات وقاعات واسعة، وكرسي متحرك مجاني عند المدخل.', 'Ramps, wide galleries and a free wheelchair at the entrance.', S],
  'colossi-of-memnon': ['easy', 'الأرض شبه مستوية.', 'The ground is almost flat.', T],
  'karnak-temples': ['part', 'المسار الرئيسي ممهد وفيه منحدرات، وبعض الأجزاء أرضها خشنة.', 'The main path is paved with ramps; some parts are rough.', P],
  'luxor-temple': ['part', 'الطريق الرئيسي ممهد، وفيه أجزاء محتاجة مساعدة.', 'The main avenue is paved; some parts need help.', T],
  'temple-of-hatshepsut': ['part', 'فيه منحدرات بين المدرجات، ومحتاج مساعدة.', 'Ramps link the terraces; help is needed.', P],
  'kom-ombo-temple': ['part', 'معظمه ممكن بمساعدة.', 'Mostly manageable with help.', N],
  'giza-pyramids-and-sphinx': ['part', 'الهضبة من بره ممكنة بمساعدة، والأرض رمل وحجر. جوه الهرم لأ.', 'The plateau is manageable with help over sand and stone. The inside of the pyramids is not.', O],
  'the-egyptian-museum': ['part', 'مبنى قديم، الأسانسير محدود وفيه قاعات بسلالم. اسأل عند الدخول.', 'An old building with a limited lift and some steps. Ask at the entrance.', O],
  'abu-simbel-temples': ['part', 'المصادر مختلفة: فيه اللي بيقول منحدر، وفيه اللي بيقول سلالم. اسأل قبل السفر.', 'Sources disagree: some report a ramp, others steps. Ask before you travel.', O],
  'philae-temple': ['hard', 'الوصول بمركب صغير من غير منحدر.', 'Reached by a small boat with no ramp.', N],
  'valley-of-the-kings': ['hard', 'معظم المقابر سلالم من جوه. مركز الزوار فيه منحدرات.', 'Most tombs have stairs. The visitor centre has ramps.', T]
};
