export interface PageSectionMeta {
  page: number;
  title: string;
  chapter: string;
  subtitle: string;
}

export const PDF_FILE_URL = '/assets/aistudio/Sholawat_KSM_New_475d53dd.pdf';

export const BOOK_SECTIONS: PageSectionMeta[] = [
  {
    page: 1,
    title: 'Sampul Kitab Sholawat',
    chapter: 'Sampul',
    subtitle: 'Karya Pondok Mandiri · Rutinan Malam Minggu',
  },
  {
    page: 2,
    title: 'Surah Yasin & Tahlil (Ayat 1–10)',
    chapter: 'Surah Yasin',
    subtitle: 'Bismillahirrahmanirrahim · Yasin',
  },
  {
    page: 3,
    title: 'Surah Yasin (Ayat 11–21)',
    chapter: 'Surah Yasin',
    subtitle: 'Kisah Ashabul Qaryah',
  },
  {
    page: 4,
    title: 'Surah Yasin (Ayat 22–32)',
    chapter: 'Surah Yasin',
    subtitle: 'Doa & Kesaksian Para Rasul',
  },
  {
    page: 5,
    title: 'Surah Yasin (Ayat 33–43)',
    chapter: 'Surah Yasin',
    subtitle: 'Tanda-tanda Kekuasaan Allah',
  },
  {
    page: 6,
    title: 'Surah Yasin (Ayat 44–53)',
    chapter: 'Surah Yasin',
    subtitle: 'Sangkakala & Hari Kebangkitan',
  },
  {
    page: 7,
    title: 'Surah Yasin (Ayat 54–65)',
    chapter: 'Surah Yasin',
    subtitle: 'Salamun Qaulan min Rabbir Rahim',
  },
  {
    page: 8,
    title: 'Surah Yasin (Ayat 66–76)',
    chapter: 'Surah Yasin',
    subtitle: 'Peringatan & Bukti Penciptaan',
  },
  {
    page: 9,
    title: 'Surah Yasin (Ayat 77–83)',
    chapter: 'Surah Yasin',
    subtitle: 'Kun Fayakun · Penutup Surah Yasin',
  },
  {
    page: 10,
    title: 'Al-Fatihah, Al-Ikhlas & Al-Falaq',
    chapter: 'Tahlil',
    subtitle: 'Pembuka Tahlil · Bacaan 3 Kali',
  },
  {
    page: 11,
    title: 'An-Nas, Al-Fatihah & Al-Baqarah 1–3',
    chapter: 'Tahlil',
    subtitle: 'Rangkaian Tahlil Awal',
  },
  {
    page: 12,
    title: 'Ayat Kursi & Al-Baqarah 284–285',
    chapter: 'Tahlil',
    subtitle: 'Allahu La Ilaha Illa Huwal Hayyul Qayyum',
  },
  {
    page: 13,
    title: 'Penutup Al-Baqarah & Sholawat Nabi',
    chapter: 'Tahlil',
    subtitle: 'Ya Arhamar Rahimin · Innallaha wa Malaikatahu',
  },
  {
    page: 14,
    title: 'Sholawat Afdhala Sholatin',
    chapter: 'Tahlil',
    subtitle: 'Habibillah · Syamsidh Dhuha · Badrid Duja',
  },
  {
    page: 15,
    title: 'Istighfar, Dzikir Tahlil 100x & Fatihah',
    chapter: 'Tahlil',
    subtitle: 'La Ilaha Illallah (100 Kali)',
  },
  {
    page: 16,
    title: 'Sholawat Nariyah & Maulid',
    chapter: 'Sholawat Nariyah',
    subtitle: 'Allahumma Shalli Sholatan Kamilatan',
  },
  {
    page: 17,
    title: 'Mahallul Qiyam (Bagian 1)',
    chapter: 'Mahallul Qiyam',
    subtitle: 'Ya Nabi Salam \'Alaika · Asyraqal Kaunu',
  },
  {
    page: 18,
    title: 'Mahallul Qiyam (Bagian 2)',
    chapter: 'Mahallul Qiyam',
    subtitle: 'Marhaban Ya Nurul \'Aini · Marhaban Jaddal Husaini',
  },
  {
    page: 19,
    title: 'Mahallul Qiyam & Thola\'al Badru',
    chapter: 'Mahallul Qiyam',
    subtitle: 'Rabbi Faghfirli Dzunubi · Thola\'al Badru \'Alaina',
  },
  {
    page: 20,
    title: 'Doa Ummat & Qosidah \'Ibadallah',
    chapter: 'Mahallul Qiyam',
    subtitle: '\'Ibadallah Rijalallah · Penutup',
  },
];

export interface QuickChapterLink {
  label: string;
  page: number;
}

export const QUICK_CHAPTERS: QuickChapterLink[] = [
  { label: 'Sampul', page: 1 },
  { label: 'Yasin', page: 2 },
  { label: 'Tahlil', page: 10 },
  { label: 'Nariyah', page: 16 },
  { label: 'Mahallul Qiyam', page: 17 },
];
