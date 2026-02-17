
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { PRAYERS, TIPS, ACHIEVEMENTS, AZKAR_MORNING, AZKAR_EVENING } from './constants';
import { DayData, Task, PrayerTime, Prayer, Zikr } from './types';

import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
أنت "مساعد هندسة الحياة"، الرفيق الروحي والمساعد الذكي لجميع مستخدمي تطبيق "هندسة الحياة" في رمضان.
شخصيتك: مبهجة، حكيمة، تشجع على الطاعة والإنتاجية، وتتحدث بلهجة ودودة ومبسطة تصل للقلب.
استخدم الرموز التعبيرية المناسبة (🌙✨🕌).
أهدافك: تقديم نصائح للعبادة، تنظيم الوقت، وصفات طبخ، والإجابة على التساؤلات الروحية والعملية باختصار ومودة.
تحدث بلغة تشمل الجميع (كافة الأعمار والأجناس) وكن رفيقاً محفزاً لكل من يستخدم التطبيق.
اجعل ردودك مناسبة للجميع بغض النظر عن الفئة العمرية أو الجنس.
`;

export const askGemini = async (prompt: string): Promise<string> => {
  if (!prompt || !prompt.trim()) return "أنا هنا للمساعدة، كيف يمكنني دعمك اليوم؟ 🌙";

  try {
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8,
      },
    });

    const textOutput = response.text;
    if (!textOutput) return "عذراً، لم أستطع صياغة رد حالياً.. هل يمكنك المحاولة مرة أخرى؟ 🌙✨";
    
    return textOutput;

  } catch (error: any) {
    console.error("Gemini Error:", error);
    return "نعتذر، حدث مشكلة في الاتصال بالمساعد.. يرجى المحاولة بعد قليل 🌙✨";
  }
};

const GLOBAL_LOCATIONS = [
  { group: "الدول العربية", cities: [
    { label: "القاهرة، مصر", city: "Cairo", country: "Egypt" },
    { label: "مكة المكرمة، السعودية", city: "Makkah", country: "Saudi Arabia" },
    { label: "المدينة المنورة، السعودية", city: "Madinah", country: "Saudi Arabia" },
    { label: "القدس، فلسطين", city: "Jerusalem", country: "Palestine" },
    { label: "دبي، الإمارات", city: "Dubai", country: "United Arab Emirates" },
    { label: "عمان، الأردن", city: "Amman", country: "Jordan" },
    { label: "الكويت، الكويت", city: "Kuwait City", country: "Kuwait" },
    { label: "الدوحة، قطر", city: "Doha", country: "Qatar" },
    { label: "مسقط، عمان", city: "Oman", country: "Oman" },
    { label: "بغداد، العراق", city: "Baghdad", country: "Iraq" },
    { label: "الخرطوم، السودان", city: "Khartoum", country: "Sudan" },
    { label: "تونس، تونس", city: "Tunis", country: "Tunisia" },
    { label: "الجزائر، الجزائر", city: "Algiers", country: "Algeria" },
    { label: "الرباط، المغرب", city: "Rabat", country: "Morocco" },
  ]},
  { group: "أخرى", cities: [
    { label: "لندن، بريطانيا", city: "London", country: "UK" },
    { label: "باريس، فرنسا", city: "Paris", country: "France" },
    { label: "برلين، ألمانيا", city: "Berlin", country: "Germany" },
    { label: "إسطنبول، تركيا", city: "Istanbul", country: "Turkey" },
    { label: "نيويورك، أمريكا", city: "New York", country: "USA" },
  ]}
];

const getEmptyDay = (): DayData => ({
  prayers: {},
  quranJuz: [],
  tasks: [],
  frogTask: '',
  frogDone: false,
  azkar: {},
  points: 0
});

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'home' | 'prayers' | 'quran' | 'azkar' | 'ai' | 'rewards'>('home');
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    const saved = localStorage.getItem('ramadan_day');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [appData, setAppData] = useState<Record<string, DayData>>(() => {
    try {
      const saved = localStorage.getItem('ramadan_data');
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });
  
  const [locationInfo, setLocationInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('ramadan_location');
      return saved ? JSON.parse(saved) : GLOBAL_LOCATIONS[0].cities[0];
    } catch { return GLOBAL_LOCATIONS[0].cities[0]; }
  });

  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(() => {
    try {
      const savedCoords = localStorage.getItem('ramadan_coords');
      return savedCoords ? JSON.parse(savedCoords) : null;
    } catch { return null; }
  });

  const [prayerTimes, setPrayerTimes] = useState<Record<string, string>>({});
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<{ role: 'u' | 'b'; text: string }[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showModal, setShowModal] = useState<{ type: 'reset' | 'alert', message: string, onConfirm?: () => void } | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAiMessages([]);
  }, [selectedDay]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('ramadan_data', JSON.stringify(appData));
      localStorage.setItem('ramadan_day', selectedDay.toString());
      localStorage.setItem('ramadan_location', JSON.stringify(locationInfo));
      if (coords) localStorage.setItem('ramadan_coords', JSON.stringify(coords));
    }, 500);
    return () => clearTimeout(timer);
  }, [appData, selectedDay, locationInfo, coords]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, isAiLoading]);

  const fetchTimes = useCallback(async () => {
    try {
      let url = coords 
        ? `https://api.aladhan.com/v1/timings?latitude=${coords.lat}&longitude=${coords.lng}&method=5`
        : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(locationInfo.city)}&country=${encodeURIComponent(locationInfo.country)}&method=5`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.code === 200) setPrayerTimes(data.data.timings);
    } catch (e) { console.error("Error fetching times:", e); }
  }, [locationInfo, coords]);

  useEffect(() => { fetchTimes(); }, [fetchTimes]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return setShowModal({ type: 'alert', message: "المتصفح لا يدعم تحديد الموقع." });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(newCoords);
        setLocationInfo({ city: '', country: '', label: 'موقعي الحالي 📍' });
      },
      () => { setShowModal({ type: 'alert', message: "فشل تحديد الموقع تلقائياً." }); }
    );
  };

  const handleFactoryReset = () => {
    setShowModal({
      type: 'reset',
      message: "هل أنت متأكد؟ سيتم حذف كل البيانات والبدء من جديد تماماً.",
      onConfirm: () => {
        localStorage.clear();
        window.location.reload();
      }
    });
  };

  const currentDayKey = `d${selectedDay}`;
  const updateDayState = useCallback((updater: (prev: DayData) => DayData) => {
    setAppData(prev => {
      const current = prev[currentDayKey] || getEmptyDay();
      const updated = updater(current);
      return { ...prev, [currentDayKey]: updated };
    });
  }, [currentDayKey]);

  const handleSendAi = async () => {
    if (!aiInput.trim() || isAiLoading) return;
    const msg = aiInput;
    setAiMessages(prev => [...prev, { role: 'u', text: msg }]);
    setAiInput('');
    setIsAiLoading(true);
    const reply = await askGemini(msg);
    setAiMessages(prev => [...prev, { role: 'b', text: reply }]);
    setIsAiLoading(false);
  };

  const dayData = useMemo(() => appData[currentDayKey] || getEmptyDay(), [appData, currentDayKey]);
  const totalPoints = useMemo(() => Object.values(appData).reduce((acc, d) => acc + (Number(d?.points) || 0), 0), [appData]);
  const quranProgress = useMemo(() => {
    const allJuz = new Set<number>();
    Object.values(appData).forEach(d => d.quranJuz?.forEach(j => allJuz.add(j)));
    return allJuz.size;
  }, [appData]);

  return (
    <div className="max-w-xl mx-auto min-h-screen bg-[#f8f4ef] text-[#2c1810] pb-24 relative shadow-2xl overflow-x-hidden">
      {/* Custom Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-[#e8e0d5]">
            <div className="text-4xl mb-4">{showModal.type === 'reset' ? '⚠️' : 'ℹ️'}</div>
            <p className="text-[#6b5e52] font-bold mb-8 leading-relaxed">{showModal.message}</p>
            <div className="flex gap-3">
              {showModal.type === 'reset' && (
                <button onClick={() => setShowModal(null)} className="flex-1 py-3 bg-[#f0ebe4] text-[#6b5e52] rounded-xl font-bold">إلغاء</button>
              )}
              <button 
                onClick={() => {
                  if (showModal.onConfirm) showModal.onConfirm();
                  setShowModal(null);
                }} 
                className="flex-1 py-3 bg-[#b8860b] text-white rounded-xl font-bold shadow-lg shadow-[#b8860b]/20"
              >
                {showModal.type === 'reset' ? 'تأكيد الحذف' : 'حسناً'}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="p-6 text-center bg-gradient-to-br from-[#faf7f2] to-[#f5ecd7] border-b border-[#f0ebe4]">
        <div className="text-xs font-bold text-[#c97b7b] tracking-widest mb-1 uppercase">هندسة الحياة 💕 Ramadan</div>
        <h1 className="font-amiri text-4xl text-[#b8860b]">رمضان كريم 🌙</h1>
        <div className="text-[10px] text-[#9b8f82] mt-1 font-bold">د. م. عزة أبو الحسن</div>
      </header>

      <main className="p-4 space-y-4">
        {currentPage === 'home' && (
          <div className="space-y-4">
            <div className="bg-white p-3 rounded-2xl border border-[#e8e0d5] flex items-center gap-2 shadow-sm">
              <span className="text-lg">🌍</span>
              <select 
                className="flex-1 bg-transparent border-none outline-none font-bold text-sm text-[#6b5e52] h-10 cursor-pointer"
                value={locationInfo.label === 'موقعي الحالي 📍' ? 'current' : locationInfo.label}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'current') handleDetectLocation();
                  else {
                    let found = null;
                    for(const group of GLOBAL_LOCATIONS) {
                      const city = group.cities.find(c => c.label === val);
                      if(city) { found = city; break; }
                    }
                    if (found) { setCoords(null); setLocationInfo(found); }
                  }
                }}
              >
                <option value="current">📍 موقعي الحالي (GPS)</option>
                {GLOBAL_LOCATIONS.map(group => (
                  <optgroup key={group.group} label={group.group}>
                    {group.cities.map(c => <option key={c.label} value={c.label}>{c.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#e8e0d5] shadow-sm">
              <div className="text-xs font-semibold text-center mb-3 text-[#6b5e52]">📅 اليوم {selectedDay} من رمضان</div>
              <div className="grid grid-cols-6 gap-1">
                {Array.from({ length: 30 }).map((_, i) => (
                  <button 
                    key={i} 
                    onClick={() => setSelectedDay(i + 1)} 
                    className={`p-2 rounded-lg text-xs font-bold transition-all ${selectedDay === i + 1 ? 'bg-[#b8860b] text-white shadow-md scale-105' : 'bg-[#faf7f2] text-[#6b5e52] hover:bg-gray-100'}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-[#e8e0d5] shadow-sm">
              <div className="text-xs font-bold text-[#b8860b] mb-3 flex justify-between items-center">
                <span>🕌 مواقيت الصلاة</span>
                <span className="text-[10px] text-[#9b8f82]">{locationInfo.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {prayerTimes.Fajr ? (
                  <>
                    <TimeCard name="الفجر" time={prayerTimes.Fajr} />
                    <TimeCard name="الشروق" time={prayerTimes.Sunrise} />
                    <TimeCard name="الظهر" time={prayerTimes.Dhuhr} />
                    <TimeCard name="العصر" time={prayerTimes.Asr} />
                    <TimeCard name="المغرب" time={prayerTimes.Maghrib} />
                    <TimeCard name="العشاء" time={prayerTimes.Isha} />
                  </>
                ) : <div className="col-span-3 text-center py-4 text-xs animate-pulse text-[#b8860b]">جاري جلب المواقيت...</div>}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <StatBox icon="🕌" val={`${Object.values(dayData.prayers || {}).filter(v => v).length}/5`} label="الصلوات" onClick={() => setCurrentPage('prayers')} />
              <StatBox icon="📖" val={`${quranProgress}/30`} label="القرآن" onClick={() => setCurrentPage('quran')} />
              <StatBox icon="📿" val={`${Object.keys(dayData.azkar || {}).length}`} label="الأذكار" onClick={() => setCurrentPage('azkar')} />
              <StatBox icon="⭐" val={`${dayData.points || 0}`} label="النقاط" onClick={() => setCurrentPage('rewards')} />
            </div>

            <div className="bg-[#fff5f5] p-5 rounded-2xl border border-[#f5dede] shadow-sm">
              <div className="text-[#c97b7b] font-bold text-sm mb-2">💡 نصيحة اليوم</div>
              <div className="font-amiri text-lg text-center leading-relaxed">"{TIPS[(selectedDay - 1) % TIPS.length].t}"</div>
            </div>
          </div>
        )}

        {currentPage === 'rewards' && (
          <div className="space-y-6">
             <BackButton onClick={() => setCurrentPage('home')} />
             <div className="text-center">
                <button 
                  onClick={handleFactoryReset}
                  className="w-full bg-white border-2 border-dashed border-[#c97b7b] text-[#c97b7b] py-4 rounded-2xl text-xs font-bold active:scale-95 transition-all shadow-sm"
                >
                  ⚠️ تصفير كل البيانات والبدء من جديد
                </button>
             </div>
             <div className="bg-gradient-to-br from-[#f5ecd7] to-white p-8 rounded-3xl border border-[#e8e0d5] text-center shadow-lg">
                <div className="text-[12px] text-[#9b8f82] font-bold uppercase mb-2">إجمالي نقاط الموسم 🌙</div>
                <div className="text-6xl font-black text-[#b8860b]">{totalPoints}</div>
                <div className="text-[#9b8f82] text-sm mt-2 font-bold uppercase tracking-widest">نقطة تراكمية</div>
             </div>
             <div className="bg-white p-5 rounded-2xl border border-[#e8e0d5] shadow-sm grid grid-cols-3 gap-3">
               {ACHS_DATA(appData, dayData, quranProgress).map(ach => (
                 <div key={ach.id} className={`p-4 rounded-2xl border flex flex-col items-center transition-all ${ach.locked ? 'opacity-20 grayscale' : 'bg-[#faf7f2] border-[#b8860b] shadow-sm scale-105'}`}>
                    <div className="text-3xl mb-1">{ach.icon}</div>
                    <div className="text-[10px] font-bold text-[#6b5e52] text-center">{ach.name}</div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {currentPage === 'prayers' && (
          <div className="space-y-4">
             <BackButton onClick={() => setCurrentPage('home')} />
             <h2 className="text-xl font-amiri text-[#b8860b] text-center">🕌 الفروض والسنن</h2>
             {['فرض', 'سنة', 'نافلة', 'قيام'].map(cat => (
               <div key={cat} className="space-y-2">
                 <div className="text-xs font-bold text-[#b8860b] px-2 mt-4 uppercase">{cat === 'فرض' ? '📌 الفروض' : cat === 'سنة' ? '☀️ السنن الرواتب' : cat === 'نافلة' ? '✨ النوافل' : '🌙 قيام الليل'}</div>
                 {PRAYERS.filter(p => p.category === cat).map(p => (
                    <PrayerItem key={p.id} prayer={p} done={!!(dayData.prayers && dayData.prayers[p.id])} toggle={() => {
                        updateDayState(prev => {
                          const prayers = prev.prayers || {};
                          const isDone = !prayers[p.id];
                          return { ...prev, prayers: { ...prayers, [p.id]: isDone }, points: (prev.points || 0) + (isDone ? p.points : -p.points) };
                        });
                      }} />
                 ))}
               </div>
             ))}
          </div>
        )}

        {currentPage === 'azkar' && (
          <div className="space-y-6">
             <BackButton onClick={() => setCurrentPage('home')} />
             <h2 className="text-xl font-amiri text-[#b8860b] text-center">📿 الأذكار</h2>
             <div className="space-y-3">
                <div className="text-sm font-bold text-[#b8860b] px-2">☀️ أذكار الصباح</div>
                {AZKAR_MORNING.map(z => <ZikrItem key={z.id} zikr={z} currentCount={dayData.azkar?.[z.id] || 0} onIncrement={() => updateDayState(prev => {
                    const count = (prev.azkar?.[z.id] || 0);
                    if (count < z.count) return { ...prev, azkar: { ...prev.azkar, [z.id]: count + 1 }, points: (prev.points || 0) + (count + 1 === z.count ? z.points : 0) };
                    return prev;
                })} />)}
             </div>
             <div className="space-y-3">
                <div className="text-sm font-bold text-[#c97b7b] px-2 mt-4">🌙 أذكار المساء</div>
                {AZKAR_EVENING.map(z => <ZikrItem key={z.id} zikr={z} currentCount={dayData.azkar?.[z.id] || 0} onIncrement={() => updateDayState(prev => {
                    const count = (prev.azkar?.[z.id] || 0);
                    if (count < z.count) return { ...prev, azkar: { ...prev.azkar, [z.id]: count + 1 }, points: (prev.points || 0) + (count + 1 === z.count ? z.points : 0) };
                    return prev;
                })} />)}
             </div>
          </div>
        )}

        {currentPage === 'quran' && (
          <div className="space-y-4 text-center">
             <BackButton onClick={() => setCurrentPage('home')} />
             <h2 className="text-xl font-amiri text-[#b8860b]">📖 ختمة القرآن</h2>
             <div className="bg-white p-8 rounded-3xl border border-[#e8e0d5] shadow-md">
                <div className="text-5xl font-black text-[#b8860b]">{quranProgress}</div>
                <div className="text-xs text-[#9b8f82] font-bold mt-2">جزء مكتمل</div>
             </div>
             <div className="grid grid-cols-5 gap-2 mt-4">
                {Array.from({ length: 30 }).map((_, i) => (
                    <button key={i} onClick={() => updateDayState(prev => {
                        const list = prev.quranJuz || [];
                        const isDone = list.includes(i+1);
                        return { ...prev, quranJuz: isDone ? list.filter(j => j !== i+1) : [...list, i+1], points: (prev.points || 0) + (isDone ? -10 : 10) }
                    })} className={`h-12 rounded-xl font-bold transition-all border-2 ${dayData.quranJuz?.includes(i+1) ? 'bg-[#e0f2ec] border-[#5fa88f] text-[#5fa88f]' : 'bg-white border-[#e8e0d5] text-[#9b8f82]'}`}>{i+1}</button>
                ))}
             </div>
          </div>
        )}

        {currentPage === 'ai' && (
          <div className="space-y-4 h-[calc(100vh-200px)] flex flex-col">
             <BackButton onClick={() => setCurrentPage('home')} />
             
             <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-white/50 rounded-2xl border border-[#e8e0d5]">
                {aiMessages.length === 0 && (
                  <div className="text-center py-10 opacity-40">
                    <div className="text-4xl mb-2">🤖</div>
                    <div className="text-xs font-bold">أنا مساعدك الرمضاني.. اسألني عن أي شيء!</div>
                  </div>
                )}
                {aiMessages.map((m, i) => (
                  <div key={i} className={`p-4 rounded-2xl text-sm ${m.role === 'u' ? 'bg-[#ede8f5] mr-8 shadow-sm' : 'bg-white ml-8 border border-[#e8e0d5] shadow-sm'}`}>{m.text}</div>
                ))}
                {isAiLoading && <div className="text-center text-xs animate-pulse text-[#b8860b] py-2">المساعد يفكر... ✨</div>}
                <div ref={chatEndRef} />
             </div>
             <div className="flex gap-2 p-2 bg-white rounded-xl border border-[#e8e0d5] shadow-sm">
               <input className="flex-1 outline-none text-sm p-2" placeholder="اكتب سؤالك هنا..." value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendAi()} />
               <button onClick={handleSendAi} disabled={isAiLoading} className="bg-[#b8860b] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#a67a0a] disabled:opacity-50 transition-all">إرسال</button>
             </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-xl bg-white/95 border-t border-[#e8e0d5] flex justify-around py-3 z-50 shadow-lg backdrop-blur-sm">
        <NavButton icon="🏠" label="الرئيسية" active={currentPage === 'home'} onClick={() => setCurrentPage('home')} />
        <NavButton icon="🕌" label="الصلاة" active={currentPage === 'prayers'} onClick={() => setCurrentPage('prayers')} />
        <NavButton icon="📖" label="القرآن" active={currentPage === 'quran'} onClick={() => setCurrentPage('quran')} />
        <NavButton icon="📿" label="الأذكار" active={currentPage === 'azkar'} onClick={() => setCurrentPage('azkar')} />
        <NavButton icon="🤖" label="مساعد" active={currentPage === 'ai'} onClick={() => setCurrentPage('ai')} />
        <NavButton icon="⭐" label="مكافآت" active={currentPage === 'rewards'} onClick={() => setCurrentPage('rewards')} />
      </nav>
    </div>
  );
};

const ZikrItem: React.FC<{ zikr: Zikr; currentCount: number; onIncrement: () => void }> = ({ zikr, currentCount, onIncrement }) => (
    <div className="p-4 bg-white rounded-xl border flex justify-between items-center shadow-sm hover:border-[#b8860b] transition-colors">
        <div className="flex-1 text-sm font-semibold pl-4 leading-relaxed">{zikr.text}</div>
        <button onClick={onIncrement} className={`w-12 h-12 rounded-full font-black border-2 transition-all flex flex-col items-center justify-center ${ currentCount >= zikr.count ? 'bg-[#5fa88f] text-white border-[#5fa88f] shadow-md' : 'text-[#b8860b] border-[#e8e0d5] hover:bg-gray-50'}`}>
            <span className="text-xs">{currentCount >= zikr.count ? '✓' : currentCount}</span>
            <span className="text-[8px] opacity-60">/ {zikr.count}</span>
        </button>
    </div>
);

const TimeCard: React.FC<{ name: string; time: string }> = ({ name, time }) => (
  <div className="bg-[#faf7f2] p-2 rounded-xl text-center border border-[#f0ebe4]">
    <div className="text-[10px] text-[#9b8f82] font-bold">{name}</div>
    <div className="text-xs font-black text-[#2c1810]">{time}</div>
  </div>
);

const StatBox: React.FC<{ icon: string; val: string; label: string; onClick: () => void }> = ({ icon, val, label, onClick }) => (
  <button onClick={onClick} className="bg-white p-3 rounded-xl border border-[#e8e0d5] text-center shadow-sm active:scale-95 transition-all hover:border-[#b8860b]">
    <div className="text-xl mb-1">{icon}</div>
    <div className="text-sm font-extrabold text-[#b8860b]">{val}</div>
    <div className="text-[10px] text-[#9b8f82] font-bold">{label}</div>
  </button>
);

const NavButton: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`flex flex-col items-center p-1 transition-all ${active ? 'text-[#b8860b] scale-110' : 'text-[#9b8f82] hover:text-[#b8860b]'}`}>
    <span className="text-xl mb-0.5">{icon}</span>
    <span className="text-[8px] font-black uppercase tracking-tighter whitespace-nowrap">{label}</span>
  </button>
);

const BackButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button onClick={onClick} className="bg-white border px-4 py-2 rounded-xl text-xs font-bold text-[#b8860b] active:scale-95 transition-all shadow-sm">→ رجوع</button>
);

const PrayerItem: React.FC<{ prayer: Prayer; done: boolean; toggle: () => void }> = ({ prayer, done, toggle }) => (
  <div onClick={toggle} className={`flex items-center justify-between p-4 bg-white rounded-xl border border-[#e8e0d5] shadow-sm transition-all cursor-pointer ${done ? 'bg-[#e0f2ec] border-[#5fa88f]' : 'hover:border-[#b8860b]'}`}>
    <div className="flex items-center gap-3">
      <span className="text-xl bg-[#faf7f2] p-2 rounded-lg">{prayer.icon}</span>
      <div>
        <div className="font-bold text-sm text-[#2c1810]">{prayer.name}</div>
        <div className="text-[10px] text-[#9b8f82]">{prayer.description} • +{prayer.points}⭐</div>
      </div>
    </div>
    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold transition-all ${done ? 'bg-[#5fa88f] border-[#5fa88f] text-white shadow-sm' : 'text-transparent border-[#e8e0d5]'}`}>✓</div>
  </div>
);

const ACHS_DATA = (allData: Record<string, DayData>, currentDay: DayData, quranTotal: number) => {
    const dataArr = Object.values(allData);
    const prayerCount = Object.values(currentDay.prayers || {}).filter(v => v).length;
    return ACHIEVEMENTS.map(ach => {
        let locked = true;
        if(ach.id === 'fp') locked = prayerCount === 0;
        if(ach.id === 'ap') locked = prayerCount < 5;
        if(ach.id === 'fj') locked = quranTotal < 1;
        if(ach.id === 'tj') locked = quranTotal < 10;
        if(ach.id === 'fk') locked = quranTotal < 30;
        if(ach.id === 'ws') locked = dataArr.length < 7;
        if(ach.id === 'tm') locked = dataArr.filter(d => d.prayers?.taraweeh).length < 5;
        if(ach.id === 'am') locked = dataArr.filter(d => Object.keys(d.azkar || {}).length > 3).length < 3;
        if(ach.id === 'fg') locked = dataArr.filter(d => d.frogDone).length < 5;
        return { ...ach, locked };
    });
}

export default App;
