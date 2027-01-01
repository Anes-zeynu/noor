export interface DuaEntry {
  id: string;
  category:
    | 'morning'
    | 'evening'
    | 'after_salah'
    | 'sleep'
    | 'waking'
    | 'travel'
    | 'eating'
    | 'protection'
    | 'daily';
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  amharic: string;
  afaanOromo: string;
  reference: string;
  repeat: number;
}

export const DUA_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'morning', label: 'Morning Adhkar' },
  { id: 'evening', label: 'Evening Adhkar' },
  { id: 'after_salah', label: 'After Salah' },
  { id: 'sleep', label: 'Before Sleeping' },
  { id: 'waking', label: 'Upon Waking' },
  { id: 'travel', label: 'Travel' },
  { id: 'eating', label: 'Eating' },
  { id: 'protection', label: 'Protection' },
  { id: 'daily', label: 'Daily Duas' },
] as const;

export const AUTHENTIC_DUAS: DuaEntry[] = [
  {
    id: 'morning-1',
    category: 'morning',
    title: 'Entering the Morning in Praise',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      "Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir.",
    english:
      'We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise and He is over all things omnipotent.',
    amharic:
      'ንግሥናው ሁሉ የአላህ ሆኖ ሳለ አነጋን፤ ምስጋናም ለአላህ ነው። ከአላህ በስተቀር በእውነት የሚመለክ የለም፤ አንድ ነው አጋር የለውም። ንግሥናና ምስጋና የርሱ ነው፤ እርሱም በሁሉም ነገር ላይ ቻይ ነው።',
    afaanOromo:
      'Mootummaan hunduu kan Allah ta’ee bariisifanne, faaruunis kan Allah ti. Allah malee gabbaramaan dhugaa hin jiru, tokkicha shariika hin qabne. Mootummaa fi faaruun kan Isaati; Inni waan hunda irratti danda’aa dha.',
    reference: 'Sahih Muslim 2723 (Hisn al-Muslim 77)',
    repeat: 1,
  },
  {
    id: 'morning-2',
    category: 'morning',
    title: 'Seeking Beneficial Knowledge & Provision',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration:
      "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.",
    english:
      'O Allah, I ask You for beneficial knowledge, goodly provision, and deeds that are accepted.',
    amharic:
      'አላህ ሆይ! ጠቃሚ ዕውቀትን፣ መልካም ሲሳይን እና ተቀባይነት ያለው ሥራን እለምንሃለሁ።',
    afaanOromo:
      'Yaa Allah! Beekumsa fayyadu, rizqii gaarii fi hojii fudhatama qabu si kadhadha.',
    reference: 'Sunan Ibn Majah 925 (Hisn al-Muslim 97)',
    repeat: 1,
  },
  {
    id: 'evening-1',
    category: 'evening',
    title: 'Entering the Evening in Gratitude',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      "Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shay'in qadir.",
    english:
      'We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise and He is over all things omnipotent.',
    amharic:
      'ንግሥናው ሁሉ የአላህ ሆኖ ሳለ አመሸን፤ ምስጋናም ለአላህ ነው። ከአላህ በስተቀር በእውነት የሚመለክ የለም፤ አንድ ነው አጋር የለውም።',
    afaanOromo:
      'Mootummaan hunduu kan Allah ta’ee galgaleeffanne, faaruunis kan Allah ti. Allah malee gabbaramaan dhugaa hin jiru, tokkicha shariika hin qabne.',
    reference: 'Sahih Muslim 2723 (Hisn al-Muslim 77)',
    repeat: 1,
  },
  {
    id: 'after-salah-1',
    category: 'after_salah',
    title: 'Istighfar & Seeking Peace After Salam',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration:
      'Astaghfirullah (×3). Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram.',
    english:
      'I seek the forgiveness of Allah (three times). O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honor.',
    amharic:
      'አላህን ምሕረት እጠይቃለሁ (3 ጊዜ)። አላህ ሆይ! አንተ ሰላም ነህ፤ ሰላምም ከአንተ ነው። የልዕልናና የክብር ባለቤት ሆይ! ተባርከሃል።',
    afaanOromo:
      'Allah irraa araarama kadhadha (yeroo 3). Yaa Allah! Ati Nagaa dha, nagaanuu sirraa dha. Yaa abbaa ulfinaa fi kabajaa, qulqulloowte.',
    reference: 'Sahih Muslim 591 (Hisn al-Muslim 66)',
    repeat: 1,
  },
  {
    id: 'after-salah-2',
    category: 'after_salah',
    title: 'Help in Remembering and Thanking Allah',
    arabic:
      'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    transliteration:
      "Allahumma a'inni 'ala dhikrika, wa shukrika, wa husni 'ibadatik.",
    english:
      'O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.',
    amharic:
      'አላህ ሆይ! አንተን በማስታወስ፣ በማመስገን እና በመልካም መንገድ በማምለክ ላይ እርዳኝ።',
    afaanOromo:
      'Yaa Allah! Si yaadachuu, si galateeffachuu fi haala gaariin si gabbaruu irratti na gargaari.',
    reference: 'Sunan Abi Dawud 1522 (Hisn al-Muslim 72)',
    repeat: 1,
  },
  {
    id: 'sleep-1',
    category: 'sleep',
    title: 'Supplication Before Sleeping',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    english: 'In Your name, O Allah, I die and I live.',
    amharic: 'አላህ ሆይ! በስምህ እሞታለሁ፤ በስምህም ሕያው እሆናለሁ።',
    afaanOromo: 'Yaa Allah! Maqaa keetiin du’a, maqaa keetiinis jiraadha.',
    reference: 'Sahih al-Bukhari 6324 (Hisn al-Muslim 104)',
    repeat: 1,
  },
  {
    id: 'waking-1',
    category: 'waking',
    title: 'Supplication Upon Waking Up',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration:
      "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.",
    english:
      'All praise is for Allah who gave us life after having taken it from us and unto Him is the resurrection.',
    amharic:
      'ከገደለን (ካስተኛን) በኋላ ሕያው ላደረገን አላህ ምስጋና ይገባው፤ መቀስቀሻውም ወደ እርሱ ነው።',
    afaanOromo:
      'Faaruun kan Allah erga nu ajjeesee (rafne) booda nu jiraachiseeti; ka’umsis gara Isaati.',
    reference: 'Sahih al-Bukhari 6312 (Hisn al-Muslim 1)',
    repeat: 1,
  },
  {
    id: 'travel-1',
    category: 'travel',
    title: 'Supplication for Travel',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    transliteration:
      'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.',
    english:
      'Glory be to Him who has subjected this to us, and we could never have accomplished it by ourselves; and surely to our Lord we are returning.',
    amharic:
      'ይህን ለእኛ ያገራልን ጌታ ጥራት ይገባው፤ እኛም ለእርሱ የምንችል አልነበርንም። እኛም ወደ ጌታችን ተመላሾች ነን።',
    afaanOromo:
      'Inni kana nuuf laaffise qulqulluu dha; nuti ofii keenyaan hin dandeenyu turre. Nuti gara Gooftaa keenyaa deebi’oo dha.',
    reference: 'Surah Az-Zukhruf 43:13–14; Sahih Muslim 1342',
    repeat: 1,
  },
  {
    id: 'eating-1',
    category: 'eating',
    title: 'Before Eating',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah.',
    english: 'In the name of Allah.',
    amharic: 'በአላህ ስም።',
    afaanOromo: 'Maqaa Allah tiin.',
    reference: 'Sahih al-Bukhari 5376; Sahih Muslim 2022',
    repeat: 1,
  },
  {
    id: 'eating-2',
    category: 'eating',
    title: 'After Finishing a Meal',
    arabic:
      'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    transliteration:
      "Alhamdu lillahil-ladhi at'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.",
    english:
      'All praise is for Allah who fed me this and provided it for me without any might nor power from myself.',
    amharic:
      'ያለ እኔ ብልሃትና ጉልበት ይህን ለመገበኝና ለሰጠኝ አላህ ምስጋና ይገባው።',
    afaanOromo:
      'Faaruun kan Allah humnaa fi mala koo malee kana na nyaachisee fi naaf kenneeti.',
    reference: 'Sunan Abi Dawud 4023; Jami` at-Tirmidhi 3458',
    repeat: 1,
  },
  {
    id: 'protection-1',
    category: 'protection',
    title: 'Protection Against Harm',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa huwas-sami'ul-'alim.",
    english:
      'In the name of Allah with whose name nothing can cause harm on earth or in the heavens, and He is the All-Hearing, the All-Knowing.',
    amharic:
      'ከስሙ ጋር በምድርም ሆነ በሰማይ ምንም ነገር የማይጎዳ በአላህ ስም፤ እርሱም ሰሚና ዐዋቂ ነው።',
    afaanOromo:
      'Maqaa Allah kan maqaa Isaa waliin lafaafi samii keessatti wanti tokkollee hin miineetiin; Inni Dhagahaa fi Beekaa dha.',
    reference: 'Sunan Abi Dawud 5088; Jami` at-Tirmidhi 3388',
    repeat: 3,
  },
  {
    id: 'daily-1',
    category: 'daily',
    title: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration:
      "Allahumma anta rabbi la ilaha illa ant, khalaqtani wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mastata't, a'udhu bika min sharri ma sana't, abu'u laka bini'matika 'alayy, wa abu'u bidhanbi faghfir li fa'innahu la yaghfirudh-dhunuba illa ant.",
    english:
      'O Allah, You are my Lord; none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
    amharic:
      'አላህ ሆይ! አንተ ጌታዬ ነህ፤ ከአንተ በስተቀር የሚመለክ የለም። ፈጠርከኝ፤ እኔም ባሪያህ ነኝ። ከቻልኩት ያህል በቃል ኪዳንህ ላይ ነኝ። ከሠራሁት ክፉ ነገር በአንተ እጠበቃለሁ። ወንጀሌን እመሰክራለሁና ማረኝ፤ ከአንተ በስተቀር ወንጀልን የሚምር የለምና።',
    afaanOromo:
      'Yaa Allah! Ati Gooftaa koo ti, si malee gabbaramaan hin jiru. Na uumte, anis gabricha kee ti. Hamma danda’etti waadaa kee irraan jira. Badii hojjedhe irraa sitti maganfadha; naaf araarami, si malee badii kan araaramu hin jiru.',
    reference: 'Sahih al-Bukhari 6306 (Hisn al-Muslim 78)',
    repeat: 1,
  },
];

