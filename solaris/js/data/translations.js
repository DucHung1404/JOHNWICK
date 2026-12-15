/**
 * SOLARIS Full Vietnamese Translations.
 */
(function () {
  const S = window.SOLARIS;

  S.i18n.dataTranslations = {
    vi: {
      // ================= SUN =================
      'sun': {
        intro: 'Mặt Trời là một ngôi sao dãy chính loại G (G2V) nằm ở trung tâm Hệ Mặt Trời. Nó chứa 99,86% tổng khối lượng của hệ và tạo ra năng lượng duy trì sự sống trên Trái Đất thông qua phản ứng tổng hợp hạt nhân ở lõi.',
        highlights: ['Chứa 99,86% khối lượng của toàn bộ Hệ Mặt Trời', 'Năng lượng tạo ra ở lõi mất ~170.000 năm để truyền tới bề mặt', 'Vành nhật hoa (Corona) nóng gấp ~300 lần bề mặt nhìn thấy được'],
        lifecycle: 'Mặt Trời khoảng 4,6 tỷ năm tuổi. Trong khoảng 5 tỷ năm nữa, nó sẽ cạn kiệt hydro ở lõi, phình to thành sao khổng lồ đỏ, sau đó bong tróc các lớp bên ngoài tạo thành tinh vân hành tinh, để lại một sao lùn trắng.',
        compositionDesc: 'Thành phần nguyên tố ước tính theo khối lượng của quang quyển Mặt Trời.',
        structureDesc: 'Sáu lớp, từ lõi tổng hợp hạt nhân hướng ra ngoài vành nhật hoa hàng triệu độ.',
        activityDesc: 'Mặt Trời là một ngôi sao hoạt động mạnh về từ trường — không bao giờ hoàn toàn tĩnh lặng.',
        
        // THÊM BẢN DỊCH CHO ACTIVITY TẠI ĐÂY
        activity: {
          sunspots: 'Các vùng tối trên quang quyển, nơi từ trường cực mạnh kìm hãm sự đối lưu.',
          solarWind: 'Dòng hạt tích điện liên tục (chủ yếu là proton và electron) thổi ra ngoài từ vành nhật hoa với tốc độ 400–800 km/s.',
          flaresAndCMEs: 'Bùng phát Mặt Trời là những đợt phóng xạ đột ngột; các vụ phun trào nhật hoa (CME) bắn hàng tỷ tấn plasma vào không gian.'
        },

        structureLayers: {
          core: { title: 'Lõi', description: 'Kéo dài đến khoảng 0,25 bán kính Mặt Trời. Nhiệt độ lên tới ~15 triệu °C và áp suất ~250 tỷ khí quyển.' },
          radiativeZone: { title: 'Vùng bức xạ', description: 'Từ khoảng 0,25 đến 0,7 bán kính Mặt Trời. Năng lượng được truyền ra ngoài bằng khuếch tán bức xạ.' },
          convectiveZone: { title: 'Vùng đối lưu', description: 'Từ ~0,7 bán kính Mặt Trời đến bề mặt. Plasma chuyển động mạnh như nước sôi.' },
          photosphere: { title: 'Quang quyển', description: 'Bề mặt nhìn thấy được, ~5.505 °C. Chỉ dày vài trăm km nhưng phát ra ánh sáng Mặt Trời.' },
          chromosphere: { title: 'Sắc quyển', description: 'Một lớp mỏng phía trên quang quyển, có thể thấy trong nhật thực toàn phần.' },
          corona: { title: 'Vành nhật hoa', description: 'Khí quyển ngoài cùng, nóng hơn quang quyển rất nhiều.' }
        }
      },
      
      // ================= PLANETS =================
      'mercury': { tagline: 'Hành tinh Nhanh nhất', intro: 'Hành tinh nhỏ nhất và gần Mặt Trời nhất. Không có khí quyển, nhiệt độ dao động khắc nghiệt.', structure: 'Lõi sắt lớn bao quanh bởi lớp manti và vỏ đá.', formation: 'Hình thành ~4,5 tỷ năm trước từ vật liệu đá.', highlights: ['Chênh lệch nhiệt độ ngày đêm lớn nhất', 'Có từ trường yếu bất thường', 'Có băng trong các miệng núi lửa khuất bóng'], facts: ['Một ngày dài 176 ngày Trái Đất.', 'Không có vệ tinh và vành đai.', 'Quỹ đạo elip lệch tâm nhất.'], atmosphereNote: 'Sao Thủy không có khí quyển thực sự — chỉ có một ngoại quyển cực kỳ mỏng. Áp suất bề mặt ~10⁻¹⁵ bar, gần như chân không.' },
      'venus': { tagline: 'Hành tinh Nóng nhất', intro: 'Tương tự Trái Đất về kích thước nhưng có hiệu ứng nhà kính mất kiểm soát.', structure: 'Lõi sắt, manti đá và vỏ bazan.', formation: 'Hình thành ~4,5 tỷ năm trước, biến đổi do hiệu ứng nhà kính.', highlights: ['Áp suất bề mặt ~92 lần Trái Đất', 'Quay nghịch (retrograde)', 'Gió đỉnh mây bao quanh trong ~4 ngày'], facts: ['Mặt Trời mọc ở hướng Tây.', 'Đủ nóng để làm chảy chì.', 'Được gọi là "hành tinh chị em".'], atmosphereNote: 'Áp suất bề mặt ~92 bar. Mây axit sulfuric bao phủ hoàn toàn hành tinh.' },
      'earth': { tagline: 'Ngôi nhà của chúng ta', intro: 'Hành tinh duy nhất có sự sống. Nước lỏng và từ trường bảo vệ sinh quyển.', structure: 'Lõi trong rắn, lõi ngoài lỏng, manti và vỏ.', formation: 'Hình thành ~4,54 tỷ năm trước, Mặt Trăng sinh ra từ vụ va chạm.', highlights: ['Có nước lỏng ổn định', 'Có sự sống', 'Kiến tạo mảng hoạt động'], facts: ['Không phải hình cầu hoàn hảo.', 'Từ trường bảo vệ sinh quyển.', 'Mật độ cao nhất trong các hành tinh.'], atmosphereNote: 'Thành phần theo thể tích đối với không khí khô ở mực nước biển (2024).' },
      'mars': { tagline: 'Hành tinh Đỏ', intro: 'Thế giới sa mạc lạnh giá với khí quyển CO₂ mỏng. Từng có nước chảy.', structure: 'Lõi sắt-niken, manti và vỏ bazan dày.', formation: 'Hình thành ~4,6 tỷ năm trước.', highlights: ['Olympus Mons cao nhất', 'Hẻm núi Valles Marineris', 'Đồng bằng sông cổ'], facts: ['Một ngày dài 24h 39m.', 'Khí quyển mỏng.', 'Có băng ở hai cực.'], atmosphereNote: 'Áp suất bề mặt chỉ ~6 mbar — khoảng 0,6% áp suất mực nước biển Trái Đất.' },
      'jupiter': { tagline: 'Gã khổng lồ', intro: 'Lớn nhất, nặng hơn tất cả các hành tinh khác cộng lại.', structure: 'Lõi dày đặc, hydro kim loại, hydro phân tử.', formation: 'Hình thành sớm, hút lấy lõi lớn nhanh chóng.', highlights: ['Vết Đỏ Lớn', 'Từ trường mạnh nhất', '4 vệ tinh Galilean'], facts: ['Nặng gấp 2,5 lần các hành tinh khác.', 'Ngày ngắn nhất.', 'Nhiều vệ tinh nhất.'], atmosphereNote: 'Thành phần theo thể tích ở mức 1 bar. Tỷ lệ thay đổi theo độ cao; H₂ và He chiếm ưu thế.' },
      'saturn': { tagline: 'Hành tinh Vành đai', intro: 'Nổi tiếng với vành đai băng và đá. Mật độ thấp hơn nước.', structure: 'Lõi đá-băng, hydro kim loại.', formation: 'Hình thành sớm từ tinh vân.', highlights: ['Vành đai rộng 280.000 km', 'Enceladus phun nước', 'Titan có hồ mê-tan'], facts: ['Nhẹ hơn nước.', 'Vành đai bằng băng.', 'Nhiều vệ tinh nhất (2025).'], atmosphereNote: 'Thành phần theo thể tích ở mức 1 bar.' },
      'uranus': { tagline: 'Hành tinh Nghiêng', intro: 'Hành tinh băng quay nghiêng 98 độ.', structure: 'Lõi đá, manti băng, vỏ khí.', formation: 'Hình thành muộn, nghiêng do va chạm.', highlights: ['Quay nghiêng', '13 vành đai mờ', 'Lạnh nhất'], facts: ['Phát hiện bằng kính viễn vọng.', 'Chỉ Voyager 2 ghé thăm.', 'Lạnh hơn Sao Hải Vương.'], atmosphereNote: 'Thành phần theo thể tích. Khí mê-tan hấp thụ ánh sáng đỏ, tạo cho Sao Thiên Vương màu xanh lục nhạt.' },
      'neptune': { tagline: 'Hành tinh Nhiều gió', intro: 'Xa nhất, gió mạnh nhất Hệ Mặt Trời.', structure: 'Lõi đá-sắt, manti băng, vỏ khí.', formation: 'Hình thành xa, di chuyển ra ngoài.', highlights: ['Gió 2.100 km/h', 'Triton quay nghịch', 'Vết Đen Lớn'], facts: ['Tìm thấy qua toán học.', 'Chỉ Voyager 2 ghé thăm.', 'Năm dài 165 năm Trái Đất.'], atmosphereNote: 'Thành phần theo thể tích ở mức 1 bar.' },

      // ================= DWARF PLANETS =================
      'pluto': { tagline: 'Vua Vành đai Kuiper', intro: 'Từng là hành tinh thứ 9, nay là hành tinh lùn.', structure: 'Lõi đá, manti băng.', formation: 'Hình thành ở Vành đai Kuiper.', highlights: ['Sông băng hình tim', 'Hệ đôi với Charon'], facts: ['Ngày dài 153 giờ.'] },
      'ceres': { tagline: 'Nữ hoàng Tiểu hành tinh', intro: 'Lớn nhất trong vành đai tiểu hành tinh.', structure: 'Lõi đá, manti băng.', formation: 'Hình thành ~4,5 tỷ năm trước.', highlights: ['25% khối lượng vành đai', 'Điểm sáng muối'], facts: ['Nữ thần nông nghiệp.'] },
      'eris': { tagline: 'Nặng nhất', intro: 'Tương đương Sao Diêm Vương nhưng nặng hơn.', structure: 'Bề mặt đá phủ băng mê-tan.', formation: 'Vành đai phân tán.', highlights: ['Nặng hơn Sao Diêm Vương', 'Quỹ đạo lệch tâm', 'Có một mặt trăng tên là Dysnomia'], facts: ['Được đặt tên theo nữ thần bất hòa. Mặt trăng Dysnomia được đặt theo tên con gái bà - nữ thần của sự vô pháp luật.'] },
      'haumea': { tagline: 'Hình quả trứng', intro: 'Hình dạng thuôn dài do quay nhanh.', structure: 'Lõi đá, vỏ băng dày.', formation: 'Vành đai Kuiper.', highlights: ['Quay 4 giờ/vòng', 'Có vành đai'], facts: ['Quay nhanh nhất.'] },
      'makemake': { tagline: 'Kẻ lang thang', intro: 'Sáng thứ hai ở Vành đai Kuiper.', structure: 'Đá phủ băng.', formation: 'Vành đai Kuiper.', highlights: ['Băng mê-tan', 'Màu đỏ'], facts: ['Thần sáng tạo Rapa Nui.'] },

      // ================= MOONS =================
      'moon': { tagline: 'Bạn đồng hành', intro: 'Ổn định trục Trái Đất, điều khiển thủy triều.', facts: ['Luôn quay một mặt.'] },
      'europa': { tagline: 'Bí ẩn Băng giá', intro: 'Đại dương ngầm dưới vỏ băng.', facts: ['Nhiều nước hơn Trái Đất.'] },
      'ganymede': { tagline: 'Lớn nhất', intro: 'Lớn hơn Sao Thủy.', facts: ['Có từ trường riêng.'] },
      'titan': { tagline: 'Bản sao Độc hại', intro: 'Có khí quyển dày và chất lỏng.', facts: ['Có sông hồ mê-tan.'] },
      'enceladus': { tagline: 'Mạch nước ngầm', intro: 'Phun hơi nước từ cực Nam.', facts: ['Tạo vành đai E.'] },
      'io': { tagline: 'Núi lửa', intro: 'Hoạt động núi lửa mạnh nhất.', facts: ['Hàng trăm núi lửa.'] },
      'triton': { tagline: 'Đi ngược', intro: 'Quay nghịch, có thể bị bắt giữ.', facts: ['Rất lạnh.'] },

      // ================= GALAXIES =================
      'milky-way': { desc: 'Thiên hà quê hương của chúng ta. Nó chứa Hệ Mặt Trời và 100-400 tỷ ngôi sao.' },
      'andromeda': { desc: 'Thiên hà lớn gần nhất với Ngân Hà và là thiên hà lớn nhất trong Nhóm Địa Phương.' },
      'triangulum': { desc: 'Thiên hà lớn thứ ba trong Nhóm Địa Phương, nổi tiếng với tốc độ hình thành sao mạnh mẽ.' },
      'lmc': { desc: 'Thiên hà vệ tinh của Ngân Hà, nơi chứa Tinh vân Tarantula.' },
      'smc': { desc: 'Một thiên hà lùn gần Ngân Hà, đang tương tác với Đám Mây Magellan Lớn.' },
      'virgo-cluster': { desc: 'Cụm thiên hà lớn gần nhất, chứa hơn 1.300 thiên hà.' },
      'sagittarius-dwarf': { desc: 'Thiên hà gần nhất được biết đến với Ngân Hà, hiện đang bị thiên hà của chúng ta xé toạc.' },

      // ================= MISSIONS =================
      'voyager-1': { description: 'Voyager 1 là vật thể nhân tạo xa Trái Đất nhất. Sau khi bay qua Sao Mộc và Sao Thổ, nó đã tiến vào không gian giữa các vì sao vào năm 2012 — tàu vũ trụ đầu tiên làm được điều này.', highlights: ['Tàu đầu tiên vào không gian giữa các vì sao (8/2012)', 'Chụp bức ảnh "Pale Blue Dot" nổi tiếng năm 1990', 'Mang theo Đĩa Vàng — thông điệp gửi người ngoài hành tinh'], facts: ['Cách Trái Đất hơn 24 tỷ km — ánh sáng mất ~22 giờ để tới.'] },
      'voyager-2': { description: 'Voyager 2 là tàu duy nhất ghé thăm cả 4 hành tinh khí khổng lồ. Nó vào không gian giữa các vì sao năm 2018.', highlights: ['Tàu duy nhất ghé Sao Thiên Vương (1986) và Sao Hải Vương (1989)', 'Phát hiện 11 vệ tinh mới của Sao Thiên Vương', 'Tiết lộ Vết Đen Lớn trên Sao Hải Vương'], facts: ['Hoàn thành "Grand Tour" nhờ sự thẳng hàng hiếm gặp 176 năm/lần.'] },
      'cassini-huygens': { description: 'Cassini quay quanh Sao Thổ 13 năm, thay đổi hiểu biết về hành tinh này. Nó mang theo tàu Huygens đổ bộ lên Titan năm 2005.', highlights: ['Phát hiện mạch nước ngầm trên Enceladus', 'Huygens đổ bộ Titan', 'Quan sát bão trên Sao Thổ'], facts: ['Kết thúc sứ mệnh năm 2017 bằng cách lao vào Sao Thổ.'] },
      'new-horizons': { description: 'Bay qua Sao Diêm Vương năm 2015, tiết lộ thế giới băng giá phức tạp. Năm 2019, ghé thăm Arrokoth.', highlights: ['Ảnh cận cảnh Sao Diêm Vương', 'Phát hiện sông băng Sputnik Planitia', 'Bay qua Arrokoth năm 2019'], facts: ['Mất 9,5 năm để tới Sao Diêm Vương.'] },
      'juno': { description: 'Nghiên cứu cấu trúc bên trong, từ trường và khí quyển Sao Mộc.', highlights: ['Phát hiện lõi Sao Mộc "mờ"', 'Tìm thấy xoáy bão ở hai cực', 'Ảnh cận cảnh Vết Đỏ Lớn'], facts: ['Bay sát đỉnh mây Sao Mộc 4.200 km.'] },
      'perseverance': { description: 'Tìm kiếm dấu vết sự sống cổ đại ở miệng núi lửa Jezero trên Sao Hỏa.', highlights: ['Thu thập mẫu đá', 'Triển khai trực thăng Ingenuity', 'Tạo oxy từ khí quyển Sao Hỏa'], facts: ['Hạ cánh 18/2/2021 bằng "cần cẩu trên trời".'] },
      'apollo-11': { description: 'Sứ mệnh đưa con người lên Mặt Trăng lần đầu tiên. Neil Armstrong và Buzz Aldrin ở trên bề mặt khoảng 2 giờ.', highlights: ['Dấu chân người đầu tiên (20/7/1969)', 'Mang về 21,5 kg mẫu đá', '650 triệu người xem trực tiếp'], facts: ['Máy tính có sức mạnh tương đương máy tính bỏ túi.'] },
      'james-webb': { description: 'Kính viễn vọng không gian mạnh nhất. Gương vàng 6,5m quan sát tia hồng ngoại, thấy được các thiên hà sơ khai.', highlights: ['Thấy vật thể 13,5 tỷ năm tuổi', 'Phát hiện hơi nước trong khí quyển ngoại hành tinh', 'Chi tiết chưa từng thấy về tinh vân, thiên hà'], facts: ['Quay quanh điểm L2 cách Trái Đất 1,5 triệu km.'] },

      // ================= HISTORY =================
      'history-1': { title: 'Hệ Mặt Trời Hình thành', desc: 'Một đám mây khí và bụi (tinh vân Mặt Trời) sụp đổ dưới tác dụng của trọng lực. Mặt Trời bốc cháy ở trung tâm, đĩa tiền hành tinh bắt đầu hình thành xung quanh.' },
      'history-2': { title: 'Trái Đất Hình thành', desc: 'Thông qua sự bồi tụ của các vi thể hành tinh, Trái Đất thành hình. Đây là một thế giới nóng chảy, bị bắn phá bởi các vụ va chạm.' },
      'history-3': { title: 'Mặt Trăng Ra đời', desc: 'Một thiên thể cỡ Sao Hỏa (Theia) va chạm với Trái Đất. Các mảnh vỡ kết tụ thành Mặt Trăng.' },
      'history-4': { title: 'Bắn phá Nặng nề Muộn', desc: 'Thời kỳ tiểu hành tinh và sao chổi va chạm dữ dội, định hình lại các hành tinh bên trong.' },
      'history-5': { title: 'Sự sống Đầu tiên', desc: 'Dấu vết hóa học cho thấy sự sống sớm nhất xuất hiện trong đại dương Trái Đất.' },
      'history-6': { title: 'Galileo Quan sát Vệ tinh Sao Mộc', desc: 'Galileo Galilei phát hiện 4 vệ tinh lớn của Sao Mộc — chứng minh không phải mọi thiên thể đều quay quanh Trái Đất.' },
      'history-7': { title: 'Phát hiện Sao Thiên Vương', desc: 'William Herschel phát hiện Sao Thiên Vương — hành tinh đầu tiên được tìm thấy bằng kính viễn vọng.' },
      'history-8': { title: 'Phát hiện Sao Hải Vương', desc: 'Sao Hải Vương được tìm thấy bằng dự đoán toán học và xác nhận bằng quan sát.' },
      'history-9': { title: 'Phát hiện Sao Diêm Vương', desc: 'Clyde Tombaugh phát hiện Sao Diêm Vương. Ban đầu nó được xếp là hành tinh thứ 9.' },
      'history-10': { title: 'Kỷ nguyên Vũ trụ Bắt đầu', desc: 'Liên Xô phóng Sputnik 1, vệ tinh nhân tạo đầu tiên.' },
      'history-11': { title: 'Con người Đặt chân lên Mặt Trăng', desc: 'Apollo 11 đưa Neil Armstrong và Buzz Aldrin lên Mặt Trăng.' },
      'history-12': { title: 'Phóng Voyager', desc: 'Voyager 1 và 2 rời Trái Đất, thực hiện chuyến du hành vòng quanh các hành tinh khí khổng lồ.' },
      'history-13': { title: 'Kính viễn vọng Hubble', desc: 'Hubble được phóng lên quỹ đạo, thay đổi góc nhìn về vũ trụ.' },
      'history-14': { title: 'Sao Diêm Vương Đổi Loại', desc: 'IAU định nghĩa lại "hành tinh", Sao Diêm Vương trở thành hành tinh lùn.' },
      'history-15': { title: 'Voyager 1 Vào Không gian Giữa các Vì sao', desc: 'Voyager 1 trở thành vật thể nhân tạo đầu tiên vượt qua nhật quyển.' },
      'history-16': { title: 'New Horizons Bay qua Sao Diêm Vương', desc: 'Những bức ảnh cận cảnh đầu tiên tiết lộ sông băng nitơ và núi băng.' },
      'history-17': { title: 'Phóng Kính viễn vọng James Webb', desc: 'Kính viễn vọng mạnh nhất được phóng, bắt đầu quan sát vũ trụ bằng tia hồng ngoại từ năm 2022.' },
      'history-18': { title: 'Biên giới Tiếp theo', desc: 'JWST gửi về những hình ảnh đầu tiên. Chương trình Artemis chuẩn bị đưa con người trở lại Mặt Trăng, mở đường cho Sao Hỏa. Tương lai của Hệ Mặt Trời đang được viết tiếp ngay lúc này.' },

      // ================= EXPLORE HUB =================
      'explore.title': 'Trạm Khám phá',
      'explore.lede': 'Tương tác với dữ liệu. Sử dụng các công cụ để hình dung quy mô, thời gian và lực trong Hệ Mặt Trời.',
      'explore.lab1.title': 'Máy tính Trọng lượng',
      'explore.lab1.desc': 'Xem bạn nặng bao nhiêu trên các thế giới khác.',
      'explore.lab2.title': 'Phòng thí nghiệm So sánh',
      'explore.lab2.desc': 'So sánh kích thước, khối lượng và trọng lực của các thế giới.',
      'explore.lab3.title': 'Máy tính Tuổi Vũ trụ',
      'explore.lab3.desc': 'Xem bạn bao nhiêu tuổi trên các hành tinh khác.',
      
      'compare.title': 'Phòng thí nghiệm So sánh',
      'compare.lede': 'Sao Mộc lớn đến mức nào? So sánh kích thước thực tế của các hành tinh và hành tinh lùn.',
      
      'age.title': 'Máy tính Tuổi Vũ trụ',
      'age.lede': 'Một năm chỉ là thời gian để quay quanh Mặt Trời. Nhập ngày sinh để xem tuổi của bạn khắp Hệ Mặt Trời.',
      'age.label': 'Ngày sinh của bạn',
      'age.btn': 'Tính toán',
      'age.error.empty': 'Vui lòng chọn ngày.',
      'age.error.future': 'Ngày sinh không thể ở tương lai.',
      'age.result': 'tuổi',
      
      'weight.title': 'Máy tính Trọng lượng Vũ trụ',
      'weight.lede': 'Trọng lực thay đổi khắp Hệ Mặt Trời. Nhập cân nặng của bạn trên Trái Đất để xem bạn sẽ nặng bao nhiêu trên các hành tinh khác.',
      'weight.label': 'Cân nặng của bạn',
      'weight.btn': 'Tính Trọng lượng'
    }
  };
})();