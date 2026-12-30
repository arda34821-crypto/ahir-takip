// Ahır Takip Asistanı — Ana Uygulama Mantığı
(function () {
  const DATA = window.AHIR_DATA;
  const STORAGE_KEY = 'ahir_takip_state_v1';

  // ---------------- YARDIMCI FONKSİYONLAR ----------------
  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISO(iso) {
    if (!iso) return new Date();
    return new Date(`${iso}T12:00:00`);
  }

  function addDaysISO(iso, days) {
    const d = parseISO(iso);
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function diffDays(fromISO, toISO) {
    const a = parseISO(fromISO);
    const b = parseISO(toISO);
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function formatDateTR(iso) {
    if (!iso) return '—';
    const d = parseISO(iso);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatAge(birthISO) {
    const days = Math.max(0, diffDays(birthISO, todayISO()));
    if (days < 14) return `${days} günlük`;
    if (days < 90) {
      const weeks = Math.floor(days / 7);
      const rem = days % 7;
      return `${days} gün (${weeks} hf${rem ? ` ${rem} g` : ''})`;
    }
    if (days < 365) {
      const months = Math.floor(days / 30);
      return `${months} aylık (${days} g)`;
    }
    const years = Math.floor(days / 365);
    const remMonths = Math.floor((days % 365) / 30);
    return remMonths > 0 ? `${years} yaş ${remMonths} ay` : `${years} yaşında`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function trFold(str) {
    return String(str ?? '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i')
      .replace(/İ/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a')
      .replace(/î/g, 'i')
      .replace(/û/g, 'u')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function fmt(num, digits = 1) {
    if (Number.isNaN(num) || num === null || num === undefined) return '0';
    return Number(num).toLocaleString('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: digits
    });
  }

  function showToast(msg) {
    const wrap = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    } catch (_) {
      // Sessiz geç
    }
  }

  function statusLabel(status) {
    const map = {
      sagmal: 'Sağmal',
      emziren: 'Emziren',
      gebe: 'Gebe / Kuru',
      kuru: 'Kuru Dönem',
      buyume: 'Büyüme'
    };
    return map[status] || status;
  }

  function animalEmoji(a) {
    if (a.species === 'keci') return a.stage === 'yavru' ? '🐐' : '🐐';
    if (a.stage === 'yavru') return '🐮';
    return '🐄';
  }

  // ---------------- DURUM YÖNETİMİ (localStorage) ----------------
  function createDefaultState() {
    const t = todayISO();
    return {
      animals: DATA.getDefaultAnimals(),
      // key -> { doneDate, note }
      vaccineRecords: {
        // Gerçekçi örnek: Papatya ve Bozkurt'un bazı erken kayıtları boş/hazır; Sütlü & Sarı Kız'ın eski kayıtlarını ekleyelim ki takvim canlı görünsün
        'mon-inek-1__sigir-sap__yetiskin': { doneDate: addDaysISO(t, -175), note: 'Sonbahar Şap kampanyasında yapıldı.' },
        'sim-inek-1__sigir-sap__yetiskin': { doneDate: addDaysISO(t, -182), note: 'Bakanlık kampanyası (6 ay doldu, tekrar zamanı!).' },
        'sim-inek-1__sigir-karma__yetiskin': { doneDate: addDaysISO(t, -290), note: 'Yıllık karma aşı.' },
        'mon-inek-2__sigir-karma__yetiskin': { doneDate: addDaysISO(t, -120), note: 'Yıllık karma aşı.' },
        'keci-1__keci-enterotoksemi__yetiskin': { doneDate: addDaysISO(t, -168), note: '6 aylık enterotoksemi tekrarı yaklaşıyor.' },
        'keci-2__keci-cicek__yetiskin': { doneDate: addDaysISO(t, -210), note: 'Çiçek aşısı uygulandı.' }
      },
      // YYYY-MM-DD -> [taskId, ...]
      dailyCare: {},
      reminderWindowDays: 14,
      notificationsEnabled: false,
      lastNotifiedDate: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.animals)) return createDefaultState();
      return Object.assign(createDefaultState(), parsed);
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();
  let currentTab = 'dashboard';
  let animalFilter = 'all';
  let animalSearchQuery = '';
  let vaccineStatusFilter = 'all';
  let vaccineAnimalFilter = 'all';
  let diseaseSpeciesFilter = 'all';
  let diseaseQuery = '';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      showToast('Uyarı: Tarayıcı depolama alanı dolu olabilir.');
    }
  }

  // ---------------- BESLENME & SÜT HESAPLAMA MOTORU ----------------
  function calcCalfNutrition(ageDays, weightKg) {
    const w = Math.max(25, Number(weightKg) || 45);
    let milkL = 0;
    let meals = 2;
    let phase = '';
    let starterKg = 0;
    let hayKg = 0;
    let waterL = 0;
    let note = '';

    if (ageDays <= 3) {
      milkL = Math.max(4, Math.min(6, w * 0.11));
      meals = 4;
      phase = 'Kolostrum (Ağız Sütü)';
      waterL = ageDays >= 3 ? 1.5 : 0;
      note = 'İlk 2 saatte en az 2 L kaliteli ağız sütü içirilmeli (38 °C).';
    } else if (ageDays <= 14) {
      milkL = Math.max(4, Math.min(5.5, w * 0.10));
      meals = ageDays <= 7 ? 3 : 2;
      phase = 'Başlangıç (1–2. hafta)';
      starterKg = 0.1;
      hayKg = 0.1;
      waterL = 2.5;
      note = 'Taze ılık su ve az miktarda buzağı başlangıç yemi önünde olsun.';
    } else if (ageDays <= 42) {
      milkL = Math.max(5, Math.min(6.5, w * 0.095));
      meals = 2;
      phase = 'Gelişme (3–6. hafta)';
      starterKg = ageDays <= 28 ? 0.35 : 0.7;
      hayKg = ageDays <= 28 ? 0.25 : 0.45;
      waterL = 4.5;
      note = 'Süt 37–39 °C olmalı; başlangıç yemi ve ince kuru ot günlük tazelenir.';
    } else if (ageDays <= 56) {
      milkL = 4.0;
      meals = 2;
      phase = 'Kademeli Azaltma (7–8. hafta)';
      starterKg = 1.2;
      hayKg = 0.7;
      waterL = 7;
      note = 'Sütten kesime hazırlık: başlangıç yemi tüketimi artmalıdır.';
    } else if (ageDays <= 70) {
      milkL = 2.0;
      meals = 1;
      phase = 'Sütten Kesim (9–10. hafta)';
      starterKg = 1.75;
      hayKg = 1.0;
      waterL = 10;
      note = 'Arka arkaya 3 gün ≥1.5 kg başlangıç yemi yiyorsa kesime hazırdır.';
    } else {
      milkL = 0;
      meals = 0;
      phase = 'Sütten Kesilmiş (Büyütme)';
      starterKg = Math.min(3.0, Math.max(1.8, w * 0.02));
      hayKg = Math.min(3.5, Math.max(1.2, w * 0.018));
      waterL = Math.max(14, w * 0.12);
      note = '3. aydan itibaren az miktarda kaliteli mısır silajına kademeli geçilebilir.';
    }

    return {
      milkL: Math.round(milkL * 10) / 10,
      meals,
      perMealL: meals > 0 ? Math.round((milkL / meals) * 100) / 100 : 0,
      phase,
      starterKg: Math.round(starterKg * 100) / 100,
      hayKg: Math.round(hayKg * 100) / 100,
      waterL: Math.round(waterL * 10) / 10,
      note
    };
  }

  function calcKidNutrition(ageDays, weightKg) {
    const w = Math.max(2, Number(weightKg) || 4);
    let milkL = 0;
    let meals = 2;
    let phase = '';
    let starterG = 0;
    let hayG = 0;
    let waterL = 0;
    let note = '';

    if (ageDays <= 3) {
      milkL = Math.max(0.45, Math.min(0.65, w * 0.14));
      meals = 4;
      phase = 'Kolostrum (Ağız Sütü)';
      note = 'İlk 1–2 saatte 100–200 ml ılık ağız sütü; soğuktan koruyun!';
    } else if (ageDays <= 14) {
      milkL = Math.max(0.6, Math.min(0.85, w * 0.13));
      meals = 3;
      phase = 'Erken Emme (1–2. hafta)';
      starterG = 30;
      hayG = 40;
      waterL = 0.5;
      note = 'Günde 3 öğün anne sütü; 2. haftada ince kuru ot tanıtın.';
    } else if (ageDays <= 28) {
      milkL = Math.max(0.8, Math.min(1.05, w * 0.13));
      meals = 3;
      phase = 'Hızlı Büyüme (3–4. hafta)';
      starterG = 90;
      hayG = 120;
      waterL = 0.9;
      note = 'Temiz ılık su ve oğlak başlangıç yemi önünde olmalı.';
    } else if (ageDays <= 42) {
      milkL = Math.max(0.9, Math.min(1.15, w * 0.11));
      meals = 2;
      phase = 'Gelişme (5–6. hafta)';
      starterG = 200;
      hayG = 200;
      waterL = 1.4;
      note = 'Anne sütünü veya biberon sütünü (38–39 °C) düzenli izleyin.';
    } else if (ageDays <= 56) {
      milkL = 0.75;
      meals = 2;
      phase = 'Azaltma (7–8. hafta)';
      starterG = 300;
      hayG = 280;
      waterL = 2.0;
      note = 'Kuru ot ve başlangıç yemi tüketimi artırılarak kesime hazırlanır.';
    } else if (ageDays <= 70) {
      milkL = 0.45;
      meals = 1;
      phase = 'Kesime Hazırlık (9–10. hafta)';
      starterG = 350;
      hayG = 340;
      waterL = 2.5;
      note = 'Aşırı tahıl vermeyin (erkek oğlaklarda idrar taşı riski!).';
    } else if (ageDays <= 84) {
      milkL = 0.25;
      meals = 1;
      phase = 'Son Kesim Haftası (11–12. hafta)';
      starterG = 400;
      hayG = 400;
      waterL = 3.0;
      note = '10–12 kg ve günde ≥200 g yem tüketimine ulaşınca kesilir.';
    } else {
      milkL = 0;
      meals = 0;
      phase = 'Sütten Kesilmiş (Oğlak Büyütme)';
      starterG = 450;
      hayG = 550;
      waterL = 3.8;
      note = 'Bol temiz su ve kaliteli kuru ot; yalama taşı serbest.';
    }

    return {
      milkL: Math.round(milkL * 100) / 100,
      milkMl: Math.round(milkL * 1000),
      meals,
      perMealMl: meals > 0 ? Math.round((milkL * 1000) / meals) : 0,
      phase,
      starterG,
      hayG,
      waterL: Math.round(waterL * 10) / 10,
      note
    };
  }

  function calcCowRation(weightKg, status, milkYieldL) {
    const w = Math.max(350, Number(weightKg) || 560);
    const yieldL = Math.max(0, Number(milkYieldL) || 0);
    const isDry = status === 'gebe' || status === 'kuru';

    if (isDry) {
      const silageKg = Math.round((w * 0.018) * 10) / 10; // ~10 kg
      const hayKg = Math.round((w * 0.0115) * 10) / 10;   // ~6.5 kg
      const strawKg = Math.round((w * 0.006) * 10) / 10;  // ~3.5 kg
      const concKg = status === 'gebe' ? 2.0 : 1.2;
      const waterL = Math.round(w * 0.085);
      return {
        label: status === 'gebe' ? 'Gebe / Kuru Dönem' : 'Kuru Dönem',
        silageKg,
        hayKg,
        strawKg,
        concKg,
        sodaG: 0,
        mineralG: 80,
        waterL,
        note: 'Doğuma son 3 hafta aşırı yağlanmayı ve fazla yonca (yüksek kalsiyum) vermeyi önleyin.'
      };
    }

    // Sağmal inek (pratik yaş madde çiftlik rasyonu)
    const silageKg = Math.round(Math.min(28, Math.max(15, w * 0.024 + yieldL * 0.32)) * 10) / 10;
    const hayKg = Math.round(Math.min(7, Math.max(3.8, w * 0.007 + yieldL * 0.05)) * 10) / 10;
    const strawKg = Math.round(Math.min(3, Math.max(1.5, w * 0.0033)) * 10) / 10;
    const concKg = Math.round(Math.min(13, Math.max(2.5, 1.2 + yieldL / 2.9)) * 10) / 10;
    const sodaG = concKg >= 5 ? 120 : 60;
    const mineralG = 100;
    const waterL = Math.round(w * 0.065 + yieldL * 3.1);

    return {
      label: `Sağmal (${fmt(yieldL)} L süt/gün)`,
      silageKg,
      hayKg,
      strawKg,
      concKg,
      sodaG,
      mineralG,
      waterL,
      note: 'Kesif yemi günde 2–3 öğüne bölün (tek öğünde ≤3.5 kg). Önce kaba yem, sonra kesif yem verin.'
    };
  }

  function calcGoatRation(weightKg, status, milkYieldL) {
    const w = Math.max(25, Number(weightKg) || 52);
    const yieldL = Math.max(0, Number(milkYieldL) || 0);
    const isMilking = status === 'sagmal' || status === 'emziren';

    if (!isMilking) {
      return {
        label: status === 'gebe' ? 'Gebe Keçi' : 'Kuru Dönem',
        silageKg: 0.4,
        hayKg: 1.3,
        strawKg: 0.3,
        concKg: status === 'gebe' ? 0.6 : 0.35,
        mineralG: 15,
        waterL: 5,
        note: 'Gebeliğin son 4–6 haftasında kesif yem kademeli artırılır. Silaj küflüyse kesinlikle vermeyin!'
      };
    }

    const effectiveYield = Math.max(1.0, yieldL);
    const silageKg = Math.round(Math.min(1.4, 0.7 + effectiveYield * 0.15) * 10) / 10;
    const hayKg = Math.round(Math.min(1.8, 1.15 + effectiveYield * 0.12) * 10) / 10;
    const strawKg = 0.2;
    const concKg = Math.round(Math.min(1.8, 0.3 + effectiveYield * 0.38) * 100) / 100;
    const mineralG = 20;
    const waterL = Math.round(4 + effectiveYield * 2.1);

    return {
      label: status === 'emziren' ? `Emziren (~${fmt(effectiveYield)} L)` : `Sağmal (${fmt(effectiveYield)} L)`,
      silageKg,
      hayKg,
      strawKg,
      concKg,
      mineralG,
      waterL,
      note: 'UYARI: Keçiler bozuk/küflü silaja çok hassastır (Listeriosis!). Silaj taze değilse yerine +0.5 kg kuru ot verin.'
    };
  }

  function getAnimalDailyNutrition(a) {
    const ageDays = Math.max(0, diffDays(a.birthDate, todayISO()));
    if (a.species === 'sigir' && a.stage === 'yavru') {
      return { type: 'calf', ageDays, ...calcCalfNutrition(ageDays, a.weightKg) };
    }
    if (a.species === 'keci' && a.stage === 'yavru') {
      return { type: 'kid', ageDays, ...calcKidNutrition(ageDays, a.weightKg) };
    }
    if (a.species === 'sigir') {
      return { type: 'cow', ageDays, ...calcCowRation(a.weightKg, a.status, a.dailyMilkYield) };
    }
    return { type: 'goat', ageDays, ...calcGoatRation(a.weightKg, a.status, a.dailyMilkYield) };
  }

  function getTotals() {
    let calfMilk = 0;
    let kidMilk = 0;
    let cowSilage = 0;
    let cowHay = 0;
    let cowStraw = 0;
    let cowConc = 0;
    let cowWater = 0;
    let cowSodaG = 0;
    let goatSilage = 0;
    let goatHay = 0;
    let goatStraw = 0;
    let goatConc = 0;
    let goatWater = 0;
    let calfStarter = 0;
    let calfHay = 0;
    let kidStarterG = 0;
    let kidHayG = 0;

    state.animals.forEach((a) => {
      const n = getAnimalDailyNutrition(a);
      if (n.type === 'calf') {
        calfMilk += n.milkL;
        calfStarter += n.starterKg;
        calfHay += n.hayKg;
      } else if (n.type === 'kid') {
        kidMilk += n.milkL;
        kidStarterG += n.starterG;
        kidHayG += n.hayG;
      } else if (n.type === 'cow') {
        cowSilage += n.silageKg;
        cowHay += n.hayKg;
        cowStraw += n.strawKg;
        cowConc += n.concKg;
        cowWater += n.waterL;
        cowSodaG += n.sodaG;
      } else if (n.type === 'goat') {
        goatSilage += n.silageKg;
        goatHay += n.hayKg;
        goatStraw += n.strawKg;
        goatConc += n.concKg;
        goatWater += n.waterL;
      }
    });

    return {
      calfMilk, kidMilk, calfStarter, calfHay, kidStarterG, kidHayG,
      cowSilage, cowHay, cowStraw, cowConc, cowWater, cowSodaG,
      goatSilage, goatHay, goatStraw, goatConc, goatWater,
      totalSilage: cowSilage + goatSilage,
      totalHay: cowHay + goatHay + calfHay + kidHayG / 1000,
      totalStraw: cowStraw + goatStraw,
      totalConc: cowConc + goatConc + calfStarter + kidStarterG / 1000
    };
  }

  // ---------------- AŞI TAKVİMİ HESAPLAMA ----------------
  function buildVaccineSchedule() {
    const today = todayISO();
    const win = Number(state.reminderWindowDays) || 14;
    const events = [];

    state.animals.forEach((animal) => {
      DATA.VACCINE_CATALOG.forEach((vac) => {
        if (vac.species !== animal.species) return;
        if (vac.genderFilter !== 'all' && vac.genderFilter !== animal.gender) return;

        // Yetişkin gebelere özel aşı
        if (vac.appliesTo === 'yetiskin_gebe') {
          if (animal.stage === 'yetiskin' && animal.status === 'gebe') {
            const key = `${animal.id}__${vac.id}__gebe`;
            const rec = state.vaccineRecords[key];
            const dueDate = rec ? addDaysISO(rec.doneDate, 365) : addDaysISO(today, 9);
            events.push(makeVaxEvent(key, animal, vac, 'Gebelik Dönemi (Doğuma 3–6 hf kala)', dueDate, rec));
          }
          return;
        }

        // Yavru aşıları
        if (animal.stage === 'yavru' && (vac.appliesTo === 'yavru' || vac.appliesTo === 'both')) {
          if (vac.firstDueDays !== null) {
            const key1 = `${animal.id}__${vac.id}__doz1`;
            const rec1 = state.vaccineRecords[key1];
            const due1 = addDaysISO(animal.birthDate, vac.firstDueDays);
            events.push(makeVaxEvent(key1, animal, vac, vac.boosterDays && vac.boosterDays <= 120 ? '1. Doz (İlk)' : 'Uygulama', due1, rec1));

            // Rapel (2. doz) varsa ve kısa aralıklı ise
            if (vac.boosterDays && vac.boosterDays <= 120) {
              const key2 = `${animal.id}__${vac.id}__doz2`;
              const rec2 = state.vaccineRecords[key2];
              const baseDate = rec1 ? rec1.doneDate : due1;
              const due2 = addDaysISO(baseDate, vac.boosterDays);
              events.push(makeVaxEvent(key2, animal, vac, '2. Doz (Rapel)', due2, rec2));
            }
          }
          return;
        }

        // Yetişkin aşıları (düzenli tekrarlar)
        if (animal.stage === 'yetiskin' && vac.appliesTo === 'both' && vac.adultIntervalDays) {
          const key = `${animal.id}__${vac.id}__yetiskin`;
          const rec = state.vaccineRecords[key];
          let dueDate;
          if (rec && rec.doneDate) {
            dueDate = addDaysISO(rec.doneDate, vac.adultIntervalDays);
            // Eğer son yapılma tarihinden beri aralık dolmadıysa 'done' gibi değil, gelecek tekrar olarak göster
            const daysLeft = diffDays(today, dueDate);
            const ev = makeVaxEvent(key, animal, vac, `Tekrar (${vac.adultIntervalDays === 180 ? '6 ay' : 'Yıllık'})`, dueDate, null, rec);
            // Son yapılan tarih çok yeniyse (henüz uyarı penceresi dışında) yine 'scheduled' olarak listele
            if (daysLeft > win) ev.status = 'scheduled';
            events.push(ev);
          } else {
            // Hiç kayıt yoksa hayvan id hash'i ile makul bir tarih öner (hemen hepsi kırmızı görünmesin)
            const offset = getStableOffset(animal.id + vac.id, 18, 95);
            dueDate = addDaysISO(today, offset);
            events.push(makeVaxEvent(key, animal, vac, `Rutin Kontrol (${vac.adultIntervalDays === 180 ? '6 ay' : 'Yıllık'})`, dueDate, null));
          }
        }
      });
    });

    // Sıralama: geciken -> yaklaşan -> ileride -> yapıldı
    const rank = { overdue: 0, upcoming: 1, scheduled: 2, done: 3 };
    events.sort((a, b) => {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return a.dueDate.localeCompare(b.dueDate);
    });
    return events;
  }

  function getStableOffset(str, min, max) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 997;
    return min + (h % (max - min + 1));
  }

  function makeVaxEvent(key, animal, vac, doseLabel, dueDate, rec, prevRec) {
    const today = todayISO();
    const win = Number(state.reminderWindowDays) || 14;
    const daysLeft = diffDays(today, dueDate);
    let status;
    if (rec && rec.doneDate) {
      status = 'done';
    } else if (daysLeft < 0) {
      status = 'overdue';
    } else if (daysLeft <= win) {
      status = 'upcoming';
    } else {
      status = 'scheduled';
    }
    return { key, animal, vac, doseLabel, dueDate, daysLeft, status, rec, prevRec: prevRec || null };
  }

  function formatDaysLeft(ev) {
    if (ev.status === 'done') return `Yapıldı: ${formatDateTR(ev.rec.doneDate)}`;
    if (ev.daysLeft < 0) return `${Math.abs(ev.daysLeft)} gün gecikti!`;
    if (ev.daysLeft === 0) return 'BUGÜN!';
    if (ev.daysLeft === 1) return 'Yarın';
    return `${ev.daysLeft} gün kaldı`;
  }

  // ---------------- GÜNLÜK BAKIM ----------------
  function getTodayDoneTasks() {
    const t = todayISO();
    if (!Array.isArray(state.dailyCare[t])) state.dailyCare[t] = [];
    return state.dailyCare[t];
  }

  function getCareProgress() {
    const done = getTodayDoneTasks();
    const total = DATA.DAILY_CARE_TASKS.length;
    const count = DATA.DAILY_CARE_TASKS.filter((task) => done.includes(task.id)).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { count, total, pct };
  }

  // ---------------- BİLDİRİM SİSTEMİ ----------------
  function maybeSendBrowserNotification(schedule) {
    if (!state.notificationsEnabled) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const today = todayISO();
    if (state.lastNotifiedDate === today) return;
    const urgent = schedule.filter((e) => e.status === 'overdue' || (e.status === 'upcoming' && e.daysLeft <= 3));
    if (urgent.length === 0) return;

    try {
      const first = urgent[0];
      const body = urgent.length === 1
        ? `${first.animal.name} — ${first.vac.shortName} (${formatDaysLeft(first)})`
        : `${urgent.length} aşı hatırlatmanız var. İlk: ${first.animal.name} — ${first.vac.shortName} (${formatDaysLeft(first)})`;
      new Notification('Ahır Takip — Aşı Hatırlatma', { body });
      state.lastNotifiedDate = today;
      saveState();
      playChime();
    } catch (_) {
      // file:// ortamında bazı tarayıcılar kısıtlayabilir
    }
  }

  // ---------------- RENDER: GENEL ----------------
  const TAB_META = {
    dashboard: { title: 'Genel Bakış', sub: 'Bugünkü ahır özeti, yem ve süt planı, yaklaşan aşı hatırlatmaları' },
    animals: { title: 'Hayvanlarım', sub: 'Simental, Montofon, keçi ve yavrularınızın kartları ve bireysel bilgileri' },
    feeding: { title: 'Beslenme & Süt Planı', sub: 'Günlük süt (buzağı & oğlak), silaj, kuru ot ve kesif yem miktarları' },
    vaccines: { title: 'Aşı Takvimi & Hatırlatıcı', sub: 'Zamanı gelen aşılar, doz sayıları, koruduğu hastalıklar ve kayıt takibi' },
    care: { title: 'Günlük Bakım Listesi', sub: 'Sabah, öğle ve akşam rutin bakım görevleri ve ahır rehberi' },
    diseases: { title: 'Hastalık Arama Motoru', sub: 'Belirti veya hastalık adına göre anında ön bilgi ve ilk yardım rehberi' }
  };

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.nav-item, .bnav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tab}`);
    });
    const meta = TAB_META[tab] || TAB_META.dashboard;
    document.getElementById('page-title').textContent = meta.title;
    document.getElementById('page-subtitle').textContent = meta.sub;
    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  function renderAll() {
    const schedule = buildVaccineSchedule();
    const totals = getTotals();
    const care = getCareProgress();

    document.getElementById('today-date').textContent = new Date().toLocaleDateString('tr-TR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });

    // Sidebar badges
    document.getElementById('badge-animals').textContent = state.animals.length;
    const alertCount = schedule.filter((e) => e.status === 'overdue' || e.status === 'upcoming').length;
    const vBadge = document.getElementById('badge-vaccines');
    vBadge.textContent = alertCount;
    vBadge.hidden = alertCount === 0;
    const bvBadge = document.getElementById('bnav-badge-vaccines');
    if (bvBadge) {
      bvBadge.textContent = alertCount;
      bvBadge.hidden = alertCount === 0;
    }
    document.getElementById('badge-care').textContent = `%${care.pct}`;

    // Notify button text
    const notifyBtn = document.getElementById('btn-notify');
    notifyBtn.textContent = state.notificationsEnabled ? '🔔 Bildirimler Açık' : '🔔 Bildirimleri Aç';

    // Reminder banner
    renderReminderBanner(schedule);
    renderDashboard(schedule, totals, care);
    renderAnimals(schedule);
    renderFeeding(totals);
    renderVaccines(schedule);
    renderCare();
    renderDiseases();

    maybeSendBrowserNotification(schedule);
  }

  function renderReminderBanner(schedule) {
    const banner = document.getElementById('reminder-banner');
    const overdue = schedule.filter((e) => e.status === 'overdue');
    const upcoming = schedule.filter((e) => e.status === 'upcoming');

    if (overdue.length === 0 && upcoming.length === 0) {
      banner.hidden = false;
      banner.className = 'reminder-banner calm';
      banner.innerHTML = `
        <div class="reminder-banner-text">
          ✅ <strong>Önümüzdeki ${state.reminderWindowDays} gün içinde bekleyen acil aşı yok.</strong> Tüm sürü takvimi kontrol altında.
        </div>
        <button class="btn btn-soft btn-sm" data-goto="vaccines">Takvimi Gör</button>
      `;
    } else {
      banner.hidden = false;
      banner.className = 'reminder-banner';
      const parts = [];
      if (overdue.length > 0) parts.push(`<strong>${overdue.length} gecikmiş aşı</strong>`);
      if (upcoming.length > 0) parts.push(`<strong>${upcoming.length} yaklaşan aşı</strong> (≤${state.reminderWindowDays} gün)`);
      const nextEv = overdue[0] || upcoming[0];
      banner.innerHTML = `
        <div class="reminder-banner-text">
          🔔 <strong>Aşı Hatırlatması:</strong> ${parts.join(' ve ')} var!
          <span class="muted">En acili: <strong>${escapeHtml(nextEv.animal.name)}</strong> — ${escapeHtml(nextEv.vac.shortName)} (${formatDaysLeft(nextEv)}).</span>
        </div>
        <button class="btn btn-primary btn-sm no-print" data-goto="vaccines">Hemen İncele</button>
      `;
    }
    banner.querySelectorAll('[data-goto]').forEach((el) => {
      el.addEventListener('click', () => switchTab(el.dataset.goto));
    });
  }

  // ---------------- RENDER: DASHBOARD ----------------
  function renderDashboard(schedule, totals, care) {
    const simAll = state.animals.filter((a) => a.breed === 'Simental');
    const simCalves = simAll.filter((a) => a.stage === 'yavru');
    const monAll = state.animals.filter((a) => a.breed === 'Montofon');
    const monCalves = monAll.filter((a) => a.stage === 'yavru');
    const goatAll = state.animals.filter((a) => a.species === 'keci');
    const kids = goatAll.filter((a) => a.stage === 'yavru');
    const alertCount = schedule.filter((e) => e.status === 'overdue' || e.status === 'upcoming').length;

    document.getElementById('dashboard-stats').innerHTML = `
      <div class="stat-card accent-green">
        <div class="stat-top"><span>Toplam Hayvan</span><span>🐾</span></div>
        <div class="stat-value">${state.animals.length}</div>
        <div class="stat-sub">${simAll.length} Simental · ${monAll.length} Montofon · ${goatAll.length} Keçi</div>
      </div>
      <div class="stat-card accent-blue">
        <div class="stat-top"><span>Günlük Yavru Sütü</span><span>🥛</span></div>
        <div class="stat-value">${fmt(totals.calfMilk + totals.kidMilk)} L</div>
        <div class="stat-sub">Buzağı: ${fmt(totals.calfMilk)} L · Oğlak: ${fmt(totals.kidMilk, 2)} L</div>
      </div>
      <div class="stat-card accent-amber">
        <div class="stat-top"><span>Günlük Silaj &amp; Yem</span><span>🌾</span></div>
        <div class="stat-value">${fmt(totals.totalSilage)} kg</div>
        <div class="stat-sub">Silaj · + ${fmt(totals.totalConc)} kg kesif · ${fmt(totals.totalHay)} kg ot</div>
      </div>
      <div class="stat-card accent-red">
        <div class="stat-top"><span>Aşı Hatırlatması</span><span>💉</span></div>
        <div class="stat-value">${alertCount}</div>
        <div class="stat-sub">${schedule.filter((e) => e.status === 'overdue').length} gecikmiş · ${schedule.filter((e) => e.status === 'upcoming').length} yaklaşan</div>
      </div>
    `;

    document.getElementById('herd-breakdown').innerHTML = `
      <div class="breakdown-row">
        <div class="breakdown-emoji">🐄</div>
        <div class="breakdown-info">
          <strong>Simental</strong>
          <div class="small muted">${simAll.length - simCalves.length} yetişkin inek · ${simCalves.length} buzağı</div>
        </div>
        <div class="breakdown-count">${simAll.length}</div>
      </div>
      <div class="breakdown-row">
        <div class="breakdown-emoji">🐮</div>
        <div class="breakdown-info">
          <strong>Montofon (Esmer)</strong>
          <div class="small muted">${monAll.length - monCalves.length} yetişkin inek · ${monCalves.length} buzağı</div>
        </div>
        <div class="breakdown-count">${monAll.length}</div>
      </div>
      <div class="breakdown-row">
        <div class="breakdown-emoji">🐐</div>
        <div class="breakdown-info">
          <strong>Keçi Sürüsü</strong>
          <div class="small muted">${goatAll.length - kids.length} yetişkin keçi · ${kids.length} yavru (oğlak)</div>
        </div>
        <div class="breakdown-count">${goatAll.length}</div>
      </div>
    `;

    const urgent = schedule.filter((e) => e.status === 'overdue' || e.status === 'upcoming').slice(0, 5);
    const dvEl = document.getElementById('dashboard-vaccines');
    if (urgent.length === 0) {
      dvEl.innerHTML = `<div class="empty-state">Yaklaşan veya geciken aşı bulunmuyor 🎉</div>`;
    } else {
      dvEl.innerHTML = urgent.map((ev) => `
        <div class="compact-item ${ev.status}">
          <div>
            <strong>${escapeHtml(ev.animal.name)}</strong> <span class="muted small">(${escapeHtml(ev.animal.breed)})</span>
            <div class="small">${escapeHtml(ev.vac.shortName)} · ${escapeHtml(ev.doseLabel)}</div>
          </div>
          <div style="text-align:right">
            <span class="badge ${ev.status === 'overdue' ? 'badge-red' : 'badge-amber'}">${formatDaysLeft(ev)}</span>
            <div class="small muted">${formatDateTR(ev.dueDate)}</div>
          </div>
        </div>
      `).join('');
    }

    document.getElementById('dashboard-feeding').innerHTML = `
      <div class="summary-kv">
        <div class="kv-item">
          <div class="kv-label">İnek Silaj (Günlük)</div>
          <div class="kv-val">${fmt(totals.cowSilage)} kg</div>
        </div>
        <div class="kv-item">
          <div class="kv-label">İnek Kesif Yem</div>
          <div class="kv-val">${fmt(totals.cowConc)} kg</div>
        </div>
        <div class="kv-item">
          <div class="kv-label">Buzağı Sütü (3 baş)</div>
          <div class="kv-val">${fmt(totals.calfMilk)} L</div>
        </div>
        <div class="kv-item">
          <div class="kv-label">Oğlak Anne Sütü</div>
          <div class="kv-val">${fmt(totals.kidMilk, 2)} L</div>
        </div>
        <div class="kv-item">
          <div class="kv-label">Keçi Kuru Ot + Yem</div>
          <div class="kv-val">${fmt(totals.goatHay)} / ${fmt(totals.goatConc)} kg</div>
        </div>
        <div class="kv-item">
          <div class="kv-label">Toplam İçme Suyu (Yetişkin)</div>
          <div class="kv-val">${fmt(totals.cowWater + totals.goatWater, 0)} L</div>
        </div>
      </div>
    `;

    const remainingTasks = DATA.DAILY_CARE_TASKS.filter((t) => !getTodayDoneTasks().includes(t.id)).slice(0, 3);
    document.getElementById('dashboard-care').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span class="muted small">Bugün tamamlanan görev</span>
        <strong style="color:var(--primary)">${care.count} / ${care.total} (%${care.pct})</strong>
      </div>
      <div class="progress-bar" style="margin-bottom:14px;"><div class="progress-fill" style="width:${care.pct}%"></div></div>
      ${remainingTasks.length === 0
        ? `<div class="alert-box alert-info" style="margin:0;">Harika! Bugünkü tüm bakım görevlerini tamamladınız. ✅</div>`
        : `<div class="compact-list">${remainingTasks.map((t) => `
            <div class="compact-item">
              <div class="small"><strong>${t.period === 'sabah' ? '🌅' : t.period === 'ogle' ? '☀️' : '🌙'}</strong> ${escapeHtml(t.title)}</div>
              <span class="badge badge-gray">${escapeHtml(t.group)}</span>
            </div>
          `).join('')}</div>`
      }
    `;
  }

  // ---------------- RENDER: HAYVANLARIM ----------------
  function renderAnimals(schedule) {
    const grid = document.getElementById('animals-grid');
    const q = trFold(animalSearchQuery);

    const list = state.animals.filter((a) => {
      if (animalFilter === 'Simental' && a.breed !== 'Simental') return false;
      if (animalFilter === 'Montofon' && a.breed !== 'Montofon') return false;
      if (animalFilter === 'keci' && a.species !== 'keci') return false;
      if (animalFilter === 'yavru' && a.stage !== 'yavru') return false;
      if (animalFilter === 'yetiskin' && a.stage !== 'yetiskin') return false;
      if (q) {
        const hay = trFold(`${a.name} ${a.tag} ${a.breed} ${a.notes}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state full-span">Filtreye uyan hayvan bulunamadı.</div>`;
      return;
    }

    grid.innerHTML = list.map((a) => {
      const n = getAnimalDailyNutrition(a);
      const nextVax = schedule.find((ev) => ev.animal.id === a.id && ev.status !== 'done');
      const avatarCls = a.species === 'keci' ? 'keci' : (a.breed === 'Simental' ? 'simental' : 'montofon');

      let rationHtml = '';
      if (n.type === 'calf') {
        rationHtml = `🥛 <strong>Günlük Süt:</strong> ${fmt(n.milkL)} L (${n.meals > 0 ? `${n.meals} öğün × ${fmt(n.perMealL, 2)} L` : 'Kesildi'})<br/>🥣 Başlangıç yemi: ${fmt(n.starterKg, 2)} kg · Kuru ot: ${fmt(n.hayKg, 2)} kg`;
      } else if (n.type === 'kid') {
        rationHtml = `🍼 <strong>Anne Sütü:</strong> ${fmt(n.milkL, 2)} L (${n.milkMl} ml/gün, ${n.meals > 0 ? `${n.meals} öğün` : 'Kesildi'})<br/>🥣 Başlangıç yemi: ${n.starterG} g · Kuru ot: ${n.hayG} g`;
      } else if (n.type === 'cow') {
        rationHtml = `🌾 <strong>Silaj:</strong> ${fmt(n.silageKg)} kg · <strong>Kesif:</strong> ${fmt(n.concKg)} kg<br/>🍀 Kuru ot: ${fmt(n.hayKg)} kg · Saman: ${fmt(n.strawKg)} kg · 💧 ${n.waterL} L`;
      } else {
        rationHtml = `🍀 <strong>Kuru ot:</strong> ${fmt(n.hayKg)} kg · <strong>Kesif:</strong> ${fmt(n.concKg, 2)} kg<br/>🌾 Silaj (taze!): ${fmt(n.silageKg)} kg · 💧 ${n.waterL} L`;
      }

      return `
        <article class="animal-card">
          <div class="animal-card-head">
            <div class="animal-identity">
              <div class="animal-avatar ${avatarCls}">${animalEmoji(a)}</div>
              <div>
                <h3>${escapeHtml(a.name)}</h3>
                <div class="animal-meta">${escapeHtml(a.tag || 'Küpesiz')} · ${escapeHtml(a.breed)} ${a.stage === 'yavru' ? (a.species === 'keci' ? '(Oğlak)' : '(Buzağı)') : ''}</div>
              </div>
            </div>
            <span class="badge ${a.stage === 'yavru' ? 'badge-blue' : 'badge-green'}">${escapeHtml(statusLabel(a.status))}</span>
          </div>

          <div class="animal-specs">
            <div class="spec-box">
              <div class="spec-label">Yaş</div>
              <div class="spec-val">${formatAge(a.birthDate)}</div>
            </div>
            <div class="spec-box">
              <div class="spec-label">Ağırlık / Cinsiyet</div>
              <div class="spec-val">${fmt(a.weightKg)} kg · ${a.gender === 'disi' ? 'Dişi' : 'Erkek'}</div>
            </div>
          </div>

          <div class="animal-ration-box">${rationHtml}</div>

          ${nextVax
            ? `<div class="animal-next-vax ${nextVax.status}">
                 <span>💉 ${escapeHtml(nextVax.vac.shortName)}</span>
                 <strong>${formatDaysLeft(nextVax)}</strong>
               </div>`
            : `<div class="animal-next-vax"><span>💉 Tüm planlı aşılar tamam</span></div>`
          }

          <div class="animal-card-foot">
            <span class="small muted">${escapeHtml(a.notes || '').slice(0, 46)}${(a.notes || '').length > 46 ? '…' : ''}</span>
            <button class="btn btn-outline btn-sm no-print" data-edit-animal="${a.id}">Düzenle</button>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-edit-animal]').forEach((btn) => {
      btn.addEventListener('click', () => openAnimalModal(btn.dataset.editAnimal));
    });
  }

  // ---------------- RENDER: BESLENME & SÜT ----------------
  function renderFeeding(totals) {
    // 1. Özet
    document.getElementById('feed-summary').innerHTML = `
      <div class="stats-grid">
        <div class="stat-card accent-amber">
          <div class="stat-top"><span>Toplam Silaj / Gün</span><span>🌽</span></div>
          <div class="stat-value">${fmt(totals.totalSilage)} kg</div>
          <div class="stat-sub">Aylık ihtiyaç: ~${fmt(totals.totalSilage * 30, 0)} kg</div>
        </div>
        <div class="stat-card accent-green">
          <div class="stat-top"><span>Toplam Kuru Ot / Gün</span><span>🍀</span></div>
          <div class="stat-value">${fmt(totals.totalHay)} kg</div>
          <div class="stat-sub">Aylık ihtiyaç: ~${fmt(totals.totalHay * 30, 0)} kg</div>
        </div>
        <div class="stat-card accent-blue">
          <div class="stat-top"><span>Toplam Kesif Yem / Gün</span><span>🥣</span></div>
          <div class="stat-value">${fmt(totals.totalConc)} kg</div>
          <div class="stat-sub">Süt + büyütme yemi (~${fmt(totals.totalConc * 30, 0)} kg/ay)</div>
        </div>
        <div class="stat-card accent-red">
          <div class="stat-top"><span>Günlük Yavru Sütü</span><span>🥛</span></div>
          <div class="stat-value">${fmt(totals.calfMilk + totals.kidMilk)} L</div>
          <div class="stat-sub">Buzağı: ${fmt(totals.calfMilk)} L · Oğlak: ${fmt(totals.kidMilk, 2)} L</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2>Günlük ve 30 Günlük Toplam Tüketim Tablosu</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>Kalem</th><th>İnekler (Yetişkin)</th><th>Buzağılar</th><th>Keçiler (Yetişkin)</th><th>Oğlaklar</th><th>Günlük Toplam</th><th>Aylık (~30 gün)</th></tr>
            </thead>
            <tbody>
              <tr><td class="cell-title"><strong>Mısır Silajı</strong></td><td data-label="İnekler">${fmt(totals.cowSilage)} kg</td><td data-label="Buzağılar">—</td><td data-label="Keçiler">${fmt(totals.goatSilage)} kg*</td><td data-label="Oğlaklar">—</td><td data-label="Günlük Toplam"><strong>${fmt(totals.totalSilage)} kg</strong></td><td data-label="Aylık (~30 gün)">${fmt(totals.totalSilage * 30, 0)} kg</td></tr>
              <tr><td class="cell-title"><strong>Kuru Yonca / Ot</strong></td><td data-label="İnekler">${fmt(totals.cowHay)} kg</td><td data-label="Buzağılar">${fmt(totals.calfHay)} kg</td><td data-label="Keçiler">${fmt(totals.goatHay)} kg</td><td data-label="Oğlaklar">${fmt(totals.kidHayG / 1000, 2)} kg</td><td data-label="Günlük Toplam"><strong>${fmt(totals.totalHay)} kg</strong></td><td data-label="Aylık (~30 gün)">${fmt(totals.totalHay * 30, 0)} kg</td></tr>
              <tr><td class="cell-title"><strong>Saman</strong></td><td data-label="İnekler">${fmt(totals.cowStraw)} kg</td><td data-label="Buzağılar">—</td><td data-label="Keçiler">${fmt(totals.goatStraw)} kg</td><td data-label="Oğlaklar">—</td><td data-label="Günlük Toplam"><strong>${fmt(totals.totalStraw)} kg</strong></td><td data-label="Aylık (~30 gün)">${fmt(totals.totalStraw * 30, 0)} kg</td></tr>
              <tr><td class="cell-title"><strong>Kesif / Başlangıç Yemi</strong></td><td data-label="İnekler">${fmt(totals.cowConc)} kg</td><td data-label="Buzağılar">${fmt(totals.calfStarter)} kg</td><td data-label="Keçiler">${fmt(totals.goatConc)} kg</td><td data-label="Oğlaklar">${fmt(totals.kidStarterG / 1000, 2)} kg</td><td data-label="Günlük Toplam"><strong>${fmt(totals.totalConc)} kg</strong></td><td data-label="Aylık (~30 gün)">${fmt(totals.totalConc * 30, 0)} kg</td></tr>
              <tr><td class="cell-title"><strong>İçme Sütü (Yavru)</strong></td><td data-label="İnekler">—</td><td data-label="Buzağılar">${fmt(totals.calfMilk)} L</td><td data-label="Keçiler">—</td><td data-label="Oğlaklar">${fmt(totals.kidMilk, 2)} L</td><td data-label="Günlük Toplam"><strong>${fmt(totals.calfMilk + totals.kidMilk, 2)} L</strong></td><td data-label="Aylık (~30 gün)">${fmt((totals.calfMilk + totals.kidMilk) * 30, 0)} L</td></tr>
              <tr><td class="cell-title"><strong>Temiz İçme Suyu</strong></td><td data-label="İnekler">${fmt(totals.cowWater, 0)} L</td><td data-label="Buzağılar">Serbest (ılık)</td><td data-label="Keçiler">${fmt(totals.goatWater, 0)} L</td><td data-label="Oğlaklar">Serbest (ılık)</td><td data-label="Günlük Toplam"><strong>≥${fmt(totals.cowWater + totals.goatWater, 0)} L</strong></td><td data-label="Aylık (~30 gün)">—</td></tr>
            </tbody>
          </table>
        </div>
        <p class="small muted" style="margin-top:10px;">* Keçilerde silaj mutlaka taze, küfsüz ve havasız saklanmış olmalıdır (Listeriosis riski!). Şüpheli silaj yerine her keçi için +0.5 kg kuru ot verilir.</p>
      </div>
    `;

    // 2. Yetişkin İnekler
    const cows = state.animals.filter((a) => a.species === 'sigir' && a.stage === 'yetiskin');
    document.getElementById('feed-cows').innerHTML = `
      <div class="alert-box alert-info">
        <strong>Pratik Kural:</strong> Sağmal ineklere günde ortalama <strong>18–25 kg mısır silajı</strong>, <strong>4–6 kg kuru yonca/ot</strong>, <strong>1.5–2.5 kg saman</strong> ve süt verimine göre <strong>kesif süt yemi</strong> verilir. Kesif yemi tek seferde 3.5 kg’ı geçmeyecek şekilde 2–3 öğüne bölün!
      </div>
      <div class="card">
        <div class="card-header"><h2>Yetişkin İnek Rasyon Tablosu (Simental &amp; Montofon)</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>İnek</th><th>Irk / Durum</th><th>Ağırlık</th><th>Silaj (kg)</th><th>Kuru Ot (kg)</th><th>Saman (kg)</th><th>Kesif Yem (kg)</th><th>Soda (g)</th><th>Su (L)</th></tr>
            </thead>
            <tbody>
              ${cows.map((c) => {
                const n = getAnimalDailyNutrition(c);
                return `<tr>
                  <td class="cell-title"><strong>${escapeHtml(c.name)}</strong> <span class="small muted">${escapeHtml(c.tag || '')}</span></td>
                  <td data-label="Irk / Durum">${escapeHtml(c.breed)} · ${escapeHtml(n.label)}</td>
                  <td data-label="Ağırlık">${fmt(c.weightKg)} kg</td>
                  <td data-label="Mısır Silajı"><strong>${fmt(n.silageKg)} kg</strong></td>
                  <td data-label="Kuru Ot">${fmt(n.hayKg)} kg</td>
                  <td data-label="Saman">${fmt(n.strawKg)} kg</td>
                  <td data-label="Kesif Yem"><strong>${fmt(n.concKg)} kg</strong></td>
                  <td data-label="Soda">${n.sodaG > 0 ? `${n.sodaG} g` : '—'}</td>
                  <td data-label="Su">${n.waterL} L</td>
                </tr>`;
              }).join('')}
              <tr class="total-row">
                <td class="cell-title" colspan="3">TOPLAM (${cows.length} yetişkin inek)</td>
                <td data-label="Mısır Silajı">${fmt(totals.cowSilage)} kg</td>
                <td data-label="Kuru Ot">${fmt(totals.cowHay)} kg</td>
                <td data-label="Saman">${fmt(totals.cowStraw)} kg</td>
                <td data-label="Kesif Yem">${fmt(totals.cowConc)} kg</td>
                <td data-label="Soda">${totals.cowSodaG} g</td>
                <td data-label="Su">${fmt(totals.cowWater, 0)} L</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="small muted" style="margin-top:10px;">💡 Her ineğe günlük ~80–100 g vitamin-mineral premiksi ve önünde serbest tuz/mineral yalama taşı bulundurun.</p>
      </div>
    `;

    // 3. Buzağı Süt Programı
    const calves = state.animals.filter((a) => a.species === 'sigir' && a.stage === 'yavru');
    document.getElementById('feed-calves').innerHTML = `
      <div class="alert-box alert-warn">
        <strong>Süt İçirme Altın Kuralı:</strong> Buzağılara süt her zaman <strong>37–39 °C (vücut sıcaklığı)</strong> verilir. Soğuk süt ishale yol açar! 4. günden itibaren temiz ılık su ve buzağı başlangıç yemi önünde olmalıdır.
      </div>
      <div class="card">
        <div class="card-header"><h2>Buzağılarınızın Bugünkü Süt &amp; Yem Programı</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>Buzağı</th><th>Yaş / Ağırlık</th><th>Dönem</th><th>Günlük Süt</th><th>Öğün Planı</th><th>Başlangıç Yemi</th><th>Kuru Ot</th></tr>
            </thead>
            <tbody>
              ${calves.map((c) => {
                const n = getAnimalDailyNutrition(c);
                return `<tr>
                  <td class="cell-title"><strong>${escapeHtml(c.name)}</strong> <span class="small muted">(${escapeHtml(c.breed)} · ${c.gender === 'disi' ? 'Dişi' : 'Erkek'})</span></td>
                  <td data-label="Yaş / Ağırlık">${formatAge(c.birthDate)} · ${fmt(c.weightKg)} kg</td>
                  <td data-label="Dönem"><span class="badge badge-blue">${escapeHtml(n.phase)}</span></td>
                  <td data-label="Günlük Süt"><strong>${fmt(n.milkL)} L/gün</strong></td>
                  <td data-label="Öğün Planı">${n.meals > 0 ? `${n.meals} öğün × <strong>${fmt(n.perMealL, 2)} L</strong>` : 'Sütten kesildi'}</td>
                  <td data-label="Başlangıç Yemi">${fmt(n.starterKg, 2)} kg</td>
                  <td data-label="Kuru Ot">${fmt(n.hayKg, 2)} kg</td>
                </tr>`;
              }).join('')}
              <tr class="total-row">
                <td class="cell-title" colspan="3">TOPLAM (${calves.length} buzağı)</td>
                <td data-label="Günlük Süt">${fmt(totals.calfMilk)} L/gün</td>
                <td data-label="Öğün Planı">Sabah &amp; Akşam eşit</td>
                <td data-label="Başlangıç Yemi">${fmt(totals.calfStarter, 2)} kg</td>
                <td data-label="Kuru Ot">${fmt(totals.calfHay, 2)} kg</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2>Yaşa Göre Buzağı Süt Rehber Tablosu (0–70+ Gün)</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>Yaş Aralığı</th><th>Günlük Süt</th><th>Öğün Sayısı</th><th>Başlangıç Yemi</th><th>Su</th></tr>
            </thead>
            <tbody>
              ${DATA.CALF_MILK_TABLE.map((r) => `
                <tr>
                  <td class="cell-title"><strong>${escapeHtml(r.ageLabel)}</strong></td>
                  <td data-label="Günlük Süt">${escapeHtml(r.milk)}</td>
                  <td data-label="Öğün Sayısı">${escapeHtml(r.meals)}</td>
                  <td data-label="Başlangıç Yemi">${escapeHtml(r.starter)}</td>
                  <td data-label="Su">${escapeHtml(r.water)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // 4. Keçi & Oğlak
    const adultGoats = state.animals.filter((a) => a.species === 'keci' && a.stage === 'yetiskin');
    const kids = state.animals.filter((a) => a.species === 'keci' && a.stage === 'yavru');
    document.getElementById('feed-goats').innerHTML = `
      <div class="alert-box alert-danger">
        <strong>Çok Önemli (Silaj Uyarısı):</strong> Keçiler bozulmuş, küflü veya ısınmış silaja karşı ineklerden çok daha hassastır ve <strong>Listeriosis (Dönme Hastalığı)</strong> riski yüksektir! Silaj mükemmel tazelikte değilse hiç vermeyip yerine kaliteli kuru yonca/ot artırın.
      </div>
      <div class="card">
        <div class="card-header"><h2>Yetişkin Keçi Rasyon Tablosu</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>Keçi</th><th>Durum / Ağırlık</th><th>Kuru Yonca / Ot</th><th>Silaj (Küfsüz!)</th><th>Saman</th><th>Keçi Yemi</th><th>Su</th></tr>
            </thead>
            <tbody>
              ${adultGoats.map((g) => {
                const n = getAnimalDailyNutrition(g);
                return `<tr>
                  <td class="cell-title"><strong>${escapeHtml(g.name)}</strong></td>
                  <td data-label="Durum / Ağırlık">${escapeHtml(n.label)} · ${fmt(g.weightKg)} kg</td>
                  <td data-label="Kuru Yonca / Ot"><strong>${fmt(n.hayKg)} kg</strong></td>
                  <td data-label="Silaj (Küfsüz!)">${fmt(n.silageKg)} kg</td>
                  <td data-label="Saman">${fmt(n.strawKg)} kg</td>
                  <td data-label="Keçi Yemi"><strong>${fmt(n.concKg, 2)} kg</strong></td>
                  <td data-label="Su">${n.waterL} L</td>
                </tr>`;
              }).join('')}
              <tr class="total-row">
                <td class="cell-title" colspan="2">TOPLAM (${adultGoats.length} yetişkin keçi)</td>
                <td data-label="Kuru Yonca / Ot">${fmt(totals.goatHay)} kg</td>
                <td data-label="Silaj (Küfsüz!)">${fmt(totals.goatSilage)} kg</td>
                <td data-label="Saman">${fmt(totals.goatStraw)} kg</td>
                <td data-label="Keçi Yemi">${fmt(totals.goatConc, 2)} kg</td>
                <td data-label="Su">${fmt(totals.goatWater, 0)} L</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2>Oğlak (Yavru Keçi) Anne Sütü Programı</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>Oğlak</th><th>Yaş / Ağırlık</th><th>Dönem</th><th>Günlük Anne Sütü</th><th>Öğün Planı</th><th>Başlangıç Yemi</th><th>İnce Kuru Ot</th></tr>
            </thead>
            <tbody>
              ${kids.map((k) => {
                const n = getAnimalDailyNutrition(k);
                return `<tr>
                  <td class="cell-title"><strong>${escapeHtml(k.name)}</strong> <span class="small muted">(${k.gender === 'disi' ? 'Dişi' : 'Erkek'})</span></td>
                  <td data-label="Yaş / Ağırlık">${formatAge(k.birthDate)} · ${fmt(k.weightKg)} kg</td>
                  <td data-label="Dönem"><span class="badge badge-green">${escapeHtml(n.phase)}</span></td>
                  <td data-label="Anne Sütü"><strong>${fmt(n.milkL, 2)} L</strong> (${n.milkMl} ml)</td>
                  <td data-label="Öğün Planı">${n.meals > 0 ? `${n.meals} öğün × <strong>${n.perMealMl} ml</strong>` : 'Sütten kesildi'}</td>
                  <td data-label="Başlangıç Yemi">${n.starterG} g</td>
                  <td data-label="İnce Kuru Ot">${n.hayG} g</td>
                </tr>`;
              }).join('')}
              <tr class="total-row">
                <td class="cell-title" colspan="3">TOPLAM (${kids.length} oğlak)</td>
                <td data-label="Anne Sütü">${fmt(totals.kidMilk, 2)} L (${Math.round(totals.kidMilk * 1000)} ml)</td>
                <td data-label="Öğün Planı">—</td>
                <td data-label="Başlangıç Yemi">${totals.kidStarterG} g</td>
                <td data-label="İnce Kuru Ot">${totals.kidHayG} g</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h2>Yaşa Göre Oğlak Süt Rehberi (0–85+ Gün)</h2></div>
        <div class="table-wrap">
          <table class="responsive-table">
            <thead>
              <tr><th>Yaş Aralığı</th><th>Anne Sütü / Gün</th><th>Öğün</th><th>Başlangıç Yemi</th><th>Su</th></tr>
            </thead>
            <tbody>
              ${DATA.KID_MILK_TABLE.map((r) => `
                <tr>
                  <td class="cell-title"><strong>${escapeHtml(r.ageLabel)}</strong></td>
                  <td data-label="Anne Sütü / Gün">${escapeHtml(r.milk)}</td>
                  <td data-label="Öğün">${escapeHtml(r.meals)}</td>
                  <td data-label="Başlangıç Yemi">${escapeHtml(r.starter)}</td>
                  <td data-label="Su">${escapeHtml(r.water)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // 5. Hızlı Hesaplayıcı (yalnızca ilk kez render edilmemişse kur)
    const calcContainer = document.getElementById('feed-calculator');
    if (!calcContainer.dataset.ready) {
      calcContainer.dataset.ready = '1';
      calcContainer.innerHTML = `
        <div class="calc-grid">
          <div class="card calc-form">
            <h2>Hızlı Rasyon &amp; Süt Hesaplayıcı</h2>
            <p class="muted small">Herhangi bir hayvanın ağırlık, yaş veya süt verimini girip anlık günlük ihtiyacı görün.</p>
            <label>Hayvan Tipi
              <select id="calc-type">
                <option value="cow">Yetişkin İnek (Simental / Montofon)</option>
                <option value="calf">Buzağı</option>
                <option value="goat">Yetişkin Keçi</option>
                <option value="kid">Oğlak (Yavru Keçi)</option>
              </select>
            </label>
            <label>Canlı Ağırlık (kg)
              <input type="number" id="calc-weight" value="580" min="2" max="1100" step="1" />
            </label>
            <label id="calc-status-wrap">Durum
              <select id="calc-status">
                <option value="sagmal">Sağmal</option>
                <option value="gebe">Gebe / Kuru Dönem</option>
                <option value="kuru">Kuru Dönem</option>
              </select>
            </label>
            <label id="calc-yield-wrap">Günlük Süt Verimi (L)
              <input type="number" id="calc-yield" value="20" min="0" max="55" step="0.5" />
            </label>
            <label id="calc-age-wrap" hidden>Yaş (Gün olarak)
              <input type="number" id="calc-age" value="30" min="0" max="180" step="1" />
            </label>
          </div>
          <div class="card" id="calc-output"></div>
        </div>
      `;

      const updateCalc = () => {
        const type = document.getElementById('calc-type').value;
        const isYoung = type === 'calf' || type === 'kid';
        document.getElementById('calc-status-wrap').hidden = isYoung;
        document.getElementById('calc-yield-wrap').hidden = isYoung;
        document.getElementById('calc-age-wrap').hidden = !isYoung;

        const w = Number(document.getElementById('calc-weight').value) || 0;
        const status = document.getElementById('calc-status').value;
        const yieldL = Number(document.getElementById('calc-yield').value) || 0;
        const ageDays = Math.max(0, Number(document.getElementById('calc-age').value) || 0);
        const out = document.getElementById('calc-output');

        if (type === 'cow') {
          const r = calcCowRation(w, status, yieldL);
          out.innerHTML = `
            <h2>Önerilen Günlük İnek Rasyonu</h2>
            <p class="muted small" style="margin-bottom:12px;">${escapeHtml(r.label)} · ${fmt(w)} kg canlı ağırlık</p>
            <div class="summary-kv">
              <div class="kv-item"><div class="kv-label">Mısır Silajı</div><div class="kv-val">${fmt(r.silageKg)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Kesif / Süt Yemi</div><div class="kv-val">${fmt(r.concKg)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Kuru Yonca / Ot</div><div class="kv-val">${fmt(r.hayKg)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Saman</div><div class="kv-val">${fmt(r.strawKg)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Soda / Mineral</div><div class="kv-val">${r.sodaG} g / ${r.mineralG} g</div></div>
              <div class="kv-item"><div class="kv-label">Temiz Su</div><div class="kv-val">${r.waterL} L</div></div>
            </div>
            <div class="alert-box alert-info" style="margin:14px 0 0;">${escapeHtml(r.note)}</div>
          `;
        } else if (type === 'calf') {
          const r = calcCalfNutrition(ageDays, w);
          out.innerHTML = `
            <h2>Önerilen Günlük Buzağı Beslenmesi</h2>
            <p class="muted small" style="margin-bottom:12px;">${escapeHtml(r.phase)} · ${ageDays} günlük · ${fmt(w)} kg</p>
            <div class="summary-kv">
              <div class="kv-item"><div class="kv-label">Günlük Süt</div><div class="kv-val">${fmt(r.milkL)} L</div></div>
              <div class="kv-item"><div class="kv-label">Öğün Başı</div><div class="kv-val">${r.meals > 0 ? `${r.meals} × ${fmt(r.perMealL, 2)} L` : 'Kesildi'}</div></div>
              <div class="kv-item"><div class="kv-label">Başlangıç Yemi</div><div class="kv-val">${fmt(r.starterKg, 2)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Kuru Ot / Su</div><div class="kv-val">${fmt(r.hayKg, 2)} kg / ${fmt(r.waterL)} L</div></div>
            </div>
            <div class="alert-box alert-warn" style="margin:14px 0 0;">${escapeHtml(r.note)}</div>
          `;
        } else if (type === 'goat') {
          const r = calcGoatRation(w, status, yieldL);
          out.innerHTML = `
            <h2>Önerilen Günlük Keçi Rasyonu</h2>
            <p class="muted small" style="margin-bottom:12px;">${escapeHtml(r.label)} · ${fmt(w)} kg</p>
            <div class="summary-kv">
              <div class="kv-item"><div class="kv-label">Kuru Yonca / Ot</div><div class="kv-val">${fmt(r.hayKg)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Keçi Kesif Yemi</div><div class="kv-val">${fmt(r.concKg, 2)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Mısır Silajı (Küfsüz!)</div><div class="kv-val">${fmt(r.silageKg)} kg</div></div>
              <div class="kv-item"><div class="kv-label">Saman / Su</div><div class="kv-val">${fmt(r.strawKg)} kg / ${r.waterL} L</div></div>
            </div>
            <div class="alert-box alert-danger" style="margin:14px 0 0;">${escapeHtml(r.note)}</div>
          `;
        } else {
          const r = calcKidNutrition(ageDays, w);
          out.innerHTML = `
            <h2>Önerilen Günlük Oğlak Beslenmesi</h2>
            <p class="muted small" style="margin-bottom:12px;">${escapeHtml(r.phase)} · ${ageDays} günlük · ${fmt(w)} kg</p>
            <div class="summary-kv">
              <div class="kv-item"><div class="kv-label">Anne Sütü (Günlük)</div><div class="kv-val">${fmt(r.milkL, 2)} L (${r.milkMl} ml)</div></div>
              <div class="kv-item"><div class="kv-label">Öğün Başı</div><div class="kv-val">${r.meals > 0 ? `${r.meals} × ${r.perMealMl} ml` : 'Kesildi'}</div></div>
              <div class="kv-item"><div class="kv-label">Başlangıç Yemi</div><div class="kv-val">${r.starterG} g</div></div>
              <div class="kv-item"><div class="kv-label">Kuru Ot / Su</div><div class="kv-val">${r.hayG} g / ${fmt(r.waterL)} L</div></div>
            </div>
            <div class="alert-box alert-info" style="margin:14px 0 0;">${escapeHtml(r.note)}</div>
          `;
        }
      };

      document.getElementById('calc-type').addEventListener('change', (e) => {
        const defaults = {
          cow: { w: 580, y: 20 },
          calf: { w: 55, age: 30 },
          goat: { w: 54, y: 2.5 },
          kid: { w: 6, age: 21 }
        }[e.target.value];
        document.getElementById('calc-weight').value = defaults.w;
        if (defaults.y !== undefined) document.getElementById('calc-yield').value = defaults.y;
        if (defaults.age !== undefined) document.getElementById('calc-age').value = defaults.age;
        updateCalc();
      });
      ['calc-weight', 'calc-status', 'calc-yield', 'calc-age'].forEach((id) => {
        document.getElementById(id).addEventListener('input', updateCalc);
        document.getElementById(id).addEventListener('change', updateCalc);
      });
      updateCalc();
    }
  }

  // ---------------- RENDER: AŞI TAKVİMİ ----------------
  function renderVaccines(schedule) {
    // Uyarı penceresi select'ini senkronize et
    document.getElementById('reminder-window').value = String(state.reminderWindowDays);

    // Hayvan filtresi doldur
    const sel = document.getElementById('vaccine-animal-filter');
    const prevVal = vaccineAnimalFilter;
    sel.innerHTML = `<option value="all">Tüm Hayvanlar</option>` +
      state.animals.map((a) => `<option value="${a.id}">${escapeHtml(a.name)} (${escapeHtml(a.breed)}${a.stage === 'yavru' ? ' - Yavru' : ''})</option>`).join('');
    sel.value = state.animals.some((a) => a.id === prevVal) ? prevVal : 'all';
    vaccineAnimalFilter = sel.value;

    const overdueCnt = schedule.filter((e) => e.status === 'overdue').length;
    const upcomingCnt = schedule.filter((e) => e.status === 'upcoming').length;
    const scheduledCnt = schedule.filter((e) => e.status === 'scheduled').length;
    const doneCnt = schedule.filter((e) => e.status === 'done').length;

    document.getElementById('vaccine-summary-stats').innerHTML = `
      <div class="stat-card accent-red">
        <div class="stat-top"><span>Geciken</span><span>⚠️</span></div>
        <div class="stat-value">${overdueCnt}</div>
        <div class="stat-sub">Hemen planlanmalı</div>
      </div>
      <div class="stat-card accent-amber">
        <div class="stat-top"><span>Yaklaşan (≤${state.reminderWindowDays}g)</span><span>🔔</span></div>
        <div class="stat-value">${upcomingCnt}</div>
        <div class="stat-sub">Veteriner randevusu alın</div>
      </div>
      <div class="stat-card accent-blue">
        <div class="stat-top"><span>İleride Planlı</span><span>📅</span></div>
        <div class="stat-value">${scheduledCnt}</div>
        <div class="stat-sub">Takvimde bekliyor</div>
      </div>
      <div class="stat-card accent-green">
        <div class="stat-top"><span>Tamamlanan</span><span>✅</span></div>
        <div class="stat-value">${doneCnt}</div>
        <div class="stat-sub">Kayıt altına alındı</div>
      </div>
    `;

    const filtered = schedule.filter((ev) => {
      if (vaccineStatusFilter !== 'all' && ev.status !== vaccineStatusFilter) return false;
      if (vaccineAnimalFilter !== 'all' && ev.animal.id !== vaccineAnimalFilter) return false;
      return true;
    });

    const panel = document.getElementById('vaccine-schedule-panel');
    if (filtered.length === 0) {
      panel.innerHTML = `<div class="empty-state">Seçili filtreye uygun aşı kaydı bulunamadı.</div>`;
    } else {
      panel.innerHTML = `<div class="vax-list">${filtered.map((ev) => {
        const badgeCls = ev.status === 'overdue' ? 'badge-red' : ev.status === 'upcoming' ? 'badge-amber' : ev.status === 'done' ? 'badge-green' : 'badge-blue';
        return `
          <div class="vax-row ${ev.status}">
            <div class="vax-info">
              <div class="vax-title-line">
                <strong>${animalEmoji(ev.animal)} ${escapeHtml(ev.animal.name)}</strong>
                <span class="badge badge-gray">${escapeHtml(ev.animal.breed)}${ev.animal.stage === 'yavru' ? ' Yavru' : ''}</span>
                ${ev.vac.mandatory ? `<span class="badge badge-dark">Zorunlu / Bakanlık</span>` : ''}
                <span class="badge ${badgeCls}">${formatDaysLeft(ev)}</span>
              </div>
              <div><strong>${escapeHtml(ev.vac.name)}</strong> — <span class="muted">${escapeHtml(ev.doseLabel)}</span></div>
              <div class="vax-meta">
                <strong>Ne işe yarar:</strong> ${escapeHtml(ev.vac.purpose)}<br/>
                <strong>Doz / Tekrar:</strong> ${escapeHtml(ev.vac.totalDoses)} · <strong>Yol:</strong> ${escapeHtml(ev.vac.route)}
                ${ev.rec && ev.rec.note ? `<br/><strong>Not:</strong> ${escapeHtml(ev.rec.note)}` : ''}
                ${!ev.rec && ev.prevRec ? `<br/><span class="muted">Son yapılan: ${formatDateTR(ev.prevRec.doneDate)}${ev.prevRec.note ? ` — ${escapeHtml(ev.prevRec.note)}` : ''}</span>` : ''}
              </div>
            </div>
            <div class="vax-actions">
              <div class="vax-date-box">
                <div class="vax-date-main">${formatDateTR(ev.dueDate)}</div>
                <div class="vax-date-sub">${ev.status === 'done' ? 'Kayıtlı' : 'Planlanan Tarih'}</div>
              </div>
              <button class="btn ${ev.status === 'done' ? 'btn-outline' : 'btn-primary'} btn-sm no-print" data-mark-vax="${escapeHtml(ev.key)}">
                ${ev.status === 'done' ? 'Kaydı Düzenle' : 'Yapıldı İşaretle'}
              </button>
            </div>
          </div>
        `;
      }).join('')}</div>`;

      panel.querySelectorAll('[data-mark-vax]').forEach((btn) => {
        btn.addEventListener('click', () => openVaccineModal(btn.dataset.markVax, schedule));
      });
    }

    // Aşı bilgi rehberi (katalog)
    const catPanel = document.getElementById('vaccine-catalog-panel');
    if (!catPanel.dataset.ready) {
      catPanel.dataset.ready = '1';
      catPanel.innerHTML = `
        <div class="alert-box alert-info">
          <strong>Önemli:</strong> Aşı takvimi genel Türkiye standartlarına göre hazırlanmıştır. Bölgenizin salgın durumu, hayvanın sağlık/gebelik durumu ve <strong>dozaj</strong> için mutlaka <strong>veteriner hekiminiz</strong> ve <strong>İl/İlçe Tarım Müdürlüğü</strong> takvimini esas alın.
        </div>
        <div class="cards-grid two-col">
          ${DATA.VACCINE_CATALOG.map((v) => `
            <div class="card" style="margin:0;">
              <div class="card-header" style="margin-bottom:8px;">
                <div>
                  <h3>${escapeHtml(v.name)}</h3>
                  <div class="small muted">${v.species === 'sigir' ? '🐄 Sığır / Buzağı' : '🐐 Keçi / Oğlak'} · ${escapeHtml(v.category)}</div>
                </div>
                ${v.mandatory ? `<span class="badge badge-dark">Zorunlu</span>` : `<span class="badge badge-green">Önerilen</span>`}
              </div>
              <p class="small" style="margin-bottom:8px;"><strong>Ne işe yarar?</strong> ${escapeHtml(v.purpose)}</p>
              <p class="small" style="margin-bottom:4px;"><strong>Kaç doz / ne zaman?</strong> ${escapeHtml(v.totalDoses)}${v.firstDueDays !== null ? ` (İlk: ~${v.firstDueDays}. gün)` : ''}</p>
              <p class="small" style="margin-bottom:4px;"><strong>Tekrar:</strong> ${escapeHtml(v.repeatLabel)}</p>
              <p class="small" style="margin-bottom:6px;"><strong>Uygulama:</strong> ${escapeHtml(v.route)}</p>
              <p class="small muted">ℹ️ ${escapeHtml(v.notes)}</p>
            </div>
          `).join('')}
        </div>
      `;
    }
  }

  // ---------------- RENDER: GÜNLÜK BAKIM ----------------
  function renderCare() {
    const done = getTodayDoneTasks();
    const prog = getCareProgress();

    document.getElementById('care-date-label').textContent = `${formatDateTR(todayISO())} tarihli günlük ahır rutini (Her gün otomatik yeni liste başlar)`;
    document.getElementById('care-progress-text').textContent = `${prog.count} / ${prog.total} (%${prog.pct})`;
    document.getElementById('care-progress-bar').style.width = `${prog.pct}%`;

    const periods = [
      { key: 'sabah', label: '🌅 Sabah Bakımı (06:00 – 09:00)' },
      { key: 'ogle', label: '☀️ Öğle Kontrolü (12:00 – 14:30)' },
      { key: 'aksam', label: '🌙 Akşam Bakımı (17:30 – 21:00)' }
    ];

    const container = document.getElementById('care-periods-container');
    container.innerHTML = periods.map((p) => {
      const tasks = DATA.DAILY_CARE_TASKS.filter((t) => t.period === p.key);
      return `
        <div class="card care-period-card">
          <h3>${p.label}</h3>
          ${tasks.map((t) => {
            const isChecked = done.includes(t.id);
            return `
              <label class="task-item ${isChecked ? 'checked' : ''}">
                <input type="checkbox" data-task-id="${t.id}" ${isChecked ? 'checked' : ''} />
                <div class="task-body">
                  <div class="task-title">${escapeHtml(t.title)}</div>
                  <div class="task-detail">${escapeHtml(t.detail)}</div>
                </div>
                <span class="badge badge-gray">${escapeHtml(t.group)}</span>
              </label>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    container.querySelectorAll('input[data-task-id]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const list = getTodayDoneTasks();
        const id = cb.dataset.taskId;
        if (cb.checked) {
          if (!list.includes(id)) list.push(id);
        } else {
          const idx = list.indexOf(id);
          if (idx >= 0) list.splice(idx, 1);
        }
        saveState();
        renderAll();
      });
    });

    const guideGrid = document.getElementById('care-guide-grid');
    if (!guideGrid.dataset.ready) {
      guideGrid.dataset.ready = '1';
      guideGrid.innerHTML = DATA.CARE_GUIDE_CARDS.map((g) => `
        <div class="card" style="margin:0;">
          <h3>${g.icon} ${escapeHtml(g.title)}</h3>
          <ul class="guide-list">
            ${g.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
          </ul>
        </div>
      `).join('');
    }
  }

  // ---------------- RENDER: HASTALIK ARAMA MOTORU ----------------
  function initSymptomChips() {
    const popular = ['ishal', 'ateş', 'öksürük', 'şişkinlik', 'topallık', 'meme şişliği', 'iştahsızlık', 'ayağa kalkamama', 'dönme', 'ağız yarası', 'göz akıntısı', 'yavru atma', 'idrar yapamama', 'ani ölüm'];
    const wrap = document.getElementById('symptom-chips');
    wrap.innerHTML = popular.map((s) => `<button type="button" class="symptom-chip" data-sym="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('');
    wrap.querySelectorAll('[data-sym]').forEach((btn) => {
      btn.addEventListener('click', () => {
        diseaseQuery = btn.dataset.sym;
        document.getElementById('disease-search-input').value = diseaseQuery;
        renderDiseases();
      });
    });
  }

  // Basit yazım hatası toleransı (Damerau-Benzeri mesafe)
  function levenshtein(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const m = [];
    for (let i = 0; i <= a.length; i++) m[i] = [i];
    for (let j = 0; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + cost);
      }
    }
    return m[a.length][b.length];
  }

  function scoreDisease(d, rawQuery) {
    const qFold = trFold(rawQuery);
    if (!qFold) return 1;
    const tokens = qFold.split(' ').filter(Boolean);
    const nameFold = trFold(d.name);
    const symFold = trFold(d.symptoms.join(' '));
    const causesFold = trFold(d.causes);
    const allFold = trFold(`${d.name} ${d.symptoms.join(' ')} ${d.causes} ${d.firstAid.join(' ')} ${d.prevention} ${d.species.join(' ')}`);
    const words = allFold.split(' ');

    let totalScore = 0;
    for (const tok of tokens) {
      let best = 0;
      if (nameFold.includes(tok)) best = 10;
      else if (symFold.includes(tok)) best = 8;
      else if (causesFold.includes(tok)) best = 4;
      else if (allFold.includes(tok)) best = 2;
      else if (tok.length >= 4) {
        // Küçük yazım hatası kontrolü (ör: isahl -> ishal)
        const closeWord = words.some((w) => w.length >= 4 && levenshtein(tok, w) <= (tok.length >= 6 ? 2 : 1));
        if (closeWord) best = 3;
      }
      if (best === 0) return 0; // tüm kelimeler eşleşsin
      totalScore += best;
    }
    return totalScore;
  }

  function highlightText(text, query) {
    const raw = String(text ?? '');
    const q = trFold(query);
    if (!q) return escapeHtml(raw);
    const tokens = q.split(' ').filter((t) => t.length >= 2);
    if (tokens.length === 0) return escapeHtml(raw);
    const pattern = tokens.map((t) => {
      return t
        .replace(/i/g, '[iıİI]')
        .replace(/g/g, '[gğGĞ]')
        .replace(/u/g, '[uüUÜ]')
        .replace(/s/g, '[sşSŞ]')
        .replace(/o/g, '[oöOÖ]')
        .replace(/c/g, '[cçCÇ]');
    }).join('|');
    try {
      const re = new RegExp(`(${pattern})`, 'gi');
      let result = '';
      let lastIdx = 0;
      let match;
      while ((match = re.exec(raw)) !== null) {
        if (match[0].length === 0) {
          re.lastIndex++;
          continue;
        }
        result += escapeHtml(raw.slice(lastIdx, match.index));
        result += `<mark>${escapeHtml(match[0])}</mark>`;
        lastIdx = match.index + match[0].length;
      }
      result += escapeHtml(raw.slice(lastIdx));
      return result;
    } catch (_) {
      return escapeHtml(raw);
    }
  }

  function renderDiseases() {
    const clearBtn = document.getElementById('disease-search-clear');
    clearBtn.hidden = !diseaseQuery.trim();

    const ranked = DATA.DISEASES
      .filter((d) => {
        if (diseaseSpeciesFilter === 'acil') return d.severity === 'acil';
        if (diseaseSpeciesFilter === 'zoonoz') return d.zoonosis === true;
        if (diseaseSpeciesFilter !== 'all') return d.species.includes(diseaseSpeciesFilter);
        return true;
      })
      .map((d) => ({ d, score: scoreDisease(d, diseaseQuery) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const sevRank = { acil: 0, yuksek: 1, orta: 2 };
        return sevRank[a.d.severity] - sevRank[b.d.severity];
      });

    document.getElementById('disease-count-label').textContent = `${ranked.length} sonuç gösteriliyor`;
    const grid = document.getElementById('diseases-grid');

    if (ranked.length === 0) {
      grid.innerHTML = `<div class="empty-state full-span">Aradığınız belirtiyle eşleşen kayıt bulunamadı. Farklı bir kelime deneyin (örn: <em>ishal, ateş, öksürük, şişkinlik, meme, ayak</em>).</div>`;
      return;
    }

    const spLabel = { sigir: 'Sığır', buzagi: 'Buzağı', keci: 'Keçi', oglak: 'Oğlak' };

    grid.innerHTML = ranked.map(({ d }) => {
      const sevCls = d.severity === 'acil' ? 'badge-red' : d.severity === 'yuksek' ? 'badge-amber' : 'badge-blue';
      return `
        <article class="disease-card ${d.severity}" data-disease-id="${d.id}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <h3>${highlightText(d.name, diseaseQuery)}</h3>
            <span class="badge ${sevCls}">${escapeHtml(d.severityLabel)}</span>
          </div>
          <div class="tag-row">
            ${d.species.map((s) => `<span class="badge badge-gray">${spLabel[s] || s}</span>`).join('')}
            ${d.notifiable ? `<span class="badge badge-dark">İhbarı Mecburi</span>` : ''}
            ${d.zoonosis ? `<span class="badge badge-amber">⚠️ İnsana Bulaşabilir</span>` : ''}
          </div>
          <div class="small muted"><strong>Belirtiler:</strong> ${highlightText(d.symptoms.slice(0, 6).join(', '), diseaseQuery)}</div>
          <div class="small"><strong>İlk Adım:</strong> ${highlightText(d.firstAid[0], diseaseQuery)}</div>
          <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:4px;">
            <span class="small muted">Detay &amp; yapılmaması gerekenler</span>
            <span class="btn-link small" style="padding:0;">İncele →</span>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-disease-id]').forEach((card) => {
      card.addEventListener('click', () => openDiseaseModal(card.dataset.diseaseId));
    });
  }

  // ---------------- MODALLAR ----------------
  function openModal(id) {
    document.getElementById(id).hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  function openAnimalModal(animalId) {
    const isNew = !animalId;
    const form = document.getElementById('animal-form');
    form.reset();
    document.getElementById('animal-modal-title').textContent = isNew ? 'Yeni Hayvan Ekle' : 'Hayvan Bilgilerini Düzenle';
    document.getElementById('btn-delete-animal').hidden = isNew;

    if (isNew) {
      document.getElementById('af-id').value = '';
      document.getElementById('af-birthdate').value = todayISO();
      document.getElementById('af-weight').value = 50;
      document.getElementById('af-stage').value = 'yavru';
      document.getElementById('af-status').value = 'buyume';
      document.getElementById('af-yield').value = 0;
    } else {
      const a = state.animals.find((x) => x.id === animalId);
      if (!a) return;
      document.getElementById('af-id').value = a.id;
      document.getElementById('af-name').value = a.name;
      document.getElementById('af-tag').value = a.tag || '';
      document.getElementById('af-species').value = a.species;
      document.getElementById('af-breed').value = a.breed;
      document.getElementById('af-stage').value = a.stage;
      document.getElementById('af-gender').value = a.gender;
      document.getElementById('af-birthdate').value = a.birthDate;
      document.getElementById('af-weight').value = a.weightKg;
      document.getElementById('af-status').value = a.status;
      document.getElementById('af-yield').value = a.dailyMilkYield || 0;
      document.getElementById('af-notes').value = a.notes || '';
    }
    openModal('animal-modal');
  }

  function openVaccineModal(key, schedule) {
    const ev = schedule.find((x) => x.key === key);
    if (!ev) return;
    document.getElementById('vf-key').value = key;
    document.getElementById('vaccine-modal-title').textContent = ev.rec ? 'Aşı Kaydını Düzenle' : 'Aşıyı Yapıldı İşaretle';
    document.getElementById('vf-summary').innerHTML = `
      <strong>${escapeHtml(ev.animal.name)}</strong> (${escapeHtml(ev.animal.breed)})<br/>
      <strong>${escapeHtml(ev.vac.name)}</strong> — ${escapeHtml(ev.doseLabel)}<br/>
      <span class="small muted">Doz: ${escapeHtml(ev.vac.totalDoses)} · Yol: ${escapeHtml(ev.vac.route)}</span>
    `;
    document.getElementById('vf-date').value = ev.rec ? ev.rec.doneDate : todayISO();
    document.getElementById('vf-note').value = ev.rec ? (ev.rec.note || '') : '';
    document.getElementById('btn-undo-vaccine').hidden = !ev.rec;
    openModal('vaccine-modal');
  }

  function openDiseaseModal(id) {
    const d = DATA.DISEASES.find((x) => x.id === id);
    if (!d) return;
    const sevCls = d.severity === 'acil' ? 'badge-red' : d.severity === 'yuksek' ? 'badge-amber' : 'badge-blue';
    const spLabel = { sigir: 'Sığır / İnek', buzagi: 'Buzağı', keci: 'Keçi', oglak: 'Oğlak' };

    document.getElementById('disease-modal-header').innerHTML = `
      <h2>${escapeHtml(d.name)}</h2>
      <div class="tag-row" style="margin-top:6px;">
        <span class="badge ${sevCls}">${escapeHtml(d.severityLabel)}</span>
        ${d.species.map((s) => `<span class="badge badge-gray">${spLabel[s] || s}</span>`).join('')}
        ${d.notifiable ? `<span class="badge badge-dark">İhbarı Mecburi</span>` : ''}
        ${d.zoonosis ? `<span class="badge badge-amber">⚠️ İnsana Bulaşabilir (Zoonoz)</span>` : ''}
      </div>
    `;

    document.getElementById('disease-modal-body').innerHTML = `
      <div class="detail-section">
        <h4>🔎 Tipik Belirtiler</h4>
        <div class="tag-row">${d.symptoms.map((s) => `<span class="sym-tag">${escapeHtml(s)}</span>`).join('')}</div>
      </div>
      <div class="detail-section">
        <h4>🦠 Olası Nedenler</h4>
        <p class="small">${escapeHtml(d.causes)}</p>
      </div>
      <div class="detail-section good">
        <h4>✅ Veteriner Gelene Kadar Yapılabilecek Güvenli İlk Yardım</h4>
        <ul>${d.firstAid.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
      </div>
      <div class="detail-section danger">
        <h4>⛔ Kesinlikle Yapılmaması Gerekenler</h4>
        <ul>${d.avoid.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
      </div>
      <div class="detail-section">
        <h4>🛡️ Korunma &amp; Aşı</h4>
        <p class="small">${escapeHtml(d.prevention)}</p>
      </div>
      <div class="alert-box alert-info" style="margin:0;">
        <strong>Veteriner Notu:</strong> ${escapeHtml(d.vetNote)} Kesin tanı ve reçeteli ilaç seçimi yalnızca veteriner hekim tarafından yapılmalıdır.
      </div>
    `;
    openModal('disease-modal');
  }

  // ---------------- OLAY DİNLEYİCİLERİ ----------------
  function bindEvents() {
    // Ana menü ve mobil alt menü
    document.querySelectorAll('.nav-item, .bnav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.goto));
    });

    // Mobil menü
    document.getElementById('btn-menu').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-backdrop').classList.add('open');
    });
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    const mobileAddBtn = document.getElementById('btn-mobile-add');
    if (mobileAddBtn) {
      mobileAddBtn.addEventListener('click', () => openAnimalModal(null));
    }
    document.getElementById('btn-quick-search').addEventListener('click', () => {
      switchTab('diseases');
      setTimeout(() => document.getElementById('disease-search-input').focus(), 100);
    });

    // Dashboard hızlı hastalık arama
    const goSearch = () => {
      const q = document.getElementById('dashboard-search-input').value.trim();
      diseaseQuery = q;
      document.getElementById('disease-search-input').value = q;
      switchTab('diseases');
      renderDiseases();
    };
    document.getElementById('dashboard-search-btn').addEventListener('click', goSearch);
    document.getElementById('dashboard-search-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') goSearch();
    });

    // Yazdır & Hayvan Ekle
    document.getElementById('btn-print').addEventListener('click', () => window.print());
    document.getElementById('btn-add-animal').addEventListener('click', () => openAnimalModal(null));

    // Hayvan filtreleri
    document.querySelectorAll('#animal-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#animal-filters .chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        animalFilter = chip.dataset.filter;
        renderAnimals(buildVaccineSchedule());
      });
    });
    document.getElementById('animal-search').addEventListener('input', (e) => {
      animalSearchQuery = e.target.value;
      renderAnimals(buildVaccineSchedule());
    });

    // Beslenme alt sekmeleri
    document.querySelectorAll('#feeding-subtabs .subtab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#feeding-subtabs .subtab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const id = `feed-${tab.dataset.sub}`;
        document.querySelectorAll('#tab-feeding .subpanel').forEach((p) => p.classList.toggle('active', p.id === id));
      });
    });

    // Aşı alt sekmeleri
    document.querySelectorAll('#vaccine-subtabs .subtab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#vaccine-subtabs .subtab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const id = tab.dataset.vsub === 'schedule' ? 'vaccine-schedule-panel' : 'vaccine-catalog-panel';
        document.querySelectorAll('#tab-vaccines .subpanel').forEach((p) => p.classList.toggle('active', p.id === id));
      });
    });

    // Aşı filtreleri
    document.querySelectorAll('#vaccine-status-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#vaccine-status-filters .chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        vaccineStatusFilter = chip.dataset.vfilter;
        renderVaccines(buildVaccineSchedule());
      });
    });
    document.getElementById('reminder-window').addEventListener('change', (e) => {
      state.reminderWindowDays = Number(e.target.value) || 14;
      saveState();
      renderAll();
    });
    document.getElementById('vaccine-animal-filter').addEventListener('change', (e) => {
      vaccineAnimalFilter = e.target.value;
      renderVaccines(buildVaccineSchedule());
    });
    document.getElementById('btn-test-sound').addEventListener('click', () => {
      playChime();
      showToast('🔊 Aşı hatırlatma sesi test edildi.');
    });

    // Günlük bakım sıfırla
    document.getElementById('btn-reset-care').addEventListener('click', () => {
      if (!confirm('Bugünkü bakım işaretlerini temizlemek istediğinize emin misiniz?')) return;
      state.dailyCare[todayISO()] = [];
      saveState();
      renderAll();
      showToast('Bugünkü bakım listesi temizlendi.');
    });

    // Hastalık arama
    document.getElementById('disease-search-input').addEventListener('input', (e) => {
      diseaseQuery = e.target.value;
      renderDiseases();
    });
    document.getElementById('disease-search-clear').addEventListener('click', () => {
      diseaseQuery = '';
      document.getElementById('disease-search-input').value = '';
      renderDiseases();
    });
    document.querySelectorAll('#disease-species-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#disease-species-filters .chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        diseaseSpeciesFilter = chip.dataset.dspecies;
        renderDiseases();
      });
    });

    // Modallar kapatma
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });

    // Hayvan türü seçilince ırk önerisi
    document.getElementById('af-species').addEventListener('change', (e) => {
      const breedEl = document.getElementById('af-breed');
      if (e.target.value === 'keci') breedEl.value = 'Keçi';
      else if (breedEl.value === 'Keçi') breedEl.value = 'Simental';
    });

    // Hayvan kaydet
    document.getElementById('animal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('af-id').value;
      const obj = {
        id: id || `hayvan-${Date.now()}`,
        name: document.getElementById('af-name').value.trim(),
        tag: document.getElementById('af-tag').value.trim(),
        species: document.getElementById('af-species').value,
        breed: document.getElementById('af-breed').value,
        stage: document.getElementById('af-stage').value,
        gender: document.getElementById('af-gender').value,
        birthDate: document.getElementById('af-birthdate').value,
        weightKg: Number(document.getElementById('af-weight').value) || 50,
        status: document.getElementById('af-status').value,
        dailyMilkYield: Number(document.getElementById('af-yield').value) || 0,
        notes: document.getElementById('af-notes').value.trim()
      };
      if (id) {
        const idx = state.animals.findIndex((a) => a.id === id);
        if (idx >= 0) state.animals[idx] = obj;
        showToast(`"${obj.name}" güncellendi.`);
      } else {
        state.animals.push(obj);
        showToast(`"${obj.name}" sürüye eklendi.`);
      }
      saveState();
      closeModal('animal-modal');
      renderAll();
    });

    // Hayvan sil
    document.getElementById('btn-delete-animal').addEventListener('click', () => {
      const id = document.getElementById('af-id').value;
      const target = state.animals.find((a) => a.id === id);
      if (!target) return;
      if (!confirm(`"${target.name}" kaydını silmek istediğinize emin misiniz?`)) return;
      state.animals = state.animals.filter((a) => a.id !== id);
      saveState();
      closeModal('animal-modal');
      renderAll();
      showToast(`"${target.name}" silindi.`);
    });

    // Aşı kaydet
    document.getElementById('vaccine-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const key = document.getElementById('vf-key').value;
      state.vaccineRecords[key] = {
        doneDate: document.getElementById('vf-date').value,
        note: document.getElementById('vf-note').value.trim()
      };
      saveState();
      closeModal('vaccine-modal');
      renderAll();
      showToast('✅ Aşı kaydı güncellendi.');
    });

    // Aşı geri al
    document.getElementById('btn-undo-vaccine').addEventListener('click', () => {
      const key = document.getElementById('vf-key').value;
      delete state.vaccineRecords[key];
      saveState();
      closeModal('vaccine-modal');
      renderAll();
      showToast('Aşı kaydı geri alındı.');
    });

    // Tarayıcı bildirimleri
    document.getElementById('btn-notify').addEventListener('click', async () => {
      if (!('Notification' in window)) {
        showToast('Bu tarayıcı masaüstü bildirimini desteklemiyor. Uygulama içi hatırlatmalar aktif.');
        playChime();
        return;
      }
      if (state.notificationsEnabled) {
        state.notificationsEnabled = false;
        saveState();
        renderAll();
        showToast('Masaüstü bildirimleri kapatıldı.');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        state.notificationsEnabled = true;
        state.lastNotifiedDate = null;
        saveState();
        renderAll();
        playChime();
        showToast('🔔 Bildirimler açıldı! Aşı zamanı geldiğinde uyarılacaksınız.');
      } else {
        showToast('Bildirim izni verilmedi. Uygulama içi hatırlatma bandı her zaman açıktır.');
      }
    });

    // Yedek alma
    document.getElementById('btn-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ahir-takip-yedek-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Yedek dosyası indirildi.');
    });

    // Yedek yükleme
    document.getElementById('btn-import').addEventListener('click', () => {
      document.getElementById('input-import').click();
    });
    document.getElementById('input-import').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.animals)) throw new Error('Geçersiz dosya');
          state = Object.assign(createDefaultState(), parsed);
          saveState();
          renderAll();
          showToast('Yedek başarıyla geri yüklendi.');
        } catch (_) {
          showToast('Hata: Geçerli bir Ahır Takip yedek dosyası seçin.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Sıfırlama
    document.getElementById('btn-reset').addEventListener('click', () => {
      if (!confirm('Tüm değişiklikleri silip başlangıçtaki 11 hayvanlık sürüye dönmek istiyor musunuz?')) return;
      state = createDefaultState();
      saveState();
      renderAll();
      showToast('Uygulama varsayılan verilere sıfırlandı.');
    });

    // ESC ile modal kapat
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop').forEach((m) => (m.hidden = true));
        closeMobileSidebar();
      }
    });
  }

  // ---------------- BAŞLAT ----------------
  initSymptomChips();
  bindEvents();
  renderAll();
})();
