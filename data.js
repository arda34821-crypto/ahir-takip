// Ahır Takip Asistanı — Veri Modülü
// Başlangıç sürü envanteri, aşı kataloğu, günlük bakım görevleri ve hastalık rehberi

(function () {
  function isoDaysAgo(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  }

  // Kullanıcının belirttiği tam sürü:
  // 3 Simental (1 yetişkin inek + 2 buzağı)
  // 4 Montofon (3 yetişkin inek + 1 buzağı)
  // 4 Keçi (2 yetişkin keçi + 2 yavru/oğlak)
  // Toplam: 11 hayvan
  function getDefaultAnimals() {
    return [
      {
        id: 'sim-inek-1',
        name: 'Sarı Kız',
        tag: 'TR-SIM-001',
        species: 'sigir',
        breed: 'Simental',
        stage: 'yetiskin',
        gender: 'disi',
        birthDate: isoDaysAgo(1460), // ~4 yaş
        weightKg: 620,
        status: 'sagmal', // sagmal | kuru | gebe | emziren | buyume
        dailyMilkYield: 22,
        notes: 'Sağmal Simental inek. Günde 2 sağım yapılır.'
      },
      {
        id: 'sim-buzagi-1',
        name: 'Papatya',
        tag: 'TR-SIM-002',
        species: 'sigir',
        breed: 'Simental',
        stage: 'yavru',
        gender: 'disi',
        birthDate: isoDaysAgo(24), // 24 günlük -> İntranazal solunum aşısı zamanı çok yakın!
        weightKg: 54,
        status: 'buyume',
        dailyMilkYield: 0,
        notes: 'Simental dişi buzağı. Ağız sütü zamanında verildi.'
      },
      {
        id: 'sim-buzagi-2',
        name: 'Bozkurt',
        tag: 'TR-SIM-003',
        species: 'sigir',
        breed: 'Simental',
        stage: 'yavru',
        gender: 'erkek',
        birthDate: isoDaysAgo(58), // 58 günlük -> 60. gün Şap ve Karma aşısı 2 gün sonra!
        weightKg: 76,
        status: 'buyume',
        dailyMilkYield: 0,
        notes: 'Simental erkek buzağı. Buzağı başlangıç yemine alıştı.'
      },
      {
        id: 'mon-inek-1',
        name: 'Esmeray',
        tag: 'TR-MON-001',
        species: 'sigir',
        breed: 'Montofon',
        stage: 'yetiskin',
        gender: 'disi',
        birthDate: isoDaysAgo(1825), // ~5 yaş
        weightKg: 560,
        status: 'sagmal',
        dailyMilkYield: 20,
        notes: 'Sağmal Montofon inek. Uysal, yüksek süt yağlı.'
      },
      {
        id: 'mon-inek-2',
        name: 'Karamel',
        tag: 'TR-MON-002',
        species: 'sigir',
        breed: 'Montofon',
        stage: 'yetiskin',
        gender: 'disi',
        birthDate: isoDaysAgo(1280), // ~3.5 yaş
        weightKg: 540,
        status: 'sagmal',
        dailyMilkYield: 18,
        notes: 'Sağmal Montofon inek. İkinci laktasyon.'
      },
      {
        id: 'mon-inek-3',
        name: 'Nazlı',
        tag: 'TR-MON-003',
        species: 'sigir',
        breed: 'Montofon',
        stage: 'yetiskin',
        gender: 'disi',
        birthDate: isoDaysAgo(1650), // ~4.5 yaş
        weightKg: 590,
        status: 'gebe',
        dailyMilkYield: 0,
        notes: 'Kuru dönem / gebe Montofon inek. Doğuma hazırlıkta.'
      },
      {
        id: 'mon-buzagi-1',
        name: 'Fındık',
        tag: 'TR-MON-004',
        species: 'sigir',
        breed: 'Montofon',
        stage: 'yavru',
        gender: 'disi',
        birthDate: isoDaysAgo(39), // 39 günlük -> Parazit kontrolü / büyüme takibi
        weightKg: 60,
        status: 'buyume',
        dailyMilkYield: 0,
        notes: 'Montofon dişi buzağı. Gelişimi düzenli.'
      },
      {
        id: 'keci-1',
        name: 'Sütlü',
        tag: 'TR-KEC-001',
        species: 'keci',
        breed: 'Keçi',
        stage: 'yetiskin',
        gender: 'disi',
        birthDate: isoDaysAgo(1095), // ~3 yaş
        weightKg: 56,
        status: 'sagmal',
        dailyMilkYield: 2.6,
        notes: 'Sağmal anaç keçi. Taze ot ve temiz suya düşkün.'
      },
      {
        id: 'keci-2',
        name: 'Alaca',
        tag: 'TR-KEC-002',
        species: 'keci',
        breed: 'Keçi',
        stage: 'yetiskin',
        gender: 'disi',
        birthDate: isoDaysAgo(910), // ~2.5 yaş
        weightKg: 50,
        status: 'emziren',
        dailyMilkYield: 1.8,
        notes: 'Yavrularını emziren anaç keçi. Meme kontrolü önemli.'
      },
      {
        id: 'oglak-1',
        name: 'Boncuk',
        tag: 'TR-KEC-003',
        species: 'keci',
        breed: 'Keçi',
        stage: 'yavru',
        gender: 'disi',
        birthDate: isoDaysAgo(19), // 19 günlük -> Oğlak besleme / 3. hafta
        weightKg: 6.2,
        status: 'buyume',
        dailyMilkYield: 0,
        notes: 'Oğlak (yavru keçi). Annesini düzenli emiyor.'
      },
      {
        id: 'oglak-2',
        name: 'Minik',
        tag: 'TR-KEC-004',
        species: 'keci',
        breed: 'Keçi',
        stage: 'yavru',
        gender: 'erkek',
        birthDate: isoDaysAgo(42), // 42 günlük -> Enterotoksemi (çelerme) aşısı zamanı!
        weightKg: 9.8,
        status: 'buyume',
        dailyMilkYield: 0,
        notes: 'Erkek oğlak. Kuru ot ve başlangıç yemine başladı.'
      }
    ];
  }

  // Aşı ve koruyucu uygulama kataloğu
  // Her aşı: hangi tür/aşama, ne işe yarar, kaç gün sonra yapılır, kaç doz, rapel aralığı
  const VACCINE_CATALOG = [
    // ---------- BUZAĞI / SIĞIR AŞILARI ----------
    {
      id: 'sigir-intranazal',
      name: 'Buzağı Burun İçi Solunum Aşısı (IBR/PI3/RSV)',
      shortName: 'Solunum Aşısı (Burun İçi)',
      species: 'sigir',
      appliesTo: 'yavru',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 21,
      totalDoses: '1 doz (erken koruma)',
      boosterDays: null,
      repeatLabel: 'Tek doz; 3–4. ayda karma solunum aşısı ile desteklenir',
      route: 'Burun içi sprey (İntranazal)',
      purpose: 'Yeni doğan buzağılarda ölümcül zatürreye (BRDC) yol açan IBR, PI3 ve BRSV virüslerine karşı hızlı lokal bağışıklık oluşturur.',
      notes: 'Özellikle kış aylarında ve kapalı/nemli ahırlarda buzağı zatürresini ciddi oranda azaltır. Stresli veya ateşli hayvana yapılmaz.',
      category: 'Buzağı'
    },
    {
      id: 'sigir-parazit-yavru',
      name: 'Buzağı İç ve Dış Parazit Kontrolü',
      shortName: 'İç/Dış Parazit',
      species: 'sigir',
      appliesTo: 'yavru',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 42,
      totalDoses: 'Veteriner planına göre yılda 2–3 kez',
      boosterDays: 180,
      repeatLabel: 'İlk kontrolden sonra 6 ayda bir (bahar/güz)',
      route: 'Ağızdan / Enjeksiyon / Sırta dökme (veteriner seçer)',
      purpose: 'Aşı değildir; mide-bağırsak kurtları, kelebek, kene, bit ve uyuz gibi kilo kaybı ve kansızlık yapan parazitlere karşı korur.',
      notes: 'Koksidiyoz riski olan ahırlarda 3–4. haftada dışkı kontrolü önerilir. İlaç ve dozu mutlaka canlı ağırlığa göre veteriner belirler.',
      category: 'Koruyucu'
    },
    {
      id: 'sigir-sap',
      name: 'Şap (FMD) Aşısı',
      shortName: 'Şap Aşısı',
      species: 'sigir',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: true,
      firstDueDays: 60,
      totalDoses: 'İlk sefer 2 doz (4 hafta ara ile), sonra 6 ayda bir 1 doz',
      boosterDays: 28,
      adultIntervalDays: 180,
      repeatLabel: 'İlk aşıdan 28 gün sonra 2. doz (rapel), ardından 6 ayda bir',
      route: 'Deri altı (SC) veya kas içi (IM) — prospektüse göre',
      purpose: 'Çok bulaşıcı Şap hastalığına (ağızda, dilde ve tırnak aralarında yaralar, ateş, süt kaybı ve buzağı ölümleri) karşı korur.',
      notes: 'Tarım ve Orman Bakanlığı tarafından zorunlu ve kampanya dönemlerinde (İlkbahar/Sonbahar) uygulanan aşıdır. Aşı sonrası 2–3 gün stres ve nakliyeden kaçının.',
      category: 'Zorunlu'
    },
    {
      id: 'sigir-karma',
      name: 'Sığır Clostridial Karma Aşısı (7/8/10’lu)',
      shortName: 'Karma (Clostridial)',
      species: 'sigir',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 60,
      totalDoses: 'İlk sefer 2 doz (3–4 hafta ara ile), sonra yılda 1–2 kez',
      boosterDays: 28,
      adultIntervalDays: 365,
      repeatLabel: 'Primer 2 doz (21–28 gün ara), sonra yıllık (riskli yerde 6 ayda bir)',
      route: 'Deri altı (SC)',
      purpose: 'Ani ölümlere yol açan Enterotoksemi (çelerme), Yanıkara, Kara Hastalık, Tetanoz ve Malignant Ödem gibi bakteriyel toksin hastalıklarına karşı korur.',
      notes: 'Özellikle rasyon/yem değişikliği yapılan ve hızlı büyüyen buzağılar için hayati önem taşır. Gebe ineklerde doğuma 3–4 hafta kala rapel yapılması buzağıyı da korur.',
      category: 'Temel'
    },
    {
      id: 'sigir-brdc',
      name: 'Buzağı Zatürre / Solunum Karma Aşısı (Pasteurella + Viral)',
      shortName: 'Zatürre / Pasteurella',
      species: 'sigir',
      appliesTo: 'yavru',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 75,
      totalDoses: '2 doz (3–4 hafta ara ile), ardından yılda 1 kez',
      boosterDays: 28,
      repeatLabel: 'İlk aşıdan 3–4 hafta sonra 2. doz (rapel)',
      route: 'Deri altı (SC) veya kas içi (IM) — ürüne göre',
      purpose: 'Mannheimia haemolytica (Pasteurella) ve solunum virüslerine (IBR, BVD, PI3, BRSV) bağlı öksürük, ateş ve akciğer iltihabını önler.',
      notes: 'Sütten kesim ve hava değişimi stresinden önce bağışıklık oluşması için zamanında yapılmalıdır. Hasta hayvana yapılmaz.',
      category: 'Buzağı'
    },
    {
      id: 'sigir-brusella',
      name: 'Brusella (S-19 Konjunktival) Aşısı — Sadece Dişi',
      shortName: 'Brusella (Dişi)',
      species: 'sigir',
      appliesTo: 'yavru',
      genderFilter: 'disi',
      mandatory: true,
      firstDueDays: 120,
      totalDoses: 'Bakanlık programına göre (göz damlası 2 doz / programa bağlı)',
      boosterDays: 120,
      repeatLabel: '3–6. ay arası uygulanır; yetişkinlerde İl/İlçe Tarım planı geçerlidir',
      route: 'Göz içine damla (Konjunktival) — veteriner hekim uygular',
      purpose: 'Yavru atma (düşük), kısırlık, süt verimi düşüşü ve insanlara bulaşan Malta hummasına (zoonoz) karşı korur.',
      notes: 'Sadece dişi buzağılara ve gebe olmayan hayvanlara yapılır! Canlı aşıdır; mutlaka veteriner hekim tarafından eldiven/gözlük koruması ile uygulanmalıdır.',
      category: 'Zorunlu'
    },
    {
      id: 'sigir-lsd',
      name: 'Nodüler Ekzantem / Sığır Çiçeği (LSD) Aşısı',
      shortName: 'LSD (Sığır Çiçeği)',
      species: 'sigir',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: true,
      firstDueDays: 105,
      totalDoses: 'Yılda 1 doz',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'Her yıl (sinek sezonu başlamadan önce) 1 doz',
      route: 'Deri altı (SC)',
      purpose: 'Sivrisinek ve ısırıcı sineklerle bulaşan, deride şişlik/düğümler, yüksek ateş ve süt kaybına yol açan viral hastalıktan korur.',
      notes: 'Bakanlık kontrol programındadır. Aşı yerinde küçük bir şişlik oluşması normaldir, birkaç gün içinde iner.',
      category: 'Zorunlu'
    },
    {
      id: 'sigir-kuduz',
      name: 'Kuduz Aşısı (Sığır)',
      shortName: 'Kuduz Aşısı',
      species: 'sigir',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: true,
      firstDueDays: 120,
      totalDoses: '1 doz, ardından yılda 1 kez tekrar',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'Yılda 1 kez tekrar',
      route: 'Deri altı (SC) veya kas içi (IM)',
      purpose: 'İnsana da bulaşabilen ve belirtileri çıktıktan sonra ölümcül olan kuduz virüsüne karşı koruma sağlar.',
      notes: 'Özellikle tilki, kurt, çakal veya başıboş köpek temas riski bulunan bölgelerde kesinlikle ihmal edilmemelidir.',
      category: 'Zorunlu'
    },
    {
      id: 'sigir-antraks',
      name: 'Şarbon (Antraks) Aşısı — Riskli Bölge',
      shortName: 'Şarbon (Antraks)',
      species: 'sigir',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 180,
      totalDoses: 'Yılda 1 doz (riskli/endemik bölgelerde)',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'İl/İlçe Tarım riskli ilan ettiyse yılda 1 kez mera öncesi',
      route: 'Deri altı (SC) — veteriner uygular',
      purpose: 'Ani ölüme ve insana bulaşmaya yol açabilen ölümcül Şarbon bakterisine karşı korur.',
      notes: 'Her bölgede rutin değildir; İl/İlçe Tarım Müdürlüğü bölgenizi riskli olarak bildiriyorsa uygulanır.',
      category: 'Bölgesel'
    },
    {
      id: 'sigir-ishal-anne',
      name: 'Buzağı İshali Koruyucu Aşı (Gebe İneğe)',
      shortName: 'İshal Aşısı (Doğum Öncesi)',
      species: 'sigir',
      appliesTo: 'yetiskin_gebe',
      genderFilter: 'disi',
      mandatory: false,
      firstDueDays: null,
      totalDoses: 'Doğuma 3–12 hafta kala 1–2 doz (prospektüse göre)',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'Her gebelikte doğuma 3–6 hafta kala tekrar',
      route: 'Kas içi (IM) / Deri altı (SC)',
      purpose: 'Annenin ağız sütüne (kolostrum) E. coli, Rotavirus ve Coronavirus antikorları geçirerek doğacak buzağıyı ölümcül ishalden korur.',
      notes: 'Yalnızca buzağı doğduktan sonraki ilk 2 saatte bu ağız sütünü yeterli miktarda içerse tam koruma sağlar!',
      category: 'Gebelik'
    },

    // ---------- KEÇİ / OĞLAK AŞILARI ----------
    {
      id: 'keci-enterotoksemi',
      name: 'Oğlak & Keçi Enterotoksemi (Çelerme / Clostridial) Aşısı',
      shortName: 'Enterotoksemi (Çelerme)',
      species: 'keci',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 35,
      totalDoses: 'İlk sefer 2 doz (21–28 gün ara ile), sonra 6 ayda bir',
      boosterDays: 21,
      adultIntervalDays: 180,
      repeatLabel: 'Oğlakta 2 doz primer; yetişkinde 6 ayda bir (doğuma 3–4 hafta kala rapel)',
      route: 'Deri altı (SC) — ön bacak arkası / boyun',
      purpose: 'Keçi ve oğlaklarda en sık ani ölüm sebebi olan Çelerme (Enterotoksemi), tetanoz ve diğer klostridiyal hastalıklara karşı korur.',
      notes: 'Annesi gebelikte aşılanmamış oğlaklarda veteriner onayıyla 2–3. haftada da başlanabilir. Yem değişikliğinden en az 2 hafta önce yapılmalıdır.',
      category: 'Temel'
    },
    {
      id: 'keci-parazit',
      name: 'Keçi & Oğlak İç-Dış Parazit Kontrolü',
      shortName: 'İç/Dış Parazit',
      species: 'keci',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 45,
      totalDoses: 'Yılda 2 kez (bahar & güz) + veteriner planına göre',
      boosterDays: 180,
      adultIntervalDays: 180,
      repeatLabel: '6 ayda bir tekrar (kıl kurdu, kelebek, kene, bit)',
      route: 'Ağızdan şurup / Enjeksiyon (veteriner seçer)',
      purpose: 'Keçilerde kansızlık, çene altı şişliği, ishal, tüy kabarması ve süt verimi düşüşüne yol açan parazitleri kontrol eder.',
      notes: 'Keçilerde ilaç metabolizması koyundan farklıdır; koyun dozu veya yanlış ilaç verilmemeli, veteriner hekime danışılmalıdır.',
      category: 'Koruyucu'
    },
    {
      id: 'keci-cicek',
      name: 'Koyun-Keçi Çiçeği Aşısı',
      shortName: 'Çiçek Aşısı',
      species: 'keci',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: true,
      firstDueDays: 60,
      totalDoses: '1 doz, ardından yılda 1 kez',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'Yılda 1 kez (sonbahar veya ilkbahar programı)',
      route: 'Deri içi / Deri altı (ürün ve İl/İlçe Tarım talimatına göre)',
      purpose: 'Deride ve iç organlarda kabarcık/yaralar, ateş, süt kaybı ve oğlaklarda yüksek ölüme yol açan çiçek hastalığından korur.',
      notes: 'İhbarı mecburi hastalıktır. Bakanlık aşı programıyla ücretsiz/indirimli uygulanabilir.',
      category: 'Zorunlu'
    },
    {
      id: 'keci-ppr',
      name: 'Koyun-Keçi Vebası (PPR) Aşısı',
      shortName: 'Veba (PPR) Aşısı',
      species: 'keci',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: true,
      firstDueDays: 90,
      totalDoses: '1 doz (uzun süreli bağışıklık; programa göre takip)',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'Oğlakta 3. ay; yeni katılan/aşısız hayvanlarda İl/İlçe Tarım programı',
      route: 'Deri altı (SC)',
      purpose: 'Ağızda yaralar, yüksek ateş, burun-göz akıntısı ve ağır ishal ile seyreden ölümcül PPR (veba) hastalığına karşı korur.',
      notes: 'Özellikle keçi sürülerinde çok hızlı yayılır ve oğlak ölümleri çok yüksektir. İhbarı mecburidir.',
      category: 'Zorunlu'
    },
    {
      id: 'keci-agalaksi',
      name: 'Bulaşıcı Agalaksi (Süt Kesen) Aşısı',
      shortName: 'Agalaksi (Süt Kesen)',
      species: 'keci',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: false,
      firstDueDays: 90,
      totalDoses: '2 doz (3 hafta ara ile), sonra yılda 1 kez',
      boosterDays: 21,
      adultIntervalDays: 365,
      repeatLabel: 'Doğumdan önce/sağım sezonu öncesi yıllık rapel',
      route: 'Deri altı (SC)',
      purpose: 'Keçilerde ani süt kesilmesi, memede taşlaşma/iltihap, gözde bulanıklık/körlük ve topallık yapan hastalığa karşı korur.',
      notes: 'Çevrede süt kesen vakaları görülmüşse mutlaka yıllık düzenli yaptırılmalıdır.',
      category: 'Sürü'
    },
    {
      id: 'keci-brusella',
      name: 'Brusella (Rev-1 Konjunktival) Aşısı — Oğlak',
      shortName: 'Brusella (Rev-1)',
      species: 'keci',
      appliesTo: 'yavru',
      genderFilter: 'disi',
      mandatory: true,
      firstDueDays: 120,
      totalDoses: 'Bakanlık programına göre (göz damlası)',
      boosterDays: null,
      repeatLabel: '3–6. ay arası gebe olmayan damızlık dişilere',
      route: 'Göz içine damla (Konjunktival) — veteriner uygular',
      purpose: 'Keçilerde yavru atma (abort) ve insanlara süt/peynir yoluyla bulaşabilen Malta hummasına karşı korur.',
      notes: 'Gebe keçilere kesinlikle yapılmaz (yavru attırır!). Çiğ keçi sütü mutlaka kaynatılarak tüketilmelidir.',
      category: 'Zorunlu'
    },
    {
      id: 'keci-kuduz',
      name: 'Kuduz Aşısı (Keçi)',
      shortName: 'Kuduz Aşısı',
      species: 'keci',
      appliesTo: 'both',
      genderFilter: 'all',
      mandatory: true,
      firstDueDays: 120,
      totalDoses: '1 doz, ardından yılda 1 kez',
      boosterDays: null,
      adultIntervalDays: 365,
      repeatLabel: 'Yılda 1 kez tekrar',
      route: 'Deri altı (SC) veya kas içi (IM)',
      purpose: 'Yaban hayvanı veya başıboş köpek ısırığıyla bulaşabilen ölümcül kuduz hastalığına karşı korur.',
      notes: 'Mera/dağlık bölgede otlayan keçiler için özellikle önemlidir.',
      category: 'Zorunlu'
    }
  ];

  // Günlük bakım rutinleri (Sabah / Öğle / Akşam)
  const DAILY_CARE_TASKS = [
    // SABAH
    { id: 's-gozlem', period: 'sabah', group: 'Genel', title: 'Tüm hayvanları sabah gözlemle (iştah, kalkma, nefes, dışkı)', detail: 'Kulağı düşük, köşeye çekilen, iştahsız, ishalli veya topal hayvan var mı kontrol et.' },
    { id: 's-su', period: 'sabah', group: 'Genel', title: 'Sulukları yıka ve taze, temiz su doldur', detail: 'Kışın buz gibi olmayan ılıkça su (10–15 °C) tüketimi ve süt verimini artırır.' },
    { id: 's-buzagi-sut', period: 'sabah', group: 'Buzağı', title: 'Buzağıların sabah sütünü ver (37–39 °C, temiz biberon/kova)', detail: '3 buzağıya hesaplanan sabah süt miktarını ver; her birinin iştahını izle.' },
    { id: 's-oglak-sut', period: 'sabah', group: 'Oğlak', title: 'Oğlakların sabah anne sütünü / emmesini kontrol et', detail: 'Karınlarının dolduğunu, halsizlik veya ishal olmadığını kontrol et.' },
    { id: 's-inek-yem', period: 'sabah', group: 'İnek', title: 'Yetişkin ineklere sabah silaj + kuru ot + kesif yemini ver', detail: 'Önce kaba yem (kuru ot/silaj), sonra kesif yem verilmesi asidoz riskini azaltır. Küflü silajı kesinlikle ayır!' },
    { id: 's-sagim', period: 'sabah', group: 'İnek', title: 'Sabah sağımı ve meme temizliği / mastitis kontrolü', detail: 'Sağım öncesi meme başını sil-kurula; ilk birkaç sağımı siyah kapta (pıhtı/kan kontrolü) incele. Sağım sonrası daldırma yap.' },
    { id: 's-keci-yem', period: 'sabah', group: 'Keçi', title: 'Keçilere sabah kuru ot, temiz yem ve mineral kontrolü yap', detail: 'Yemlikteki artıkları temizle; silaj veriliyorsa kesinlikle küfsüz ve taze olduğundan emin ol.' },
    // ÖĞLE
    { id: 'o-altlik', period: 'ogle', group: 'Genel', title: 'Ahır altlıklarını temizle, kuru ve temiz yataklık ser', detail: 'Islak ve gübreli altlık buzağı ishali, mastitis ve ayak çürüğünün 1 numaralı sebebidir.' },
    { id: 'o-havalandirma', period: 'ogle', group: 'Genel', title: 'Hava akımı (cereyan) yapmadan ahırı havalandır', detail: 'Amonyak kokusu birikmesi buzağı ve oğlak zatürresini tetikler; nemi azalt.' },
    { id: 'o-oglak-ara', period: 'ogle', group: 'Oğlak', title: 'Küçük oğlaklara (0–4 hafta) öğle öğünü / kontrolü', detail: 'İlk haftalarda oğlaklar günde 3 öğün emmeye ihtiyaç duyar.' },
    { id: 'o-tirnak-su', period: 'ogle', group: 'İnek', title: 'Yemleri ittir, sulukları ve yalama taşlarını kontrol et', detail: 'İneklerin önünde sürekli yem ve su olması süt verimini korur. Simental/Montofon ineklerin yürüyüşünü gözlemle.' },
    { id: 'o-yavru-yem', period: 'ogle', group: 'Buzağı', title: 'Buzağı ve oğlak başlangıç yemini + ince kuru otu tazele', detail: 'Başlangıç yemi ıslanmış/kirlenmişse değiştir; ılık temiz su bulundur.' },
    // AKŞAM
    { id: 'a-buzagi-sut', period: 'aksam', group: 'Buzağı', title: 'Buzağıların akşam sütünü ver ve ekipmanları sıcak suyla yıka', detail: 'Biberon emzikleri çatlak/kirli olmasın; yıkayıp baş aşağı kurut.' },
    { id: 'a-oglak-sut', period: 'aksam', group: 'Oğlak', title: 'Oğlakların akşam sütünü / anne yanını kontrol et', detail: 'Soğuk gecelerde oğlakların kuru, rüzgarsız ve sıcak bölmede yattığından emin ol.' },
    { id: 'a-inek-yem', period: 'aksam', group: 'İnek', title: 'Yetişkin ineklere akşam rasyonunu (silaj, ot, saman, yem) ver', detail: 'Yem geçişlerini her zaman kademeli yap; ani arpa/buğday yüklemesinden kaçın.' },
    { id: 'a-sagim', period: 'aksam', group: 'İnek', title: 'Akşam sağımı (inek ve sağmal keçiler)', detail: 'Meme sıcaklığı, şişlik veya sertlik varsa mastitis açısından hemen not et.' },
    { id: 'a-keci-yem', period: 'aksam', group: 'Keçi', title: 'Keçilere akşam yemini ve taze suyunu ver', detail: 'Keçi ve oğlakların kapı, tel ve çit güvenliğini kontrol et.' },
    { id: 'a-gece', period: 'aksam', group: 'Genel', title: 'Gece öncesi son tur: kapılar, yataklık, su ve hasta takibi', detail: 'Aşı günü gelen veya belirti gösteren hayvan varsa ısı (ateş) ölçümü ve veteriner aramasını planla.' }
  ];

  // Detaylı hastalık ve belirti arama veritabanı (26 kapsamlı kayıt)
  const DISEASES = [
    {
      id: 'buzagi-ishali',
      name: 'Buzağı İshali (Neonatal Enteritis)',
      species: ['buzagi', 'sigir'],
      severity: 'yuksek', // acil | yuksek | orta
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['ishal', 'sulu dışkı', 'sarı dışkı', 'kanlı dışkı', 'halsizlik', 'göz çökmesi', 'emmeyi bırakma', 'susuzluk', 'karın ağrısı'],
      causes: 'Rotavirus, Coronavirus, E. coli, Cryptosporidium, Salmonella; kirli biberon/kova, ıslak soğuk altlık, yetersiz ağız sütü (kolostrum), soğuk veya aşırı süt içirme.',
      firstAid: [
        'İshalli buzağının en büyük ölüm sebebi SUSUZLUKTUR (dehidrasyon): Süt öğünleri arasına veteriner onaylı elektrolit (oral rehidrasyon) sıvısı verin.',
        'Sütü tamamen kesmek yerine küçük ve sık öğünlerle ılık şekilde devam edin (veteriner aksini söylemedikçe); elektrolit ile süt arasında 2–3 saat bırakın.',
        'Buzağıyı diğerlerinden ayırıp kuru, sıcak ve rüzgarsız bölmeye alın.',
        'Deri elastikiyetini ve göz çökmesini kontrol edin; buzağı ayağa kalkamıyor veya emme refleksi yoksa zaman kaybetmeden veteriner çağırın (damar içi serum gerekir!).'
      ],
      avoid: [
        'Kendi başına insan ishali ilacı veya rastgele antibiyotik vermeyin.',
        'Buz gibi veya çok sıcak süt içirmeyin.',
        'Su ve elektrolit vermeden sadece süt kesmeyin.'
      ],
      prevention: 'İlk 2 saatte kaliteli kolostrum (en az 2 L), temiz biberon/kova hijyeni, kuru altlık ve gebelikte anneye ishal aşısı.',
      vetNote: 'Ateş >39.5 °C, kanlı dışkı, emmeme veya çökme varsa ACİL veteriner gerekir.'
    },
    {
      id: 'buzagi-zaturre',
      name: 'Buzağı Zatürresi / Solunum Yolu Hastalığı (BRDC)',
      species: ['buzagi', 'sigir'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['öksürük', 'hızlı nefes', 'nefes darlığı', 'burun akıntısı', 'ateş', 'göz akıntısı', 'iştahsızlık', 'kulak düşüklüğü', 'hırıltı'],
      causes: 'Pasteurella/Mannheimia, BRSV, PI3, IBR, Mycoplasma; havasız/amonyaklı ahır, cereyan (hava akımı), ıslak zemin, stres ve kalabalık.',
      firstAid: [
        'Rektal ateş ölçün (buzağıda normal ~38.5–39.5 °C). 39.5 °C üzeri enfeksiyon işaretidir.',
        'Buzağıyı cereyansız ama temiz havalı, kuru ve bol altlıklı bölmeye alın.',
        'Önünde temiz ılık su bulundurun; zorla sıvı/ilaç içirmeyin (akciğere kaçabilir!).',
        'Erken tanı çok önemlidir; hırıltı ve yüksek ateş varsa aynı gün veteriner hekimi çağırın.'
      ],
      avoid: [
        'İştahsız buzağının ağzına zorla süt veya ilaç dökmeyin.',
        'Ahırı tamamen kapatıp nem ve amonyak biriktirmeyin.'
      ],
      prevention: '2–4. haftada burun içi solunum aşısı, 2–3. ayda solunum karma aşısı, iyi havalandırma ve kuru altlık.',
      vetNote: 'Hızlı/açık ağızlı solunum acildir. Antibiyotik ve ateş düşürücü dozunu yalnızca veteriner belirler.'
    },
    {
      id: 'gobek-iltihabi',
      name: 'Göbek Kordonu İltihabı (Omfaloflebitis)',
      species: ['buzagi', 'oglak'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['göbek şişmesi', 'göbekte akıntı', 'iltihap', 'ateş', 'topallık', 'eklem şişliği', 'halsizlik', 'iştahsızlık'],
      causes: 'Doğum sonrası göbek kordonunun tentürdiyot/iyotla dezenfekte edilmemesi, kirli/ıslak doğum altlığı.',
      firstAid: [
        'Göbek bölgesini elle kontrol edin: sıcak, şiş, ağrılı veya irinli akıntı varsa enfeksiyon başlamış demektir.',
        'Bölgeyi veterinerin önerdiği antiseptik ile temiz tutun ve yavruyu tertemiz kuru altlığa alın.',
        'Eklem şişliği veya topallık başladıysa enfeksiyon kana yayılmış olabilir — hemen veteriner çağırın.'
      ],
      avoid: [
        'Şişliği kendi başınıza sıkmayın veya neşterle açmayın.',
        'Diğer yavruların birbirinin göbeğini emmesine izin vermeyin.'
      ],
      prevention: 'Doğumdan hemen sonra göbek kordonunu %2–7 iyot solüsyonuyla daldırmak ve 24 saat sonra tekrar etmek.',
      vetNote: 'İhmal edilirse karaciğer apsesi, eklem iltihabı ve septisemiye (ölüme) gider.'
    },
    {
      id: 'sap-hastaligi',
      name: 'Şap Hastalığı (FMD / Tabak)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'acil',
      severityLabel: 'ACİL / İhbarı Mecburi',
      notifiable: true,
      zoonosis: false,
      symptoms: ['salya akıntısı', 'ağız yarası', 'dil yarası', 'tırnak yarası', 'topallık', 'yüksek ateş', 'süt azalması', 'şapırtı', 'iştahsızlık'],
      causes: 'Çok bulaşıcı Şap virüsü; hasta hayvan teması, ortak suluk/yemlik, insan ayakkabısı/kıyafeti, nakliye araçları ve rüzgarla bile bulaşır.',
      firstAid: [
        'DERHAL şüpheli hayvanı diğerlerinden ayırın ve ahıra giriş-çıkışları durdurun (dezenfeksiyon ayağı/kireç kullanın).',
        'İhbarı mecburi hastalıktır: İl/İlçe Tarım ve Orman Müdürlüğü’ne ve veteriner hekime hemen haber verin!',
        'Hayvana yumuşak yem (ince ıslatılmış ot/haşlanmış kepek değil, taze yumuşak kaliteli ot ve bol temiz su) sunun.',
        'Ağız ve ayak yaralarının temizliği için veterinerin önerdiği antiseptik yıkamayı yapın.'
      ],
      avoid: [
        'Şüpheli hayvanı kesinlikle pazara götürmeyin, satmayın veya başka sürüye karıştırmayın!',
        'Sütünü pastörize/kaynatmadan buzağı/oğlağa veya insan tüketimine vermeyin.',
        'Ağız yaralarına sirke, tuz veya yakıcı madde sürmeyin.'
      ],
      prevention: 'Düzenli 6 ayda bir Bakanlık Şap aşısı, karantina ve ahır girişi dezenfeksiyonu.',
      vetNote: 'Genç buzağılarda kalp kasına vurarak ani ölümlere yol açabilir (kaplan kalbi). Resmi ihbar zorunludur.'
    },
    {
      id: 'mastitis',
      name: 'Mastitis (Meme İltihabı)',
      species: ['sigir', 'keci'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['meme şişliği', 'memede kızarıklık', 'memede sıcaklık', 'memede sertlik', 'pıhtılı süt', 'kanlı süt', 'süt azalması', 'ateş', 'ağrı'],
      causes: 'Sağım hijyeni eksikliği, kirli/ıslak altlık, sağım makinesi vakum hatası, meme başı yaraları; bakteriler (Staph, Strep, E. coli vb.).',
      firstAid: [
        'Etkilenen meme lobunun sütünü ayrı kaba sağın (yere veya diğer sütlere karıştırmayın!) ve o memeyi sık sık boşaltın.',
        'Şiş ve sıcak memeye veteriner önerene kadar temiz ılık/serin kompres uygulanabilir (ağrıyı hafifletir).',
        'Ateş, iştahsızlık veya sulu/kötü kokulu süt varsa akut/toksik mastitis olabilir — aynı gün veteriner çağırın.',
        'Bu hayvanı her zaman EN SON sağın ve ellerinizi/ekipmanı dezenfekte edin.'
      ],
      avoid: [
        'Mastitisli sütü insan tüketimine, peynire veya buzağı/oğlağa kesinlikle vermeyin.',
        'Rastgele meme içi antibiyotik sıkmayın (antibiyotik kalıntısı ve direnç riski!).'
      ],
      prevention: 'Sağım öncesi temizlik-kurulama, ilk süt kontrolü, sağım sonrası meme daldırma (teat dip), temiz yataklık.',
      vetNote: 'Doğru antibiyotik seçimi ve süt imha süresi için veteriner hekim şarttır.'
    },
    {
      id: 'sut-hummasi',
      name: 'Süt Humması (Hipokalsemi / Doğum Felci)',
      species: ['sigir', 'keci'],
      severity: 'acil',
      severityLabel: 'ACİL — Hemen Veteriner',
      notifiable: false,
      zoonosis: false,
      symptoms: ['ayağa kalkamama', 'yatalak', 'soğuk kulaklar', 'titreme', 'boyun kıvrılması', 'halsizlik', 'doğum sonrası çökme', 'düşük ateş'],
      causes: 'Doğumdan sonraki ilk 24–72 saatte süt üretimi için kanda ani kalsiyum düşüşü (özellikle yaşlı ve yüksek verimli ineklerde/keçilerde).',
      firstAid: [
        'Doğum sonrası yatan, kalkamayan ve kulakları soğuk olan inek/keçi ACİLDİR — hemen veteriner çağırın (damar içi kalsiyum gerekir).',
        'Hayvanı göğsü üzerinde (sternal pozisyonda) tutmaya çalışın; yan yatarsa şişip boğulabilir!',
        'Altına bol kuru saman serin, kaygan betonda kalkmaya çalışıp bacağını kırmasını önleyin.'
      ],
      avoid: [
        'Yutkunma refleksi zayıf hayvana ağızdan zorla sıvı/kalsiyum dökmeyin (akciğere kaçar!).',
        'Kulak çekerek veya sopayla zorla kaldırmaya çalışmayın.'
      ],
      prevention: 'Kuru dönemde (doğuma son 3 hafta) aşırı kalsiyum (fazla yonca) vermemek, dengeli kuru dönem rasyonu ve veteriner önerili geçiş desteği.',
      vetNote: 'Tedavi edilmezse 12–24 saat içinde ölümle sonuçlanabilir; hızlı veteriner müdahalesiyle genelde çok çabuk toparlar.'
    },
    {
      id: 'asidoz',
      name: 'Asidoz (Rumen Asidozu / Yem Çarpması)',
      species: ['sigir', 'keci'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['ishal', 'köpüklü dışkı', 'iştahsızlık', 'topallık', 'geviş getirmeme', 'süt azalması', 'halsizlik', 'diş gıcırdatma', 'şişkinlik'],
      causes: 'Aniden fazla arpa/buğday/kesif yem yemek, yetersiz kaba yem (kuru ot/saman), çok ince öğütülmüş yem, yem çuvalına ulaşmak.',
      firstAid: [
        'Kesif yemi (arpa, süt yemi vb.) hemen kesin; sadece kaliteli uzun kuru ot/saman ve bol temiz su verin.',
        'Hayvan yem çuvalı yedi ise ve bitkinse hiç beklemeden veteriner çağırın (akut asidoz ölümcüldür!).',
        'Geviş getirmeyi ve dışkı kıvamını (gri/ekşi kokulu/köpüklü) takip edin.'
      ],
      avoid: [
        'İştahı açılsın diye şekerli/tahıllı yem veya ekmek vermeyin.',
        'Rastgele aşırı karbonat (soda) veya yağ içirmeyin.'
      ],
      prevention: 'Kesif yemi günde 2–3 öğüne bölmek, önce kaba yem sonra kesif yem vermek, yem değişikliklerini 10–14 günde kademeli yapmak, sağmal inekte sodyum bikarbonat desteği.',
      vetNote: 'Kronik asidoz ileride ayak çürüğü/laminitise ve süt yağında düşüşe yol açar.'
    },
    {
      id: 'siskinlik-timpani',
      name: 'Şişkinlik / Timpani (Gazlı veya Köpüklü Şişme)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'acil',
      severityLabel: 'ACİL — Hemen Veteriner',
      notifiable: false,
      zoonosis: false,
      symptoms: ['karın şişmesi', 'sol açlık çukuru şiş', 'nefes darlığı', 'huzursuzluk', 'tepinme', 'salya akıntısı', 'geviş getirmeme', 'yatıp kalkma'],
      causes: 'Islak/taze yonca-tırfıl, donmuş yem, aşırı tahıl/elma/pancar, boğazda cisim (elma/patates) tıkanması veya yem borusu basısı.',
      firstAid: [
        'Sol açlık çukuru (kaburgaların hemen arkası) davul gibi şişmiş ve hayvan nefes almakta zorlanıyorsa HEMEN veteriner çağırın!',
        'Hayvanı yeme/otlamadan ayırın, ön bacakları arka bacaklarından yüksek olacak şekilde hafif yokuşta tutun.',
        'Ayakta kalabiliyorsa sakin şekilde hafifçe yürütün (gaz çıkışını kolaylaştırır).'
      ],
      avoid: [
        'Kendi başınıza bıçak/trokar ile karın delmeyin (hayatı tehlikeye atar, enfeksiyon ve ölüm riski!).',
        'Tıkanma şüphesi varsa boğazdan hortum veya sopa sokmaya çalışmayın.',
        'Sıvı yağı zorla döküp akciğere kaçırmayın.'
      ],
      prevention: 'Taze yonca/yeşil ota aç karnına bırakmayın; önce kuru ot verin. Elma/pancar/patates gibi yemleri küçük doğrayın.',
      vetNote: 'Dakikalar içinde boğulma yapabilen en acil çiftlik durumlarından biridir.'
    },
    {
      id: 'ketozis',
      name: 'Ketozis (Asetonemi / Doğum Sonrası Enerji Açığı)',
      species: ['sigir', 'keci'],
      severity: 'orta',
      severityLabel: 'Orta–Yüksek',
      notifiable: false,
      zoonosis: false,
      symptoms: ['süt azalması', 'iştahsızlık', 'aseton kokusu', 'tatlımsı nefes kokusu', 'kilo kaybı', 'kuru dışkı', 'halsizlik', 'yalama'],
      causes: 'Doğumdan sonraki ilk 2–6 haftada yüksek süt üretimine rağmen yetersiz enerji alımı; yağlı ineklerde/ikiz gebe keçilerde (gebelik toksemisi) çok riskli.',
      firstAid: [
        'Hayvanın ağzından/sütünden tatlımsı/aseton (oje çıkarıcı) kokusu geliyorsa veteriner çağırın.',
        'En kaliteli, iştah açıcı kuru otu ve temiz suyu önüne koyun; yem değişikliklerini yumuşak yapın.',
        'Özellikle ikiz gebe keçide iştahsızlık ve sendeleme varsa (Gebelik Toksemisi) ACİLDİR — hemen müdahale gerekir!'
      ],
      avoid: [
        'Doğuma yakın ineği/keçiyi aşırı şişmanlatmayın.',
        'İştahsız hayvanı aç bırakıp kilo vermesini beklemeyin.'
      ],
      prevention: 'Doğum öncesi doğru kondisyon, doğum sonrası enerji yoğun ama lifli dengeli rasyon.',
      vetNote: 'Veteriner propilen glikol, dekstroz veya destek tedavisiyle hızla kontrol altına alır.'
    },
    {
      id: 'ayak-curugu',
      name: 'Ayak Çürüğü / Topallık (Pododermatitis & Laminitis)',
      species: ['sigir', 'keci'],
      severity: 'orta',
      severityLabel: 'Orta Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['topallık', 'ayağa basamama', 'tırnak şişliği', 'kötü koku', 'tırnak arası yara', 'süt azalması', 'iştahsızlık'],
      causes: 'Islak, gübreli ve çamurlu zemin, uzun/bakımsız tırnaklar, asidoz (laminitis), taş/tel batması veya Şap hastalığı.',
      firstAid: [
        'Önce hayvanın ağzına da bakın (ağızda yara + ateş varsa Şap olabilir!).',
        'Ayağı güvenli şekilde kaldırıp taş/çivi/yabancı cisim var mı ve tırnak arası kokulu mu kontrol edin.',
        'Ilık temiz su ve veterinerin önerdiği antiseptik/banyo ile temizleyip kuru zemine alın.',
        'Şiddetli topallık veya şişlik varsa veteriner çağırın.'
      ],
      avoid: [
        'Bilmeden derin tırnak kesmeyin (kanatıp enfeksiyonu büyütür).',
        'Ayağı çamurlu/ıslak ortamda bırakmayın.'
      ],
      prevention: 'Kuru altlık, düzenli tırnak bakımı (yılda 1–2 kez), dengeli rasyon (asidoz önlemi) ve gerekirse ayak banyosu.',
      vetNote: 'Topallayan inek yemliğe gidemez, süt verimi ve döl tutması ciddi düşer.'
    },
    {
      id: 'bruselloz',
      name: 'Bruselloz (Yavru Atma / Malta Humması)',
      species: ['sigir', 'keci'],
      severity: 'acil',
      severityLabel: 'ACİL / Zoonoz & İhbarlı',
      notifiable: true,
      zoonosis: true,
      symptoms: ['yavru atma', 'düşük', 'eşin düşmemesi', 'eklem şişliği', 'kısırlık', 'süt azalması', 'vajinal akıntı'],
      causes: 'Brucella bakterisi. Çoğunlukla atık yavru, zarlar, akıntı, çiğ süt ve kontamine yem/suyla bulaşır.',
      firstAid: [
        'Yavru atan inek veya keçiyi HEMEN sürüden ayırın!',
        'Atık yavruya, zarına ve akıntısına ÇIPLAK ELLE ASLA DOKUNMAYIN! (Kalın eldiven ve maske kullanın — insana kolayca bulaşır!)',
        'Bölgeyi dezenfekte edin ve İl/İlçe Tarım ve Orman Müdürlüğü’ne haber verin (resmi laboratuvar testi gerekir).'
      ],
      avoid: [
        'Atık yavruyu köpeklere yedirmeyin (hastalığı yayarlar).',
        'Bu hayvanın çiğ sütünü kesinlikle içmeyin, peynir/yoğurt yapmayın (kaynatmadan tüketilmez!).'
      ],
      prevention: '3–6 aylık dişi buzağılara S-19 ve oğlaklara Rev-1 aşısı; yeni alınan hayvanlarda test/karantina.',
      vetNote: 'İnsanda eklem ağrısı ve dalgalı ateşle seyreden ciddi Malta hummasına yol açar.'
    },
    {
      id: 'enterotoksemi',
      name: 'Enterotoksemi (Çelerme / Aşırı Yeme Hastalığı)',
      species: ['keci', 'oglak', 'buzagi', 'sigir'],
      severity: 'acil',
      severityLabel: 'ACİL — Çok Hızlı',
      notifiable: false,
      zoonosis: false,
      symptoms: ['ani ölüm', 'diş gıcırdatma', 'karın ağrısı', 'kasılma', 'baş geri atma', 'kanlı ishal', 'köpük', 'halsizlik', 'yürüyememe'],
      causes: 'Clostridium perfringens bakterisi toksinleri; genellikle ani yem değişikliği, aşırı tahıl/kesif yem veya hızlı büyüyen obur oğlak/buzağılarda fazla süt.',
      firstAid: [
        'Belirtiler (kasılma, başı geriye atma, acı bağırma, ishal) başladıysa dakikalar/saatler içinde ölüm olabilir — DERHAL veteriner çağırın!',
        'Kesif yemi/aşırı sütü durdurun, diğer hayvanların yemini hemen kontrol edin.',
        'Hayvanı sakin, yumuşak altlıklı bölmeye alın.'
      ],
      avoid: [
        'Hastalığı iyileşecek diye beklemeyin; ilerlediğinde kurtarması çok zordur.'
      ],
      prevention: 'EN ETKİLİ YOL AŞIDIR: Oğlakta 4–6. hafta, buzağıda 2. ayda Clostridial karma aşısı (2 doz primer + düzenli tekrar). Yem değişikliği her zaman kademeli yapılır.',
      vetNote: 'Sürüde en sağlıklı ve iştahlı yavrularda ani ölüm görüldüğünde ilk akla gelen hastalıktır.'
    },
    {
      id: 'lsd-sigir-cicegi',
      name: 'Nodüler Ekzantem / Sığır Çiçeği (LSD)',
      species: ['sigir', 'buzagi'],
      severity: 'acil',
      severityLabel: 'ACİL / İhbarı Mecburi',
      notifiable: true,
      zoonosis: false,
      symptoms: ['deride düğümler', 'ciltte şişlik', 'yüksek ateş', 'göz akıntısı', 'burun akıntısı', 'süt azalması', 'lenf şişmesi', 'iştahsızlık'],
      causes: 'Sivrisinek, karasinek ve kene gibi kan emen haşerelerle taşınan viral hastalık.',
      firstAid: [
        'Şüpheli sığırı sineklerden uzak kapalı/telli bölmeye alın ve diğerlerinden ayırın.',
        'İhbarı mecburi hastalıktır: İl/İlçe Tarım Müdürlüğü’ne ve veteriner hekime hemen bildirin.',
        'Yaralara sinek konmasını önleyin, temiz su ve kaliteli yumuşak yem sağlayın.'
      ],
      avoid: [
        'Düğümleri patlatmayın veya kaşımayın (ikincil bakteri enfeksiyonu ve kurtlanma yapar).'
      ],
      prevention: 'Yıllık LSD (Sığır Çiçeği) aşısı ve ahırda sinek/kene mücadelesi.',
      vetNote: 'Zamanında aşılanmış sürülerde görülme oranı çok düşüktür.'
    },
    {
      id: 'keci-cicegi',
      name: 'Koyun-Keçi Çiçeği',
      species: ['keci', 'oglak'],
      severity: 'acil',
      severityLabel: 'ACİL / İhbarı Mecburi',
      notifiable: true,
      zoonosis: false,
      symptoms: ['deride kabarcık', 'deride yara', 'yüksek ateş', 'göz akıntısı', 'burun akıntısı', 'nefes darlığı', 'iştahsızlık', 'süt azalması'],
      causes: 'Capripox virüsü; hasta hayvan teması, solunum damlacıkları ve ortak eşyalarla hızla yayılır.',
      firstAid: [
        'Belirtili keçi/oğlağı hemen sürüden ayırın.',
        'İhbarı mecburi olduğu için İl/İlçe Tarım Müdürlüğü’ne ve veteriner hekime haber verin.',
        'Göz ve burun akıntısını temiz pamukla silin, sıcak/kuru ve bol havalı ortam sağlayın.'
      ],
      avoid: [
        'Sürüdeki diğer hayvanları pazara çıkarmayın veya ortak meraya göndermeyin.'
      ],
      prevention: 'Düzenli yıllık Çiçek aşısı ve yeni gelen hayvanlara 3 hafta karantina.',
      vetNote: 'Yavru oğlaklarda ölüm oranı yüksek olabilir; erken izolasyon çok önemlidir.'
    },
    {
      id: 'keci-ppr',
      name: 'Koyun-Keçi Vebası (PPR)',
      species: ['keci', 'oglak'],
      severity: 'acil',
      severityLabel: 'ACİL / İhbarı Mecburi',
      notifiable: true,
      zoonosis: false,
      symptoms: ['yüksek ateş', 'ağız yarası', 'kötü kokulu nefes', 'burun akıntısı', 'göz akıntısı', 'ağır ishal', 'öksürük', 'halsizlik'],
      causes: 'PPR virüsü (özellikle keçiler koyunlardan daha ağır geçirir); yakın temas ve damlacık yoluyla hızla bulaşır.',
      firstAid: [
        'DERHAL izolasyon uygulayın ve İl/İlçe Tarım Müdürlüğü ile veteriner hekimi arayın.',
        'Susuzluğu önlemek için temiz su ve veteriner destekli elektrolit sağlayın.',
        'Ağız yaraları nedeniyle yumuşak, kaliteli yem verin.'
      ],
      avoid: [
        'Hasta hayvanla aynı suluk/yemliği kullandırmayın.',
        'Resmi ihbarı geciktirmeyin.'
      ],
      prevention: 'Oğlaklarda 3. ayda PPR aşısı ve karantina kuralları.',
      vetNote: 'Keçi yetiştiriciliğinin en tehlikeli bulaşıcı hastalıklarından biridir.'
    },
    {
      id: 'agalaksi',
      name: 'Bulaşıcı Agalaksi (Süt Kesen Hastalığı)',
      species: ['keci', 'oglak'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['süt kesilmesi', 'süt azalması', 'meme şişliği', 'memede sertlik', 'eklem şişliği', 'topallık', 'gözde bulanıklık', 'ateş'],
      causes: 'Mycoplasma agalactiae; sağımcı elleri, sağım kabı, süt emme ve hasta hayvan temasıyla bulaşır.',
      firstAid: [
        'Hasta keçiyi sağlıklı olandan hemen ayırın ve EN SON sağın.',
        'Gözde bulanıklık veya eklem şişliği de varsa büyük olasılıkla agalaksidir — veteriner hekim çağırın.',
        'Yavru oğlakların hasta anneden enfekte sütü içmesini engelleyin (temiz/pastörize süt veya mama desteği).'
      ],
      avoid: [
        'Aynı elle hasta keçiden sonra sağlam keçiyi sağmayın.'
      ],
      prevention: 'Yıllık Agalaksi aşısı ve sağım hijyeni.',
      vetNote: 'Tedavi gecikirse süt verimi o laktasyonda tamamen bitebilir ve körlük kalıcı olabilir.'
    },
    {
      id: 'beyaz-kas',
      name: 'Beyaz Kas Hastalığı (Selenyum / E Vitamini Eksikliği)',
      species: ['oglak', 'buzagi'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['ayağa kalkamama', 'arka ayak felci', 'halsizlik', 'titreme', 'yutkunamama', 'emememe', 'hızlı nefes', 'kamburluk'],
      causes: 'Gebelikte ve emzirme döneminde toprakta/yemde selenyum ve E vitamini yetersizliği. Özellikle 1–8 haftalık oğlaklarda çok sık görülür!',
      firstAid: [
        'Ayağa kalkamayan ama gözleri canlı bakan, ateşi normal oğlak/buzağıda ilk akla gelen durumdur — veteriner çağırın.',
        'Yavruyu yumuşak, sıcak ve kuru altlık üzerine alın; başını yüksekte tutun.',
        'Annesinin sütünü emebiliyorsa destekleyin; yutkunamıyorsa zorla süt vermeyin!'
      ],
      avoid: [
        'Selenyum zehirlenmeye yol açabileceği için kafanıza göre yüksek doz selenyum enjekte etmeyin!'
      ],
      prevention: 'Doğru vitamin-mineral yalama taşı kullanımı ve veteriner planıyla gebelik sonu/doğum sonrası koruyucu selenyum + E vitamini desteği.',
      vetNote: 'Veteriner tarafından doğru doz verildiğinde çok hızlı iyileşme görülür; kalp kasına vurmuşsa acildir.'
    },
    {
      id: 'listeriosis',
      name: 'Listeriosis (Dönme Hastalığı — Bozuk Silaj Riski!)',
      species: ['keci', 'sigir'],
      severity: 'acil',
      severityLabel: 'ACİL — Hemen Veteriner',
      notifiable: false,
      zoonosis: true,
      symptoms: ['daire çizme', 'dönme', 'baş eğikliği', 'yüz felci', 'kulak düşmesi', 'ağızdan salya', 'yutkunamama', 'yavru atma', 'körlük'],
      causes: 'Bozulmuş, küflü, toprak karışmış veya iyi sıkıştırılmamış SİLAJ! (Keçiler bozuk silaja ineklerden bile daha hassastır.)',
      firstAid: [
        'Küflü veya kötü kokulu silajı DERHAL rasyondan çıkarın!',
        'Kendi etrafında dönen, başı yana eğik veya yüzünün bir tarafı felçli hayvan için hemen veteriner çağırın.',
        'Hayvanı çukura/engele düşmeyeceği güvenli bir bölmeye alın ve yutkunma güçlüğü varsa zorla sıvı vermeyin.'
      ],
      avoid: [
        'Küflü, beyazlamış, ısınmış veya çürümüş silajı "birazını yesin" diyerek asla vermeyin.',
        'Çiğ sütten ürünleri tüketmeyin (zoonoz riski vardır!).'
      ],
      prevention: 'Silajı havasız ve temiz depolamak; keçilere sadece tertemiz, taze açılmış, kokusuz silaj vermek (şüphe varsa hiç vermeyip kuru ot vermek).',
      vetNote: 'Erken müdahalede şans artar; geç kalındığında ölümcüldür.'
    },
    {
      id: 'ic-parazit',
      name: 'İç Parazitler (Mide-Bağırsak Kurtları & Kelebek)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'orta',
      severityLabel: 'Orta Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['kilo kaybı', 'zayıflama', 'tüy kabarması', 'ishal', 'çene altı şişliği', 'kansızlık', 'soluk göz kapağı', 'süt azalması', 'iştahsızlık'],
      causes: 'Nemli/sulak meralar, düzenli parazit mücadelesi yapılmaması, kalabalık ve kirli ahır ortamı.',
      firstAid: [
        'Alt göz kapağının içine bakın: pembe/kırmızı yerine soluk beyazımsı ise ağır kansızlık (parazit) şüphesi yüksektir.',
        'Özellikle çene altında yumuşak şişlik (şişe çene) varsa veteriner hekime dışkı kontrolü ve ilaç planlaması için başvurun.',
        'Destekleyici kaliteli yem ve temiz su sağlayın.'
      ],
      avoid: [
        'Her yıl hep aynı etken maddeyi veya yetersiz dozu kullanmayın (ilaç direnci oluşur!).',
        'Koyun/sığır ilacını kafanıza göre keçiye vermeyin.'
      ],
      prevention: 'Bahar ve güz düzenli iç-dış parazit kontrolü, sulak/sümüklü böcekli mera saatlerine dikkat.',
      vetNote: 'Bazı parazit ilaçlarında süt ve et arınma süresine mutlaka uyulmalıdır.'
    },
    {
      id: 'dis-parazit',
      name: 'Dış Parazitler (Kene, Bit, Uyuz, Sinek)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'orta',
      severityLabel: 'Orta Öncelik',
      notifiable: false,
      zoonosis: true,
      symptoms: ['kaşıntı', 'tüy dökülmesi', 'kabuklanma', 'kene', 'huzursuzluk', 'kilo kaybı', 'deride kızarıklık', 'süt azalması'],
      causes: 'Ahır çatlakları, sıcak/nemli dönem, mera teması ve yeni gelen hayvanlar.',
      firstAid: [
        'Keneleri ÇIPLAK ELLE ezmeyin veya koparmayın (KKKA gibi insana bulaşabilen hastalık riski!).',
        'Yoğun kaşıntı/tüy dökülmesi varsa veterinerin önereceği uygun dış parazit ilacını (banyo/sırta dökme/enjeksiyon) uygulayın.',
        'Ahır duvar çatlaklarını ve yataklıkları temizleyip ilaçlatın.'
      ],
      avoid: [
        'Buzağı veya oğlaklara yetişkin dozu/ağır tarım ilacı (böcek zehri!) ASLA sürmeyin — zehirlenme yapar!'
      ],
      prevention: 'Düzenli ahır temizliği, sezon öncesi koruyucu uygulama ve yeni hayvan karantinası.',
      vetNote: 'Keneler ayrıca hayvanlarda kan parazitlerini (Theileriosis/Babesiosis - sarılık/kan işeme) taşır.'
    },
    {
      id: 'kuduz',
      name: 'Kuduz (Rabies)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'acil',
      severityLabel: 'ACİL / Zoonoz & İhbarlı',
      notifiable: true,
      zoonosis: true,
      symptoms: ['saldırganlık', 'davranış değişikliği', 'böğürme', 'salya akıntısı', 'yutkunamama', 'felç', 'sendeleme', 'korkusuzluk'],
      causes: 'Kuduz virüsü; hasta tilki, kurt, çakal, köpek veya kedi ısırığı ile bulaşır.',
      firstAid: [
        'HAYVANA KESİNLİKLE YAKLAŞMAYIN VE AĞZINA ELİNİZİ SOKMAYIN! ("Boğazına bir şey takıldı" sanılarak en çok insan bulaşması böyle olur!)',
        'Hayvanı güvenli, kapalı bir yerde uzaktan izole edin.',
        'HEMEN İl/İlçe Tarım Müdürlüğü, veteriner hekim ve gerekirse 112/sağlık kuruluşunu bilgilendirin.'
      ],
      avoid: [
        'Salya akıtan ve yutkunamayan hayvanın ağzına eldivensiz el sokmayın.',
        'Isırık teması olduysa vakit kaybetmeden bol sabunlu suyla 15 dakika yıkayıp en yakın sağlık kuruluşuna gidin!'
      ],
      prevention: 'Sürüye yılda 1 kez düzenli Kuduz aşısı yaptırmak.',
      vetNote: 'Belirtiler ortaya çıktıktan sonra tedavisi yoktur; %100 ölümcüldür. Korunma sadece aşıyladır.'
    },
    {
      id: 'hipotermi',
      name: 'Üşüme / Hipotermi & Şeker Düşmesi (Yeni Doğan)',
      species: ['oglak', 'buzagi'],
      severity: 'acil',
      severityLabel: 'ACİL — İlk Saatler',
      notifiable: false,
      zoonosis: false,
      symptoms: ['titreme', 'soğuk vücut', 'soğuk ağız', 'halsizlik', 'emememe', 'ayağa kalkamama', 'inleme'],
      causes: 'Soğuk/nemli doğum ortamı, ıslak kalan yavru, ilk 2 saatte yeterli ağız sütü (enerji) alamama.',
      firstAid: [
        'Yavruyu hemen kurulayın (havlu/kuru bez) ve cereyansız ılık ortama alın.',
        'Ağzının içi soğuk ve ateşi <37.5 °C ise kademeli ısıtın (sıcak su torbası havluya sarılı, ısıtma lambası — yakmadan!).',
        'Yutkunma refleksi varsa ılık ağız sütü (kolostrum) içirin; yutkunamıyorsa veteriner çağırın (glikoz desteği veya sonda gerekir).'
      ],
      avoid: [
        'Soğuk haldeki yavruya zorla süt dökmeyin veya aşırı sıcak sobaya yaslamayın.'
      ],
      prevention: 'Kış doğumlarında kuru/sıcak doğum locası, hemen kurulama ve ilk 2 saatte kolostrum.',
      vetNote: 'Özellikle küçük oğlaklarda doğum sonrası ilk 48 saat en kritik dönemdir.'
    },
    {
      id: 'goz-iltihabi',
      name: 'Göz İltihabı (Pembe Göz / Keratokonjonktivit)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'orta',
      severityLabel: 'Orta Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['göz akıntısı', 'gözde sulanma', 'gözde kızarıklık', 'gözde bulanıklık', 'ışığa hassasiyet', 'göz kısma', 'körlük'],
      causes: 'Toz, amonyak, saman/çöp kaçması, sinekler, Moraxella bakterisi (ineklerde), Chlamydia/Mycoplasma (keçilerde).',
      firstAid: [
        'Gözde yabancı cisim (kılçık/saman parçası) var mı nazikçe bakın.',
        'Steril serum fizyolojik (eczane tuzlu suyu) ile temiz gazlı bez kullanarak dıştan içe nazikçe silin.',
        'Hayvanı doğrudan güneş ve rüzgardan korunan gölge/loş bölmeye alın.',
        'Gözde beyaz leke/bulanıklık varsa vakit kaybetmeden veteriner hekime gösterin.'
      ],
      avoid: [
        'Gözün içine şeker tozu, tütün, süt veya limon gibi halk uygulamaları ASLA dökmeyin!'
      ],
      prevention: 'Sinek mücadelesi, tozsuz/iyi havalandırılan ahır ve temiz yemlikler.',
      vetNote: 'Keçilerde göz bulanıklığına süt kesilmesi/topallık eşlik ediyorsa Agalaksi düşünülmelidir.'
    },
    {
      id: 'es-dusmemesi',
      name: 'Doğum Sonrası Eşin Düşmemesi (Retensiyo)',
      species: ['sigir', 'keci'],
      severity: 'yuksek',
      severityLabel: 'Yüksek Öncelik',
      notifiable: false,
      zoonosis: false,
      symptoms: ['eşin düşmemesi', 'vulvadan sarkan zar', 'kötü koku', 'ateş', 'iştahsızlık', 'süt azalması', 'akıntı'],
      causes: 'Zor doğum, ikizlik, erken doğum, selenyum/E vitamini eksikliği, süt humması veya Bruselloz gibi enfeksiyonlar.',
      firstAid: [
        'İnekte 12–24 saat, keçide 6–12 saat içinde eş (plasenta) düşmediyse veteriner hekime haber verin.',
        'Arka bölgeyi temiz ve kuru tutun; ateşi ölçün (>39.5 °C ise rahim iltihabı riski yüksektir).',
        'Bruselloz şüphesine karşı eldiven kullanmadan dokunmayın!'
      ],
      avoid: [
        'Sarkan eşi ELLE ÇEKİP KOPARMAYA veya ucuna taş/ağırlık bağlamaya ASLA ÇALIŞMAYIN (ciddi kanama ve rahim hasarı yapar!).'
      ],
      prevention: 'Kuru dönem mineral/selenyum dengesi, hijyenik doğum ortamı ve Brusella aşısı.',
      vetNote: 'İhmal edilirse rahim iltihabı (metritis), kısırlık ve zehirlenmeye yol açabilir.'
    },
    {
      id: 'idrar-tasi',
      name: 'İdrar Yolu Taşı (Ürolitiazis — Erkek Oğlaklarda)',
      species: ['oglak', 'keci'],
      severity: 'acil',
      severityLabel: 'ACİL — Hemen Veteriner',
      notifiable: false,
      zoonosis: false,
      symptoms: ['idrar yapamama', 'ıkınma', 'huzursuzluk', 'acı bağırma', 'kuyruk sallama', 'karın ağrısı', 'damla damla idrar', 'iştahsızlık'],
      causes: 'Erkek oğlak/tekelerde aşırı tahıl/kesif yem (yüksek fosfor, düşük kalsiyum) ve YETERSİZ SU tüketimi.',
      firstAid: [
        'Erkek oğlak sürekli ıkınıyor ama idrar çıkmıyorsa (veya sadece damlıyorsa) MESANE PATLAMA RİSKİ vardır — ACİL veteriner çağırın!',
        'Kesif yemi kesin, taze ılık su tüketimini artırmaya çalışın.'
      ],
      avoid: [
        'Kendi başınıza idrar söktürücü vermeyin (tıkanık idrar yolunda mesaneyi patlatır!).',
        'Bekleyip "yarın geçer" demeyin.'
      ],
      prevention: 'Bol temiz/ılık su (kışın soğuk sudan kaçının), aşırı kesif yemden kaçınma ve dengeli kalsiyum:fosfor (2:1) oranı.',
      vetNote: 'Dişilerde nadirdir; özellikle erken enenmiş veya yoğun beslenen erkek oğlaklarda sık ve çok acildir.'
    },
    {
      id: 'sarbon',
      name: 'Şarbon (Antraks)',
      species: ['sigir', 'buzagi', 'keci', 'oglak'],
      severity: 'acil',
      severityLabel: 'ACİL / Zoonoz & İhbarlı',
      notifiable: true,
      zoonosis: true,
      symptoms: ['ani ölüm', 'burundan kan', 'makattan kan', 'pıhtılaşmayan kan', 'yüksek ateş', 'şişkinlik', 'titreme', 'nefes darlığı'],
      causes: 'Bacillus anthracis sporları (toprakta on yıllarca canlı kalabilir); genellikle enfekte mera toprağı ve otlarla alınır.',
      firstAid: [
        'Aniden ölen ve ağız/burun/makattan koyu, pıhtılaşmayan kan gelen hayvana ASLA DOKUNMAYIN VE KESİNLİKLE AÇMAYIN (OTOPSİ YAPMAYIN)!',
        'Üstünü örtüp diğer hayvanları ve insanları uzak tutun; derhal İl/İlçe Tarım ve Orman Müdürlüğü’ne haber verin.'
      ],
      avoid: [
        'Hayvanı KESMEYİN, yüzmeyin, etini/derisini kullanmayın — hava ile temas eden sporlar tüm toprağı ve insanları enfekte eder!'
      ],
      prevention: 'Riskli/endemik bölgelerde İl/İlçe Tarım programıyla yıllık Şarbon aşısı.',
      vetNote: 'Çok tehlikeli zoonozdur; en küçük şüphede bile resmi bildirim hayat kurtarır.'
    }
  ];

  // Buzağı ve oğlak günlük süt referans tabloları (Kullanıcıya görsel rehber)
  const CALF_MILK_TABLE = [
    { ageLabel: '0–3. Gün (Ağız Sütü)', days: '0–3', milk: '4–6 L/gün (ilk 2 saatte ≥2 L)', meals: '3–4 öğün', starter: 'Yok', water: '3. günden sonra ılık su' },
    { ageLabel: '1. Hafta (4–7. Gün)', days: '4–7', milk: '4–4.5 L/gün (~%10 ağırlık)', meals: '2–3 öğün', starter: 'Avuç içi tanıtım', water: 'Temiz, ılık (serbest)' },
    { ageLabel: '2. Hafta (8–14. Gün)', days: '8–14', milk: '4.5–5 L/gün', meals: '2 öğün', starter: '50–150 g/gün', water: 'Serbest' },
    { ageLabel: '3–4. Hafta (15–28. Gün)', days: '15–28', milk: '5–6 L/gün', meals: '2 öğün', starter: '200–450 g/gün + ince ot', water: 'Serbest' },
    { ageLabel: '5–6. Hafta (29–42. Gün)', days: '29–42', milk: '5–6 L/gün', meals: '2 öğün', starter: '500–850 g/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '7–8. Hafta (43–56. Gün)', days: '43–56', milk: '4 L/gün (azaltmaya geçiş)', meals: '2 öğün (2L + 2L)', starter: '1.0–1.5 kg/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '9–10. Hafta (57–70. Gün)', days: '57–70', milk: '2 L/gün (sütten kesim)', meals: '1–2 öğün', starter: '1.5–2.0 kg/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '70+ Gün (Kesilmiş)', days: '70+', milk: '0 L (Kesildi)', meals: '—', starter: '1.8–2.5 kg/gün + kuru ot', water: 'Bol temiz su' }
  ];

  const KID_MILK_TABLE = [
    { ageLabel: '0–3. Gün (Ağız Sütü)', days: '0–3', milk: '0.45–0.60 L (450–600 ml)', meals: '4–5 öğün', starter: 'Yok', water: '—' },
    { ageLabel: '1–2. Hafta (4–14. Gün)', days: '4–14', milk: '0.60–0.80 L (600–800 ml)', meals: '3 öğün', starter: 'Tanıtım (2. hafta)', water: 'Temiz ılık su' },
    { ageLabel: '3–4. Hafta (15–28. Gün)', days: '15–28', milk: '0.80–1.00 L (800–1000 ml)', meals: '2–3 öğün', starter: '50–120 g/gün + ince ot', water: 'Serbest' },
    { ageLabel: '5–6. Hafta (29–42. Gün)', days: '29–42', milk: '0.90–1.10 L (900–1100 ml)', meals: '2 öğün', starter: '150–250 g/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '7–8. Hafta (43–56. Gün)', days: '43–56', milk: '0.70–0.80 L (700–800 ml)', meals: '2 öğün', starter: '250–350 g/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '9–10. Hafta (57–70. Gün)', days: '57–70', milk: '0.40–0.50 L (400–500 ml)', meals: '1–2 öğün', starter: '300–400 g/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '11–12. Hafta (71–84. Gün)', days: '71–84', milk: '0.20–0.30 L (200–300 ml)', meals: '1 öğün', starter: '350–450 g/gün + kuru ot', water: 'Serbest' },
    { ageLabel: '85+ Gün (Kesilmiş)', days: '85+', milk: '0 L (Kesildi)', meals: '—', starter: '400–500 g/gün + kuru ot', water: 'Bol temiz su' }
  ];

  // Bakım rehberi ipuçları
  const CARE_GUIDE_CARDS = [
    {
      title: 'Buzağı Bakım Kuralları',
      icon: '🐮',
      items: [
        'Sütü her zaman 37–39 °C sıcaklıkta verin; soğuk süt ishal ve sindirim bozukluğu yapar.',
        'İlk 2 saat içinde en az 2 L kaliteli ağız sütü (kolostrum) hayat kurtarır.',
        'Biberon ve kovaları her öğünden sonra sıcak su + deterjanla yıkayıp ters çevirerek kurutun.',
        'Buzağının önünde 4. günden itibaren taze su ve buzağı başlangıç yemi olsun.',
        'Mısır silajı genellikle 3. aydan itibaren az miktarda ve kademeli başlatılır.'
      ]
    },
    {
      title: 'Yetişkin İnek Bakımı & Rasyon',
      icon: '🐄',
      items: [
        'Önce kaba yem (kuru ot/silaj), sonra kesif yem verin; tek öğünde 3–3.5 kg’dan fazla kesif yem vermeyin.',
        'Sağmal inek her 1 L süt için yaklaşık 3–4 L ek su içer (günde 85–110 L!).',
        'Yem değişikliklerini mutlaka 10–14 gün içinde kademeli yapın.',
        'Simental ve Montofon inekler temiz, kuru ve kaymayan zeminde daha verimli ve sağlıklı olur.',
        'Kuru dönemde doğuma son 3 hafta yonca/yüksek kalsiyumu azaltarak süt humması riskini düşürün.'
      ]
    },
    {
      title: 'Keçi & Oğlak Bakımı',
      icon: '🐐',
      items: [
        'Keçiler silajdaki küfe ve bozulmaya karşı çok hassastır (Listeriosis riski!). Küflü silaj asla vermeyin.',
        'Yemlikleri yerden yüksek tutun; keçiler yere dökülen/kirlenen yemi yemez.',
        'Oğlaklar özellikle ilk 48 saat üşümeye (hipotermi) çok yatkındır; kuru ve rüzgarsız bölme şarttır.',
        'Erkek oğlaklarda idrar taşı riskine karşı bol ılık su sağlayın ve aşırı tahıl vermeyin.',
        'Keçilere koyun/sığır ilacını kafanıza göre vermeyin; doz ve etken madde veterinerce belirlenir.'
      ]
    },
    {
      title: 'Aşı & İlaç Güvenlik Kuralları',
      icon: '💉',
      items: [
        'Aşılar soğuk zincirde (+2 / +8 °C) saklanmalıdır; güneş görmüş veya donmuş aşı işe yaramaz.',
        'Hasta, ateşli veya aşırı stresli hayvana aşı yapılmaz; önce iyileşmesi beklenir.',
        'Brusella, Şap, LSD, Çiçek, PPR ve Kuduz gibi programlı aşılar için İl/İlçe Tarım takvimini takip edin.',
        'Antibiyotik/ilaç kullanıldıktan sonra süt ve et arınma sürelerine mutlaka uyun.',
        'Tüm aşı ve tedavileri tarih, doz ve hayvan adıyla kayıt altına alın.'
      ]
    }
  ];

  window.AHIR_DATA = {
    getDefaultAnimals,
    VACCINE_CATALOG,
    DAILY_CARE_TASKS,
    DISEASES,
    CALF_MILK_TABLE,
    KID_MILK_TABLE,
    CARE_GUIDE_CARDS
  };
})();
