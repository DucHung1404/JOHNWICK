/**
 * SOLARIS i18n (Internationalization) System.
 */
(function () {
  const S = window.SOLARIS;

  const DICT = {
    en: {
      'nav.galaxies': 'Galaxies',
      'nav.contact': 'Contact',
      'nav.home': 'Home', 'nav.sun': 'Sun', 'nav.planets': 'Planets', 'nav.dwarf': 'Dwarf Planets', 'nav.moons': 'Moons', 'nav.missions': 'Missions', 'nav.history': 'History', 'nav.explore': 'Explore', 'nav.skip': 'Skip to main content',
      'nav.worlds': 'Worlds',
      'intro.line1': 'For 4.6 billion years...',
      'intro.line2': 'A star has burned at the heart of our system.',
      'intro.line3': 'Eight worlds orbit within its light.',
      'intro.line4': 'Today — you get to explore them all.',
      'intro.btn': 'Begin Your Journey',
      'intro.skip': 'Skip Intro',
      'common.planet': 'Planet', 'common.moon': 'Moon',
      
      'home.eyebrow': 'An Interactive Journey', 'home.title.1': 'Explore Our', 'home.title.2': 'Solar System', 'home.lede': 'Eight worlds, one star, and billions of kilometers between them. Discover the planets, their moons, and the missions that carried us there.', 'home.btn.planets': 'Begin Exploration', 'home.btn.sun': 'Meet the Sun', 'home.scroll': 'Scroll', 'home.eightworlds': 'The Eight Worlds', 'home.exploreevery': 'Explore Every Planet',
      
      'list.planets.title': 'Planets', 'list.planets.lede': 'Eight planets orbit the Sun — four rocky terrestrials close in, two gas giants, and two ice giants farther out.', 'list.dwarf.title': 'Dwarf Planets', 'list.dwarf.lede': 'According to the IAU, a dwarf planet is a celestial body that orbits the Sun, has enough mass to be nearly round, but has not cleared its neighboring region of other objects.', 'list.moons.title': 'Natural Satellites', 'list.moons.lede': 'Moons are natural satellites orbiting planets, dwarf planets, or asteroids.',
      
      'filter.all': 'All Worlds', 'filter.terrestrial': 'Terrestrial', 'filter.gas': 'Gas Giants', 'filter.ice': 'Ice Giants',
      
      'detail.stats': 'Planetary Statistics', 'detail.moonstats': 'Moon Statistics', 'detail.atmosphere': 'Atmosphere', 'detail.chemistry': 'Chemistry', 'detail.structure': 'Structure & Formation', 'detail.internal': 'Internal Structure', 'detail.formation': 'Formation', 'detail.highlights': 'Highlights', 'detail.facts': 'Interesting Facts', 'detail.missions': 'Related Missions', 'detail.refs': 'References', 'detail.orbits': 'Orbits',
      
      'stat.distance': 'Distance from Sun', 'stat.diameter': 'Diameter', 'stat.mass': 'Mass', 'stat.gravity': 'Surface Gravity', 'stat.escape': 'Escape Velocity', 'stat.temp': 'Temperature', 'stat.rotation': 'Rotation Period', 'stat.orbital': 'Orbital Period', 'stat.moons': 'Moons', 'stat.axial': 'Axial Tilt',
      
      'explore.title': 'Exploration Hub', 'explore.lede': 'Engage with the data. Use our interactive tools to visualize the scale, time, and forces of the Solar System.',
      'explore.lab1.title': 'Weight Calculator', 'explore.lab1.desc': 'See how heavy you are on other worlds.',
      'explore.lab2.title': 'Comparison Lab', 'explore.lab2.desc': 'Compare size, mass, and gravity across all worlds.',
      'explore.lab3.title': 'Age Calculator', 'explore.lab3.desc': 'Find out how old you would be on other planets.',
      
      'weight.title': 'Cosmic Weight Calculator', 'weight.lede': 'Gravity varies across the Solar System. Enter your weight on Earth to see what you would weigh on other planets.',
      'weight.label': 'Your Weight', 'weight.btn': 'Calculate Weight',

      'compare.title': 'Comparison Lab', 'compare.lede': 'How big is Jupiter really? Compare the true relative sizes of the planets and dwarf planets in our Solar System.',
      
      'age.title': 'Cosmic Age Calculator', 'age.lede': 'A year is just a measure of how long it takes to orbit the Sun. Enter your birthdate to see your age across the Solar System.',
      'age.label': 'Date of Birth', 'age.btn': 'Calculate', 'age.result': 'years old',
      'age.error.empty': 'Please select a date.', 'age.error.future': 'Birthdate cannot be in the future.',
      'age.add_btn': 'Add Celestial Body', 'age.all_selected': 'All bodies selected', 'age.no_selected': 'No celestial bodies selected.',

      'footer.explore': 'Explore', 'footer.sources': 'Sources', 'footer.desc': 'Explore Our Solar System.', 'footer.copy': 'Educational project. All science data sourced from NASA, ESA, and IAU.'
    },
    vi: {
      'nav.galaxies': 'Thiên hà',
      'nav.contact': 'Liên hệ',
      'nav.home': 'Trang chủ', 'nav.sun': 'Mặt Trời', 'nav.planets': 'Hành tinh', 'nav.dwarf': 'Hành tinh lùn', 'nav.moons': 'Vệ tinh', 'nav.missions': 'Sứ mệnh', 'nav.history': 'Lịch sử', 'nav.explore': 'Khám phá', 'nav.skip': 'Bỏ qua để đến nội dung chính',
      'nav.worlds': 'Thế giới',
      'intro.line1': 'Trong suốt 4,6 tỷ năm qua...',
      'intro.line2': 'Một ngôi sao không ngừng cháy ở trung tâm Hệ Mặt Trời.',
      'intro.line3': 'Tám thế giới quay quanh trong ánh sáng của nó.',
      'intro.line4': 'Hôm nay — bạn có cơ hội khám phá tất cả.',
      'intro.btn': 'Bắt đầu Hành trình',
      'intro.skip': 'Bỏ qua',
      'common.planet': 'Hành tinh', 'common.moon': 'Vệ tinh',
      
      'home.eyebrow': 'Hành trình Tương tác', 'home.title.1': 'Khám phá', 'home.title.2': 'Hệ Mặt Trời', 'home.lede': 'Tám thế giới, một ngôi sao và hàng tỷ km ngăn cách. Khám phá các hành tinh, vệ tinh và những sứ mệnh không gian.', 'home.btn.planets': 'Bắt đầu Khám phá', 'home.btn.sun': 'Gặp gỡ Mặt Trời', 'home.scroll': 'Cuộn xuống', 'home.eightworlds': 'Tám Thế giới', 'home.exploreevery': 'Khám phá từng Hành tinh',
      
      'list.planets.title': 'Các Hành tinh', 'list.planets.lede': 'Tám hành tinh quay quanh Mặt Trời — bốn hành tinh đá, hai hành tinh khí khổng lồ và hai hành tinh băng.', 'list.dwarf.title': 'Hành tinh Lùn', 'list.dwarf.lede': 'Theo IAU, hành tinh lùn là thiên thể quay quanh Mặt Trời, có khối lượng đủ để có hình cầu nhưng chưa dọn sạch vùng quỹ đạo.', 'list.moons.title': 'Vệ tinh Tự nhiên', 'list.moons.lede': 'Vệ tinh là các thiên thể quay quanh hành tinh, hành tinh lùn hoặc tiểu hành tinh.',
      
      'filter.all': 'Tất cả', 'filter.terrestrial': 'Hành tinh Đá', 'filter.gas': 'Hành tinh Khí', 'filter.ice': 'Hành tinh Băng',
      
      'detail.stats': 'Thông số Hành tinh', 'detail.moonstats': 'Thông số Vệ tinh', 'detail.atmosphere': 'Khí quyển', 'detail.chemistry': 'Hóa học', 'detail.structure': 'Cấu trúc & Hình thành', 'detail.internal': 'Cấu trúc bên trong', 'detail.formation': 'Sự hình thành', 'detail.highlights': 'Điểm nổi bật', 'detail.facts': 'Sự thật thú vị', 'detail.missions': 'Các sứ mệnh liên quan', 'detail.refs': 'Tài liệu tham khảo', 'detail.orbits': 'Sao mẹ',
      
      'stat.distance': 'Khoảng cách đến Mặt Trời', 'stat.diameter': 'Đường kính', 'stat.mass': 'Khối lượng', 'stat.gravity': 'Trọng lực bề mặt', 'stat.escape': 'Tốc độ vũ trụ cấp 2', 'stat.temp': 'Nhiệt độ', 'stat.rotation': 'Chu kỳ tự quay', 'stat.orbital': 'Chu kỳ quỹ đạo', 'stat.moons': 'Số vệ tinh', 'stat.axial': 'Độ nghiêng trục',
      
      'explore.title': 'Trạm Khám phá', 'explore.lede': 'Tương tác với dữ liệu. Sử dụng các công cụ để hình dung quy mô, thời gian và lực trong Hệ Mặt Trời.',
      'explore.lab1.title': 'Máy tính Trọng lượng', 'explore.lab1.desc': 'Xem bạn nặng bao nhiêu trên các thế giới khác.',
      'explore.lab2.title': 'Phòng thí nghiệm So sánh', 'explore.lab2.desc': 'So sánh kích thước, khối lượng và trọng lực của các thế giới.',
      'explore.lab3.title': 'Máy tính Tuổi Vũ trụ', 'explore.lab3.desc': 'Xem bạn bao nhiêu tuổi trên các hành tinh khác.',
      
      'weight.title': 'Máy tính Trọng lượng Vũ trụ', 'weight.lede': 'Trọng lực thay đổi khắp Hệ Mặt Trời. Nhập cân nặng của bạn trên Trái Đất để xem bạn sẽ nặng bao nhiêu trên các hành tinh khác.',
      'weight.label': 'Cân nặng của bạn', 'weight.btn': 'Tính Trọng lượng',

      'compare.title': 'Phòng thí nghiệm So sánh', 'compare.lede': 'Sao Mộc lớn đến mức nào? So sánh kích thước thực tế của các hành tinh và hành tinh lùn.',
      
      'age.title': 'Máy tính Tuổi Vũ trụ', 'age.lede': 'Một năm chỉ là thời gian để quay quanh Mặt Trời. Nhập ngày sinh để xem tuổi của bạn khắp Hệ Mặt Trời.',
      'age.label': 'Ngày sinh của bạn', 'age.btn': 'Tính toán', 'age.result': 'tuổi',
      'age.error.empty': 'Vui lòng chọn ngày.', 'age.error.future': 'Ngày sinh không thể ở tương lai.',
      'age.add_btn': 'Thêm Thiên thể', 'age.all_selected': 'Đã chọn tất cả thiên thể', 'age.no_selected': 'Chưa có thiên thể nào được chọn.',

      'footer.explore': 'Khám phá', 'footer.sources': 'Nguồn dữ liệu', 'footer.desc': 'Khám phá Hệ Mặt Trời.', 'footer.copy': 'Dự án giáo dục. Dữ liệu khoa học được trích xuất từ NASA, ESA và IAU.'
      
    }
  };

  // TỪ ĐIỂN DỊCH CÁC DÒNG GHI CHÚ (NOTE) - ĐÃ BỔ SUNG ĐẦY ĐỦ 100%
  const NOTE_DICT_VI = {
    'about 109 × Earth': 'khoảng 109 lần Trái Đất',
    '99.86% of Solar System mass': '99,86% khối lượng Hệ Mặt Trời',
    'about 28 × Earth gravity': 'khoảng 28 lần trọng lực Trái Đất',
    'visible surface temperature': 'nhiệt độ bề mặt nhìn thấy được',
    '15 million °C — site of fusion': '15 triệu °C — nơi xảy ra phản ứng tổng hợp',
    'outer atmosphere — approx. 1–3 million °C': 'khí quyển ngoài cùng — khoảng 1–3 triệu °C',
    'sidereal, at equator': 'theo chu kỳ sao, tại xích đạo',
    'about halfway through main-sequence lifetime': 'khoảng nửa vòng đời dãy chính',
    'total energy output': 'tổng năng lượng đầu ra',
    '1 astronomical unit (AU), average': '1 đơn vị thiên văn (AU), trung bình',
    
    // Các hành tinh
    'average': 'trung bình',
    'equatorial': 'tại xích đạo',
    'night side': 'ban đêm',
    'day side': 'ban ngày',
    'retrograde': 'quay nghịch',
    'cloud-top': 'đỉnh mây',
    'cloud-top temperature': 'nhiệt độ đỉnh mây',
    'cloud-top temperature (no solid surface)': 'nhiệt độ đỉnh mây (không có bề mặt rắn)',
    'surface temperature': 'nhiệt độ bề mặt',
    'surface temperature varies drastically due to negligible atmosphere': 'nhiệt độ bề mặt thay đổi mạnh do khí quyển không đáng kể',
    'Surface temperature is remarkably uniform across the planet': 'Nhiệt độ bề mặt đồng đều đáng kinh ngạc trên toàn hành tinh',
    'winter polar cap': 'chỏm băng vùng cực mùa đông',
    'summer equator': 'xích đạo mùa hè',
    'mean surface temperature': 'nhiệt độ bề mặt trung bình',
    '1-bar level': 'mức áp suất 1 bar',
    'equatorial (mean 6,779 km)': 'tại xích đạo (trung bình 6.779 km)',
    'equatorial (mean diameter 12,742 km)': 'tại xích đạo (đường kính trung bình 12.742 km)',
    'equatorial (largest of all planets)': 'tại xích đạo (lớn nhất các hành tinh)',
    'average (0.387 AU)': 'trung bình (0.387 AU)',
    'average (0.723 AU)': 'trung bình (0.723 AU)',
    'average (1 AU by definition)': 'trung bình (1 AU theo định nghĩa)',
    'average (1.524 AU)': 'trung bình (1.524 AU)',
    'average (5.204 AU)': 'trung bình (5.204 AU)',
    'average (9.573 AU)': 'trung bình (9.573 AU)',
    'average (19.165 AU)': 'trung bình (19.165 AU)',
    'average (30.178 AU)': 'trung bình (30.178 AU)',
    'about 318 × Earth': 'khoảng 318 lần Trái Đất',
    'about 95 × Earth': 'khoảng 95 lần Trái Đất',
    'about 14.5 × Earth': 'khoảng 14.5 lần Trái Đất',
    'about 17 × Earth': 'khoảng 17 lần Trái Đất',
    'sidereal (~58.6 Earth days)': 'theo chu kỳ sao (~58.6 ngày Trái Đất)',
    'sidereal (~24 h 37 m)': 'theo chu kỳ sao (~24 giờ 37 phút)',
    'sidereal (solar day = 24 h 00 m)': 'theo chu kỳ sao (ngày Mặt Trời = 24 giờ 00 phút)',
    'sidereal — fastest of all planets': 'theo chu kỳ sao — nhanh nhất mọi hành tinh',
    'sidereal, retrograde (rotates opposite to its orbit)': 'theo chu kỳ sao, quay nghịch (quay ngược chiều quỹ đạo)',
    'retrograde — rotates opposite to its orbit; ~243 Earth days': 'quay nghịch — quay ngược chiều quỹ đạo; ~243 ngày Trái Đất',
    'The Moon': 'Mặt Trăng',
    'Dysnomia': 'Dysnomia',
    'Phobos and Deimos': 'Phobos và Deimos',
    'Charon, Nix, Hydra, Kerberos, Styx': 'Charon, Nix, Hydra, Kerberos, Styx',
    'Hiʻiaka and Namaka': 'Hiʻiaka và Namaka',
    'MK 2': 'MK 2',
    
    // Khí quyển (Atmosphere Notes)
    'Extremely thin exosphere.': 'Tầng ngoại quyển cực kỳ mỏng.',
    'Surface pressure is ~92 bar. Sulfuric acid clouds cover the planet completely.': 'Áp suất bề mặt ~92 bar. Mây axit sulfuric bao phủ hoàn toàn hành tinh.',
    'Composition by volume for dry air, at sea level (2024).': 'Thành phần theo thể tích của không khí khô ở mực nước biển (2024).',
    'Surface pressure is only ~6 mbar — about 0.6% of Earth’s sea-level pressure.': 'Áp suất bề mặt chỉ ~6 mbar — khoảng 0,6% áp suất mực nước biển Trái Đất.',
    'Composition by volume, at the 1-bar level.': 'Thành phần theo thể tích, ở mức áp suất 1 bar.',
    'Composition by volume at the 1-bar level.': 'Thành phần theo thể tích ở mức áp suất 1 bar.',
    'Composition by volume. Methane gives Uranus its pale cyan color.': 'Thành phần theo thể tích. Khí mê-tan tạo cho Sao Thiên Vương màu xanh lục nhạt.',
    'Thin, temporary atmosphere.': 'Khí quyển mỏng, tạm thời.',
    'No significant atmosphere.': 'Không có khí quyển đáng kể.',
    'May have a thin methane atmosphere.': 'Có thể có khí quyển mê-tan mỏng.',
    'No substantial atmosphere.': 'Không có khí quyển đáng kể.',
    'Possible transient methane atmosphere.': 'Có thể có khí quyển mê-tan tạm thời.',
    'Thin, temporary atmosphere that freezes onto the surface when Pluto is far from the Sun.': 'Khí quyển mỏng, tạm thời đóng băng trên bề mặt khi Sao Diêm Vương ở xa Mặt Trời.'
    
  };

  S.i18n = {
    lang: localStorage.getItem('solaris-lang') || 'en',
    
    init: function () {
      document.documentElement.lang = this.lang;
    },
    
    t: function (key) {
      return DICT[this.lang][key] || key;
    },
    
    getData: function (obj, field) {
      if (this.lang === 'en') return obj[field];
      const trans = this.dataTranslations && this.dataTranslations.vi[obj.id];
      if (trans && trans[field]) {
        return trans[field];
      }
      return obj[field];
    },

    // Hàm dịch ghi chú (Note)
    note: function (str) {
      if (this.lang === 'en' || !str) return str;
      return NOTE_DICT_VI[str] || str;
    },
    
    toggle: function () {
      this.lang = this.lang === 'vi' ? 'en' : 'vi';
      localStorage.setItem('solaris-lang', this.lang);
      document.documentElement.lang = this.lang;
      S.router.render();
      if (S.components.nav) S.components.nav.updateLangBtn();
    },
    
    getName: function (obj) {
      return this.lang === 'vi' && obj.nameVi ? obj.nameVi : obj.name;
    }
  };
})();