export const DAILY_HADITHS = [
  {
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    english: 'Actions are but by intentions, and every person will have only what they intended.',
    reference: 'Sahih al-Bukhari 1 · Sahih Muslim 1907',
  },
  {
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    english: 'The best among you are those who learn the Quran and teach it.',
    reference: 'Sahih al-Bukhari 5027',
  },
  {
    arabic: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ',
    english: 'A Muslim is the one from whose tongue and hand other Muslims are safe.',
    reference: 'Sahih al-Bukhari 10 · Sahih Muslim 40',
  },
  {
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    english: 'Your smiling in the face of your brother is charity.',
    reference: 'Jami` at-Tirmidhi 1956',
  },
  {
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    english: 'Whoever travels a path in search of knowledge, Allah will make easy for him a path to Paradise.',
    reference: 'Sahih Muslim 2699',
  },
];

export interface LearningModule {
  id: string;
  title: string;
  category: string;
  summary: string;
  points: string[];
  note?: string;
  reference: string;
}

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'pillars-islam',
    title: 'The Five Pillars of Islam',
    category: 'Foundations',
    summary: 'The core acts of worship upon which the outward practice of Islam is built.',
    points: [
      'Shahadah — Testifying that there is no deity worthy of worship except Allah, and Muhammad is His Messenger.',
      'Salah — Performing the five daily obligatory prayers with presence and humility.',
      'Zakah — Giving the obligatory annual charity (typically 2.5% of qualifying wealth) to those in need.',
      'Sawm — Fasting during the blessed month of Ramadan from dawn (Fajr) until sunset (Maghrib).',
      'Hajj — Making pilgrimage to the Sacred House in Makkah once in a lifetime for those able.',
    ],
    reference: 'Sahih al-Bukhari 8 · Sahih Muslim 16',
  },
  {
    id: 'pillars-iman',
    title: 'The Six Pillars of Iman (Faith)',
    category: 'Aqidah',
    summary: 'The core beliefs of the heart taught by the Prophet (peace be upon him) in the Hadith of Jibril.',
    points: [
      'Belief in Allah — His Lordship, right to worship alone, and His Beautiful Names and Attributes.',
      'Belief in the Angels — Honored servants created from light who carry out Allah’s commands.',
      'Belief in the Revealed Books — Including the Torah, Psalms, Gospel, and the final preserved Quran.',
      'Belief in the Prophets and Messengers — Sent to guide humanity from Adam through Muhammad (peace be upon them all).',
      'Belief in the Day of Judgment — Accountability, mercy, Paradise, and the eternal life hereafter.',
      'Belief in Divine Decree (Al-Qadar) — Allah’s eternal knowledge, writing, will, and creation of all things.',
    ],
    reference: 'Sahih Muslim 8 (Hadith of Jibril)',
  },
  {
    id: 'seerah-overview',
    title: 'Seerah of Prophet Muhammad (ﷺ)',
    category: 'Seerah',
    summary: 'Key chapters from the blessed life of the final Messenger of Allah.',
    points: [
      'Birth & Early Years in Makkah — Known among his people as As-Sadiq al-Amin (the Truthful, the Trustworthy).',
      'First Revelation — In the Cave of Hira, receiving the opening verses of Surah Al-‘Alaq.',
      'First Hijrah to Abyssinia (Ethiopia) — Early companions protected by the just Christian king An-Najashi.',
      'Hijrah to Madinah — Establishing a community rooted in brotherhood, mercy, and justice.',
      'Farewell Pilgrimage — Emphasizing equality, human dignity, and holding fast to the Book of Allah.',
    ],
    reference: 'Sirat Ibn Hisham · Ar-Raheeq Al-Makhtum',
  },
  {
    id: 'prophets-stories',
    title: 'Stories of the Prophets',
    category: 'Prophets',
    summary: 'Timeless lessons of patience, trust, and sincerity from the lives of Allah’s messengers.',
    points: [
      'Prophet Nuh (Noah) — Steadfastness across centuries of calling his people back to Tawhid.',
      'Prophet Ibrahim (Abraham) — Unwavering devotion, hospitality, and raising the foundations of the Kaaba.',
      'Prophet Musa (Moses) — Courage facing tyranny and reliance upon Allah at every step.',
      'Prophet Yusuf (Joseph) — Chastity, patience in hardship, and forgiving those who wronged him.',
      'Prophet ‘Isa (Jesus) — Mercy, humility, and devotion to the One God.',
    ],
    reference: 'Quran: Surah Al-Anbiya, Hud, Yusuf, Maryam',
  },
  {
    id: 'wudu-guide',
    title: 'Step-by-Step Wudu (Ablution) Guide',
    category: 'Worship',
    summary: 'Purification before prayer as taught in the Quran and authentic Sunnah.',
    points: [
      'Make intention (niyyah) in the heart and say Bismillah.',
      'Wash both hands up to the wrists (3 times).',
      'Rinse the mouth and nose, then gently expel water (3 times).',
      'Wash the entire face from hairline to chin, ear to ear (3 times).',
      'Wash the arms up to and including the elbows, right then left (3 times).',
      'Wipe the head from front to back and wipe the ears (once).',
      'Wash the feet including the ankles, right then left (3 times).',
    ],
    note: 'Scholarly difference: The Hanafi school considers rinsing the mouth/nose and wiping the whole head to differ slightly in obligatory vs. Sunnah classification compared to Shafi‘i, Maliki, and Hanbali schools.',
    reference: 'Surah Al-Ma’idah 5:6 · Sahih al-Bukhari 159',
  },
  {
    id: 'salah-guide',
    title: 'Guide to Performing Salah',
    category: 'Worship',
    summary: 'Core postures and recitations of the daily prayer.',
    points: [
      'Face the Qibla, make intention, and say Takbirat al-Ihram (Allahu Akbar).',
      'Recite Surah Al-Fatihah in every unit (rak‘ah), followed by another portion of the Quran in the first two units.',
      'Bow calmly in Ruku‘, saying Subhana Rabbiyal-‘Azim (3 times).',
      'Rise to standing (I‘tidal), saying Sami‘Allahu liman hamidah, Rabbana wa lakal-hamd.',
      'Prostrate in Sujud twice with stillness, saying Subhana Rabbiyal-A‘la (3 times).',
      'Sit for Tashahhud, recite Salawat in the final sitting, and conclude with Taslim to the right and left.',
    ],
    note: 'Scholarly difference: Hand placement during standing, saying Amin aloud/silently, and raising hands (Raf‘ al-Yadayn) vary across the four recognized Sunni schools of fiqh; all are valid.',
    reference: 'Sahih al-Bukhari 757 · Sahih Muslim 397',
  },
  {
    id: 'islamic-manners',
    title: 'Islamic Manners (Adab & Akhlaq)',
    category: 'Character',
    summary: 'Everyday character exemplified by the Prophet (peace be upon him).',
    points: [
      'Truthfulness in speech, keeping promises, and honoring trusts.',
      'Kindness, gratitude, and gentleness toward parents and elders.',
      'Visiting the sick, feeding the hungry, and maintaining family ties.',
      'Avoiding backbiting, mockery, and unnecessary anger.',
      'Showing compassion to neighbors, guests, animals, and the environment.',
    ],
    reference: 'Riyad as-Salihin · Sahih al-Bukhari 6035',
  },
  {
    id: 'basic-fiqh',
    title: 'Basic Fiqh & Scholarly Diversity',
    category: 'Fiqh',
    summary: 'Understanding how qualified jurists derive practical rulings with mutual respect.',
    points: [
      'Primary sources are the Quran and authentic Sunnah, alongside consensus (ijma‘) and analogical reasoning (qiyas).',
      'The four major Sunni schools—Hanafi, Maliki, Shafi‘i, and Hanbali—agree on core creed and worship while differing respectfully on secondary details.',
      'Asr prayer time: Majority (Shafi‘i, Maliki, Hanbali) use shadow = 1× object length; Hanafi school uses shadow = 2× object length.',
    ],
    note: 'Always consult trusted, qualified local scholars for personal legal questions and community matters.',
    reference: 'Classical Usul al-Fiqh Consensus',
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Which pillar of Islam is performed during the ninth month of the Hijri calendar?',
    options: ['Zakah', 'Sawm (Fasting in Ramadan)', 'Hajj', 'Shahadah'],
    correctIndex: 1,
    explanation: 'Sawm (fasting) during the month of Ramadan is the fourth pillar of Islam (Quran 2:183–185).',
  },
  {
    id: 'q2',
    question: 'Where did the earliest Muslim companions migrate for safety in the fifth year of Prophethood?',
    options: ['Abyssinia (Habasha / Ethiopia)', 'Damascus', 'Andalusia', 'Baghdad'],
    correctIndex: 0,
    explanation: 'Early Muslims migrated to Abyssinia (modern Ethiopia/Eritrea), protected by the just king An-Najashi.',
  },
  {
    id: 'q3',
    question: 'How many Surahs are in the Holy Quran?',
    options: ['99', '110', '114', '120'],
    correctIndex: 2,
    explanation: 'The Holy Quran contains 114 Surahs arranged across 30 Juz.',
  },
  {
    id: 'q4',
    question: 'What is the meaning of "SubhanAllah"?',
    options: ['Allah is the Greatest', 'Glory be to Allah', 'All praise is for Allah', 'I seek forgiveness'],
    correctIndex: 1,
    explanation: 'SubhanAllah means "Glory be to Allah" — declaring Him far above any imperfection.',
  },
  {
    id: 'q5',
    question: 'On which day of Dhul-Hijjah is the Day of Arafah observed?',
    options: ['1st Dhul-Hijjah', '8th Dhul-Hijjah', '9th Dhul-Hijjah', '10th Dhul-Hijjah'],
    correctIndex: 2,
    explanation: 'The Day of Arafah falls on the 9th of Dhul-Hijjah, followed by Eid al-Adha on the 10th.',
  },
];

export const HIJRI_OCCASIONS = [
  { name: 'Islamic New Year (Ras as-Sana)', month: 1, day: 1, note: 'First day of Muharram' },
  { name: 'Day of Ashura', month: 1, day: 10, note: 'Recommended voluntary fast (9th & 10th)' },
  { name: 'Mawlid an-Nabi (note: scholarly views differ)', month: 3, day: 12, note: 'Birth anniversary commemorated by some communities' },
  { name: 'Beginning of Ramadan', month: 9, day: 1, note: 'Month of fasting, Quran, and reflection' },
  { name: 'Last 10 Nights / Laylatul Qadr', month: 9, day: 21, note: 'Seek on the odd nights of the last ten days' },
  { name: 'Eid al-Fitr', month: 10, day: 1, note: 'Festival of breaking the fast' },
  { name: 'Day of Arafah', month: 12, day: 9, note: 'Day of supplication & voluntary fasting for non-pilgrims' },
  { name: 'Eid al-Adha', month: 12, day: 10, note: 'Festival of sacrifice' },
];
