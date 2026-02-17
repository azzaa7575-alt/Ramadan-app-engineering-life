
import { Prayer, Achievement, Zikr } from './types';

export const PRAYERS: Prayer[] = [
  { id: 'fajr', name: 'الفجر', icon: '🌅', description: 'ركعتين فرض', points: 10, category: 'فرض' },
  { id: 'fajr_s', name: 'سنة الفجر', icon: '☀️', description: 'ركعتين', points: 5, category: 'سنة' },
  { id: 'duha', name: 'الضحى', icon: '🌤️', description: 'ركعتين لثمان', points: 5, category: 'نافلة' },
  { id: 'dhuhr', name: 'الظهر', icon: '☀️', description: '4 ركعات فرض', points: 10, category: 'فرض' },
  { id: 'dhuhr_s', name: 'سنة الظهر', icon: '🌞', description: '4 قبل + 2 بعد', points: 5, category: 'سنة' },
  { id: 'asr', name: 'العصر', icon: '🌅', description: '4 ركعات فرض', points: 10, category: 'فرض' },
  { id: 'maghrib', name: 'المغرب', icon: '🌇', description: '3 ركعات فرض', points: 10, category: 'فرض' },
  { id: 'maghrib_s', name: 'سنة المغرب', icon: '🌆', description: 'ركعتين', points: 5, category: 'سنة' },
  { id: 'isha', name: 'العشاء', icon: '🌙', description: '4 ركعات فرض', points: 10, category: 'فرض' },
  { id: 'isha_s', name: 'سنة العشاء', icon: '✨', description: 'ركعتين', points: 5, category: 'سنة' },
  { id: 'taraweeh', name: 'التراويح', icon: '🕌', description: '8 أو 20 ركعة', points: 15, category: 'قيام' },
  { id: 'tahajjud', name: 'التهجد', icon: '🌃', description: 'قيام الليل', points: 20, category: 'قيام' },
  { id: 'shafaa', name: 'الشفع', icon: '🌠', description: 'ركعتين', points: 5, category: 'سنة' },
  { id: 'witr', name: 'الوتر', icon: '⭐', description: 'ركعة أو ثلاث', points: 10, category: 'سنة' }
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'fp', name: 'أول صلاة', icon: '🕌' },
  { id: 'ap', name: 'كل الفروض', icon: '⭐' },
  { id: 'fj', name: 'أول جزء', icon: '📖' },
  { id: 'tj', name: '10 أجزاء', icon: '📚' },
  { id: 'fk', name: 'ختمة كاملة', icon: '🏆' },
  { id: 'ws', name: '7 أيام', icon: '🔥' },
  { id: 'tm', name: 'مداوم', icon: '🌙' },
  { id: 'am', name: 'ذاكر', icon: '📿' },
  { id: 'fg', name: 'منجز', icon: '🐸' }
];

export const TIPS = [
  { t: "مَن صامَ رمضانَ إيمانًا واحتسابًا غُفِرَ لهُ ما تقدَّمَ من ذنبِهِ", s: "متفق عليه" },
  { t: "إنَّ في الجنَّةِ بابًا يُقالُ له الرَّيَّانُ", s: "متفق عليه" },
  { t: "تسحَّروا فإنَّ في السُّحورِ بَرَكَة", s: "متفق عليه" },
  { t: "مَن فطَّرَ صائمًا كان له مثلُ أجرِه", s: "الترمذي" },
  { t: "الصيامُ والقرآنُ يشفعانِ للعبدِ", s: "أحمد" },
  { t: "إذا جاءَ رمضانُ فُتِّحَت أبوابُ الجنة", s: "متفق عليه" }
];

export const AZKAR_MORNING: Zikr[] = [
  { id: 'm1', text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ", count: 1, points: 5 },
  { id: 'm2', text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", count: 100, points: 10 },
  { id: 'm3', text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", count: 10, points: 5 },
  { id: 'm4', text: "آية الكرسي", count: 1, points: 5 },
  { id: 'm5', text: "المعوذات (الإخلاص، الفلق، الناس)", count: 3, points: 5 }
];

export const AZKAR_EVENING: Zikr[] = [
  { id: 'e1', text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ", count: 1, points: 5 },
  { id: 'e2', text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", count: 3, points: 5 },
  { id: 'e3', text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", count: 10, points: 5 },
  { id: 'e4', text: "آية الكرسي", count: 1, points: 5 },
  { id: 'e5', text: "المعوذات (الإخلاص، الفلق، الناس)", count: 3, points: 5 }
];
