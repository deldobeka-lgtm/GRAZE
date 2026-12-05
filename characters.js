// 10 Heroes Registry & Animated Minimalist Circle Preview Renderer
window.GrazeCharacters = (() => {
  const HEROES = [
    {
      id: 0, code: '01', name: 'Вектор', role: 'Мобильность / Спидран',
      speed: 105, size: 100, fill: '#E5E7EB', outline: '#FFFFFF', style: 'vector',
      passive: { name: 'Разгон', desc: 'При непрерывном движении без касания стен скорость плавно растёт до +8% → +20%. При остановке или ударе о стену бонус мгновенно сбрасывается.' },
      z: { name: 'Рывок', desc: 'Резкий проскок 0.15с сквозь вражеские шары (окончание внутри шара смертельно). Дистанция растёт с уровнем. КД: 5.5 → 3.0с.' },
      x: { name: 'Якорь', desc: 'Ставит на полу метку на 4.0 → 8.0с. Повторное X мгновенно возвращает на метку и даёт 0.25с неуязвимости. КД: 12.0 → 7.0с.' }
    },
    {
      id: 1, code: '02', name: 'Монолит', role: 'Танк / Защита',
      speed: 95, size: 105, fill: '#B47B48', outline: '#E6B88A', style: 'monolith',
      passive: { name: 'Тяжесть', desc: 'Снижает влияние ветра, гравитации, льда и замедления от Cryo-шаров на 25% → 70%.' },
      z: { name: 'Стазис', desc: 'Замирает на месте и становится неуязвимым на 1.2 → 2.4с, отражая вражеские шары как твёрдая стена. Повторное Z отменяет. КД: 8.0 → 5.0с.' },
      x: { name: 'Отброс', desc: 'Короткая круговая ударная волна вокруг героя, физически отталкивающая ближайшие шары в стороны. КД: 10.0 → 6.0с.' }
    },
    {
      id: 2, code: '03', name: 'Маяк', role: 'Саппорт / Спасение',
      speed: 102, size: 95, fill: '#6EE7B7', outline: '#BDF7DE', style: 'beacon',
      passive: { name: 'Замедление угасания', desc: 'Пока Маяк жив, таймер смерти упавших союзников тикает медленнее на 20% → 55%, а радиус возрождения выше на +30% → +90% (в Solo: +3% → +9% скорости).' },
      z: { name: 'Купол покоя', desc: 'Статичная стеклянная зона на 2.0 → 3.5с, замедляющая все вражеские шары внутри на 35% → 65%. КД: 10.0 → 6.5с.' },
      x: { name: 'Трос', desc: 'Только из опасной зоны притягивает ближайшего упавшего тиммейта прямо к себе. Из сейф-зоны или в Solo даёт импульс скорости +25% → +45% на 1.5 → 2.2с. КД: 12.0 → 7.5с.' }
    },
    {
      id: 3, code: '04', name: 'Фантом', role: 'Хай-скилл / Микроконтроль',
      speed: 100, size: 90, fill: 'rgba(156, 163, 175, 0.28)', outline: '#F8FAFC', style: 'phantom',
      passive: { name: 'Близкий контакт (Graze)', desc: 'Близкий пролёт мимо шара (внутренний КД 0.4с) без ускорения срезает КД Z и X себе на -0.25 → -0.65с и всей команде на арене на -0.15 → -0.40с.' },
      z: { name: 'Фаза', desc: 'Нематериальность на 1.0 → 2.5с со свободным проходом сквозь врагов (скорость снижена на -15%). КД: 9.0 → 4.5с.' },
      x: { name: 'Сдвиг', desc: 'Мгновенный короткий телепорт в сторону движения или курсора сквозь шары и внутренние стены лабиринта. КД: 9.0 → 5.5с.' }
    },
    {
      id: 4, code: '05', name: 'Призма', role: 'Контроль / Зонирование',
      speed: 100, size: 100, fill: '#7DD3FC', outline: '#D6F2FF', style: 'prism',
      passive: { name: 'Преломление', desc: 'Каждый вражеский шар, отскочивший от барьера или щита Призмы, замедляется на 15% → 40% на 2.0с.' },
      z: { name: 'Хрупкий барьер', desc: 'Ставит поперёк движения короткую стеклянную стену (1 → 3 удара шаров). Игроки проходят свободно, шары рикошетят. КД: 8.0 → 4.5с.' },
      x: { name: 'Отражение', desc: 'Запускает вперёд движущийся стеклянный щит на 1.0 → 1.5с, сдувающий шары и пробивающий узкий коридор. КД: 11.0 → 6.5с.' }
    },
    {
      id: 5, code: '06', name: 'Атом', role: 'Микроконтроль / Размеры',
      speed: 100, size: 90, fill: '#3B5998', outline: '#94B8F8', style: 'atom',
      passive: { name: 'Сжатие', desc: 'Пока зажата клавиша замедления (Shift), визуальный размер и хитбокс Атома дополнительно уменьшаются на -4% → -9%.' },
      z: { name: 'Микроформа', desc: 'Уменьшает размер и хитбокс Атома на -40% на 4.0 → 10.0с при сохранении полной скорости движения. КД: 14.0 → 6.0с (строго после окончания).' },
      x: { name: 'Деформация', desc: 'Круговой импульс, сжимающий ближайшие вражеские шары и их реальные хитбоксы на -25% → -45% на 3.0 → 5.0с. КД: 12.0 → 7.0с.' }
    },
    {
      id: 6, code: '07', name: 'Импульс', role: 'Прорыв / Отключение шаров',
      speed: 100, size: 100, fill: '#A78BFA', outline: '#DDD1FF', style: 'impulse',
      passive: { name: 'Остаточный заряд', desc: 'Вражеские шары, попавшие под Z или X Импульса, после окончания эффекта ещё 1.5с замедлены на 10% → 25%.' },
      z: { name: 'Пробой', desc: 'Выпускает вперёд быструю волну. Задетые шары становятся полупрозрачными и безопасными для всех игроков на 1.2 → 2.4с. КД: 9.0 → 5.0с.' },
      x: { name: 'Стоп-кадр', desc: 'Полностью останавливает ближайшие вражеские шары на месте на 0.8 → 1.8с (при касании они остаются смертельны). КД: 11.0 → 6.5с.' }
    },
    {
      id: 7, code: '08', name: 'Эгида', role: 'Щиты / Парирование',
      speed: 75, size: 100, fill: '#D6C7A9', outline: '#F6EEDF', style: 'aegis',
      passive: { name: 'Запас прочности', desc: 'Автоматически генерирует щит на 1 смертельное касание (+0.6с неуязвимости при срабатывании). Перезарядка: 35.0 → 18.0с.' },
      z: { name: 'Покров', desc: 'Вешает временный щит на 1 касание на ближайшего живого тиммейта (в Solo — на себя) на 2.5 → 4.5с. КД: 14.0 → 8.5с.' },
      x: { name: 'Парирование', desc: 'Открывает окно 0.5 → 1.0с: при касании шар отлетает обратно, Эгида получает 0.8с неуязвимости, а КД срезается вдвое. КД: 9.0 → 5.0с.' }
    },
    {
      id: 8, code: '09', name: 'Гравитон', role: 'Манипуляция траекториями',
      speed: 98, size: 100, fill: '#6366F1', outline: '#B4B6FF', style: 'graviton',
      passive: { name: 'Сгущение', desc: 'Шары, задетые Z или X, ещё 1.5 → 3.0с слегка притягиваются друг к другу, сбиваясь в плотные группы и освобождая коридоры.' },
      z: { name: 'Стяжка', desc: 'Бросает вперёд гравитационную точку на 1.5 → 3.0с, притягивающую и удерживающую ближайшие шары вокруг себя. КД: 11.0 → 6.5с.' },
      x: { name: 'Снос к бортам', desc: 'Резко прижимает ближайшие шары к верхнему и нижнему краю арены на 0.8 → 1.5с, пробивая проход по центру. КД: 10.0 → 6.0с.' }
    },
    {
      id: 9, code: '10', name: 'Глитч', role: 'Максимальный рандом / Хаос',
      speed: 100, size: 100, fill: '#4B5563', outline: '#E5E7EB', style: 'glitch',
      passive: { name: 'Переброс', desc: 'В начале новой арены (кэшируется без абуза) роллит модификатор: +скорость, -размер, -КД или щит. С Lv3 без дебаффов, на Lv5 — 2 баффа.' },
      z: { name: 'Мимикрия', desc: 'Мгновенно кастует случайную активную Z или X способность одного из остальных 9 героев на своём уровне Z. КД: 8.5 → 4.5с.' },
      x: { name: 'Рулетка', desc: 'Событие хаоса: Джекпот, Тайм-фриз, Откат Z команде, Тролль-ролл или Пшик (КД 1.5с). Шанс плюса растёт с 50% до 85%. КД: 11.0 → 6.0с.' }
    }
  ];

  const GLITCH_COLORS = ['#E5E7EB', '#B47B48', '#6EE7B7', '#7DD3FC', '#A78BFA', '#D6C7A9', '#6366F1'];

  let previewCanvas = null;
  let previewCtx = null;
  let activeHero = HEROES[0];
  let rafId = null;

  function drawHeroPreview(timeSec) {
    if (!previewCanvas || !previewCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = previewCanvas.clientWidth || 220;
    const cssH = previewCanvas.clientHeight || 220;
    if (previewCanvas.width !== Math.round(cssW * dpr) || previewCanvas.height !== Math.round(cssH * dpr)) {
      previewCanvas.width = Math.round(cssW * dpr);
      previewCanvas.height = Math.round(cssH * dpr);
    }

    const ctx = previewCtx;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const cx = cssW * 0.5;
    const cy = cssH * 0.5;
    const h = activeHero;
    const baseR = 36 * (h.size / 100);

    // Subtle measurement crosshair lines (1px dark minimalism)
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 16); ctx.lineTo(cx, cssH - 16);
    ctx.moveTo(16, cy); ctx.lineTo(cssW - 16, cy);
    ctx.stroke();

    let outlineCol = h.outline;
    if (h.style === 'glitch') {
      const idx = Math.floor(timeSec * 1.4) % GLITCH_COLORS.length;
      outlineCol = GLITCH_COLORS[idx];
    }

    // Character-specific outer rings
    if (h.style === 'vector') {
      ctx.strokeStyle = 'rgba(229, 231, 235, 0.35)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i <= 3; i++) {
        const off = i * 11 + Math.sin(timeSec * 3.2) * 2;
        ctx.beginPath();
        ctx.arc(cx - off, cy, baseR * (1 - i * 0.14), Math.PI * 0.68, Math.PI * 1.32);
        ctx.stroke();
      }
    } else if (h.style === 'beacon') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(timeSec * 0.45);
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (h.style === 'phantom') {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + 18, 0, Math.PI * 2);
      ctx.stroke();
    } else if (h.style === 'aegis') {
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 2.4);
      ctx.strokeStyle = `rgba(246, 238, 223, ${0.45 + 0.45 * pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.30, 0, Math.PI * 2);
      ctx.stroke();
    } else if (h.style === 'graviton') {
      const orbitR = baseR * 1.48;
      ctx.strokeStyle = 'rgba(180, 182, 255, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      ctx.stroke();
      const ang = timeSec * 1.35;
      ctx.fillStyle = '#C7C9FF';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * orbitR, cy + Math.sin(ang) * orbitR, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core crisp circle
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.fillStyle = h.fill;
    ctx.fill();
    ctx.lineWidth = h.style === 'monolith' ? 3 : 1.8;
    ctx.strokeStyle = outlineCol;
    ctx.stroke();

    // Inner details
    if (h.style === 'prism') {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR - 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(214, 242, 255, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (h.style === 'atom') {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    } else if (h.style === 'impulse') {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 0.56, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(221, 209, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }

  function startPreviewLoop(canvas) {
    previewCanvas = canvas;
    previewCtx = canvas ? canvas.getContext('2d') : null;
    if (rafId) cancelAnimationFrame(rafId);
    function tick(ms) {
      drawHeroPreview(ms * 0.001);
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  return {
    HEROES,
    setActiveHero(id) {
      activeHero = HEROES.find(x => x.id === id) || HEROES[0];
      return activeHero;
    },
    startPreviewLoop
  };
})();
