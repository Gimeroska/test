// Общее преобразование цветов и расчёт контраста по WCAG 2.2 (sRGB).
const ColorMath = (() => {
  function hsv(h, s, v) {
    const component = n => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))));
    };
    return [component(5), component(3), component(1)];
  }
  const hex = rgb => '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('').toUpperCase();
  const rgb = code => code.slice(1).match(/../g).map(pair => parseInt(pair, 16));
  function luminance(channels) {
    const [r, g, b] = channels.map(value => {
      const c = value / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  }
  function contrast(first, second) {
    const a = luminance(first), b = luminance(second);
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  }
  // Округление вниз не завышает пограничное значение до проходного.
  const format = ratio => (Math.floor((ratio + 1e-10) * 100) / 100).toFixed(2).replace('.', ',') + ':1';
  return { hsv, hex, rgb, contrast, format };
})();

(() => {
  const { hsv, hex, contrast, format } = ColorMath;
  const get = selector => document.querySelector(selector);
  const disc = get('#disc'), canvas = disc.querySelector('canvas');
  const brightness = get('#brightness'), fix = get('#fix');
  let hue = 235, saturation = .83, value = .96, corrected = false;
  const radians = Math.PI / 180;
  const wrap = h => (h % 360 + 360) % 360;

  // Геометрия диска HSV. Оттенок задаёт угол, насыщенность — расстояние от центра.
  function paint() {
    const ctx = canvas.getContext('2d');
    const size = canvas.width, radius = size / 2;
    const pixels = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - radius, dy = y - radius;
        const s = Math.min(1, Math.hypot(dx, dy) / radius);
        const h = wrap(Math.atan2(dx, -dy) / radians);
        const i = 4 * (y * size + x);
        pixels.data.set(hsv(h, s, 1), i);
        pixels.data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }
  function sample(id, marker, rgb, direction) {
    const card = get(id), code = hex(rgb), point = get(marker);
    point.style.left = 50 + direction * 50 * saturation * Math.sin(hue * radians) + '%';
    point.style.top = 50 - direction * 50 * saturation * Math.cos(hue * radians) + '%';
    point.style.background = code;
    card.style.setProperty('--pigment', code);
    card.dataset.copy = code;
    card.title = 'Скопировать ' + code;
    card.querySelector('strong').textContent = code;
    card.querySelector('small').textContent = 'RGB ' + rgb.join(', ');
  }

  function update() {
    const a = hsv(hue, saturation, value), b = hsv(wrap(hue + 180), saturation, value);
    sample('#base', '#point-a', a, 1);
    sample('#opposite', '#point-b', b, -1);
    canvas.style.filter = 'brightness(' + value + ')';
    get('.axis').style.width = 100 * saturation + '%';
    get('.axis').style.transform = 'translate(-50%, -50%) rotate(' + (hue - 90) + 'deg)';
    disc.setAttribute('aria-valuenow', hue);
    disc.setAttribute('aria-valuetext', hue + '°, насыщенность ' + Math.round(saturation * 100) + '%');
    get('#value').textContent = brightness.value + '%';
    brightness.style.background = 'linear-gradient(90deg, black,' + hex(hsv(hue, saturation, 1)) + ')';

    // Тестируем выбранную пару или оставляем фон и подбираем чёрный / белый текст.
    const black = [0,0,0], white = [255,255,255];
    const best = contrast(a, black) >= contrast(a, white) ? black : white;
    const text = corrected ? best : b;
    const ratio = contrast(a, text);
    const example = get('#example');
    example.style.backgroundColor = hex(a);
    example.style.color = hex(text);
    get('#ratio').textContent = 'Контраст ' + format(ratio);
    get('#verdict').textContent = corrected ? 'Текст ' + hex(text) + ' на фоне ' + hex(a) + '.'
      : ratio >= 4.5 ? 'Подходит для обычного текста.'
      : ratio >= 3 ? 'Только для крупного текста.' : 'Слабый контраст даже для заголовка.';
    fix.textContent = corrected ? 'Вернуть исходную пару' : 'Подобрать читаемый текст';
    fix.setAttribute('aria-pressed', corrected);
  }

  // Захват указателя позволяет продолжать жест за границей круга.
  let pointer = null, offset = 0;
  function drag(event) {
    if (pointer !== event.pointerId) return;
    const rect = disc.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    saturation = Math.min(1, Math.hypot(x, y) * 2 / rect.width);
    if (saturation > .005) hue = wrap(Math.round(Math.atan2(x, -y) / radians) + offset);
    corrected = false;
    update();
  }
  disc.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0) return;
    const marker = get('#point-b').getBoundingClientRect();
    const distance = Math.hypot(event.clientX - marker.left - marker.width / 2,
      event.clientY - marker.top - marker.height / 2);
    offset = saturation > .08 && distance < marker.width / 2 + 5 ? 180 : 0;
    pointer = event.pointerId;
    disc.setPointerCapture(pointer);
    drag(event);
  });
  disc.addEventListener('pointermove', drag);
  disc.addEventListener('lostpointercapture', event => {
    if (event.pointerId === pointer) pointer = null;
  });
  disc.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 1;
    switch(e.key) {
      case 'ArrowRight': hue = wrap(hue + step); break;
      case 'ArrowLeft': hue = wrap(hue - step); break;
      case 'ArrowUp': saturation = Math.min(1, saturation + .05); break;
      case 'ArrowDown': saturation = Math.max(0, saturation - .05); break;
      case 'Home': hue = 0; break;
      case 'End': hue = 359; break;
      default: return;
    }
    e.preventDefault();
    corrected = false;
    update();
  });
  brightness.addEventListener('input', () => {
    value = Number(brightness.value) / 100;
    corrected = false;
    update();
  });
  fix.addEventListener('click', () => { corrected = !corrected; update(); });
  paint();
  update();
})();
