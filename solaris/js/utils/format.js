/**
 * Formatting helpers for numbers and units.
 */
(function () {
  const S = window.SOLARIS;

  function number(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    return new Intl.NumberFormat('en-US').format(n);
  }

  function scientific(n, digits = 2) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    const exp = Math.floor(Math.log10(Math.abs(n)));
    const mantissa = n / Math.pow(10, exp);
    const superDigits = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³',
      '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    const expStr = String(exp).split('').map((c) => superDigits[c] || c).join('');
    return `${mantissa.toFixed(digits)} × 10${expStr}`;
  }

  // Hàm dịch đơn vị đo lường
  function translateUnit(unit) {
    if (!unit || !S.i18n || S.i18n.lang !== 'vi') return unit;
    const map = {
      'million km': 'triệu km',
      'Earth days': 'ngày Trái Đất',
      'Earth years': 'năm Trái Đất',
      'billion years': 'tỷ năm',
      'hours': 'giờ',
      'days': 'ngày',
      'years': 'năm'
    };
    return map[unit] || unit;
  }

  function metric(m) {
    if (!m) return '—';
    
    let v;
    if (typeof m.value !== 'number') {
      v = m.value;
    } else {
      if (Math.abs(m.value) >= 1e6 || (Math.abs(m.value) < 0.01 && m.value !== 0)) {
        v = scientific(m.value);
      } else {
        v = number(m.value);
      }
    }
    
    const u = translateUnit(m.unit);
    return `${v}${u ? ' ' + u : ''}`.trim();
  }

  S.utils.format = { number, scientific, metric, translateUnit };
})();