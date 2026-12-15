(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const rollCanvas = $("#piano-roll");
  if (!rollCanvas) return;

  const keyMap = {
    KeyZ: 60, KeyS: 61, KeyX: 62, KeyD: 63, KeyC: 64, KeyV: 65, KeyG: 66, KeyB: 67, KeyH: 68, KeyN: 69, KeyJ: 70, KeyM: 71,
    KeyQ: 72, Digit2: 73, KeyW: 74, Digit3: 75, KeyE: 76, KeyR: 77, Digit5: 78, KeyT: 79, Digit6: 80, KeyY: 81, Digit7: 82, KeyU: 83
  };
  const keyLabels = {
    60:"Z",61:"S",62:"X",63:"D",64:"C",65:"V",66:"G",67:"B",68:"H",69:"N",70:"J",71:"M",
    72:"Q",73:"2",74:"W",75:"3",76:"E",77:"R",78:"5",79:"T",80:"6",81:"Y",82:"7",83:"U"
  };
  const pitchNames = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const noteName = (midi) => `${pitchNames[midi % 12]}${Math.floor(midi / 12) - 1}`;
  const isBlack = (midi) => [1, 3, 6, 8, 10].includes(midi % 12);
  const melody = (pitches, beat = 1) => pitches.map((note) => Array.isArray(note) ? note : [note, beat]);
  const song = (id, title, composer, collection, key, bpm, level, source, pairs, cover, description, category = "Classical") => {
    const phraseBeats = pairs.reduce((sum, [, beats]) => sum + beats, 0);
    const repetitions = Math.max(1, Math.ceil((74 * bpm / 60) / phraseBeats));
    const notes = [];
    for (let repeat = 0; repeat < repetitions; repeat += 1) {
      pairs.forEach(([midi, beats], index) => {
        const lift = repeat % 3 === 1 && index % 8 === 7 && midi <= 71 ? 12 : 0;
        const dynamic = repeat % 2 === 0 ? .72 : .64;
        notes.push({ midi: midi + lift, beats, velocity: dynamic });
      });
    }
    const totalBeats = notes.reduce((sum, note) => sum + note.beats, 0);
    return { id, title, composer, collection, key, bpm, level, source, notes, cover, description, category, duration: totalBeats * 60 / bpm, repetitions };
  };

  const songs = [
    song("mozart-theme", "Twinkle, Twinkle — Theme", "W. A. Mozart", "Twelve Variations K.265 / Theme", "C major", 82, "BEGINNER / 1 HAND", "https://imslp.org/wiki/12_Variations_on_'Ah%2C_vous_dirai-je_maman'%2C_K.265%2F300e_(Mozart,_Wolfgang_Amadeus)", [
      [60,1],[60,1],[67,1],[67,1],[69,1],[69,1],[67,2], [65,1],[65,1],[64,1],[64,1],[62,1],[62,1],[60,2],
      [67,1],[67,1],[65,1],[65,1],[64,1],[64,1],[62,2], [67,1],[67,1],[65,1],[65,1],[64,1],[64,1],[62,2],
      [60,1],[60,1],[67,1],[67,1],[69,1],[69,1],[67,2], [65,1],[65,1],[64,1],[64,1],[62,1],[62,1],[60,2]
    ], "cover-mozart", "Giai điệu chủ đề quen thuộc, rút gọn cho một tay. Bật Nghe mẫu để nghe nhịp, hoặc chọn Luyện tập để tự bấm."),
    song("mozart-study", "Mozart K.265 — Arpeggio Study", "After W. A. Mozart", "Beginner study / inspired by the theme", "C major", 68, "BEGINNER / SLOW PRACTICE", "https://imslp.org/wiki/12_Variations_on_'Ah%2C_vous_dirai-je_maman'%2C_K.265%2F300e_(Mozart,_Wolfgang_Amadeus)", [
      [60,.5],[64,.5],[67,.5],[72,.5],[67,.5],[64,.5],[60,.5],[64,.5], [62,.5],[65,.5],[69,.5],[74,.5],[69,.5],[65,.5],[62,.5],[65,.5],
      [60,.5],[64,.5],[67,.5],[72,.5],[74,.5],[72,.5],[67,.5],[64,.5], [62,.5],[65,.5],[69,.5],[74,.5],[76,.5],[74,.5],[69,.5],[65,.5]
    ], "cover-variation", "Study nốt rải lấy cảm hứng từ chất liệu K.265. Đây là bài luyện biên soạn lại, không phải bản chép nguyên vẹn Variation I."),
    song("ode-joy", "Ode to Joy — Theme", "L. van Beethoven", "Symphony No. 9 / beginner reduction", "C major", 92, "BEGINNER / 1 HAND", "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528", [
      [64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1], [60,1],[60,1],[62,1],[64,1],[64,1.5],[62,.5],[62,2],
      [64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1], [60,1],[60,1],[62,1],[64,1],[62,1.5],[60,.5],[60,2]
    ], "cover-ode", "Chủ đề finale của Symphony No. 9, chuyển sang Đô trưởng để người mới tập giai điệu tay phải."),
    song("fur-elise", "Für Elise — Opening", "L. van Beethoven", "Bagatelle WoO 59 / opening motif", "A minor", 78, "BEGINNER / SHARP NOTES", "https://imslp.org/wiki/Bagatelle_in_A_minor,_WoO_59_(Beethoven,_Ludwig_van)", [
      [76,.5],[75,.5],[76,.5],[75,.5],[76,.5],[71,.5],[74,.5],[72,.5],[69,1.5], [60,.5],[64,.5],[69,.5],[71,1.5],
      [64,.5],[68,.5],[71,.5],[72,1.5], [64,.5],[76,.5],[75,.5],[76,.5],[75,.5],[76,.5],[71,.5],[74,.5],[72,.5],[69,1.5]
    ], "cover-elise", "Mô-típ mở đầu nổi tiếng của Bagatelle WoO 59. Nốt Rê thăng được tô sáng để người mới dễ nhận."),
    song("bach-prelude", "Prelude in C — Arpeggio Study", "J. S. Bach", "Well-Tempered Clavier I / BWV 846", "C major", 72, "BEGINNER / PATTERN", "https://imslp.org/wiki/Prelude_and_Fugue_in_C_major,_BWV_846_(Bach,_Johann_Sebastian)", [
      [60,.5],[64,.5],[67,.5],[72,.5],[76,.5],[72,.5],[67,.5],[64,.5], [65,.5],[69,.5],[72,.5],[77,.5],[81,.5],[77,.5],[72,.5],[69,.5],
      [62,.5],[67,.5],[71,.5],[74,.5],[79,.5],[74,.5],[71,.5],[67,.5], [67,.5],[71,.5],[74,.5],[79,.5],[83,.5],[79,.5],[74,.5],[71,.5],
      [60,.5],[64,.5],[67,.5],[72,.5],[76,.5],[72,.5],[67,.5],[64,.5], [60,.5],[64,.5],[67,.5],[72,.5],[76,.5],[72,.5],[67,.5],[64,.5]
    ], "cover-bach", "Study arpeggio rút gọn gợi từ Prelude BWV 846; bản đầy đủ có nhiều ô nhịp và bè hơn.", "Study"),
    song("frere-jacques", "Frère Jacques — Round", "Traditional French", "Traditional / round song", "C major", 82, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/Fr%C3%A8re_Jacques", melody([60,62,64,60,60,62,64,60,64,65,67,64,65,67,67,69,67,65,64,60,67,69,67,65,64,60,60,67,60,60,67,60]), "cover-folk-1", "Giai điệu dân ca Pháp dạng vòng, giản lược một tay. Bản luyện lặp motif thành bài tập khoảng 1–2 phút.", "Traditional"),
    song("mary-lamb", "Mary Had a Little Lamb", "Traditional American", "Children's song / public-domain melody", "C major", 88, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/Mary_Had_a_Little_Lamb", melody([64,62,60,62,64,64,64,62,62,62,64,67,67,64,62,60,62,64,64,64,64,62,62,64,62,60,60,62,64,62,60,60]), "cover-folk-2", "Giai điệu thiếu nhi quen thuộc, viết thành bản luyện nhịp và đọc nốt một tay.", "Traditional"),
    song("london-bridge", "London Bridge", "Traditional English", "Traditional / folk song", "C major", 84, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/London_Bridge_Is_Falling_Down", melody([67,69,67,65,64,65,67,64,65,67,67,69,67,65,64,65,67,64,67,65,64,62,60,60,60,60,60,62,64,65,67,64]), "cover-folk-3", "Bản giai điệu dân gian Anh được chuyển về Đô trưởng để dễ tập trên bàn phím.", "Traditional"),
    song("row-your-boat", "Row, Row, Row Your Boat", "Traditional American", "Round / traditional song", "C major", 78, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/Row,_Row,_Row_Your_Boat", melody([[60,.5],[60,.5],[60,1],[62,.5],[64,1.5],[64,.5],[62,.5],[64,.5],[65,1],[67,2],[72,.5],[72,.5],[72,1],[67,.5],[67,1.5],[64,.5],[64,.5],[64,1],[60,.5],[60,1.5],[67,.5],[67,.5],[64,1],[64,.5],[60,1.5],[60,2]]), "cover-folk-4", "Nhịp đung đưa nhẹ, có thể nghe mẫu hoặc bấm theo để luyện thời lượng nốt.", "Traditional"),
    song("au-clair", "Au Clair de la Lune", "Traditional French", "Traditional / folk song", "C major", 72, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/Au_clair_de_la_lune", melody([60,60,60,62,64,62,60,64,62,62,60,60,60,62,64,62,60,64,62,62,60,60,64,62,60,60,60,62,64,62,60,60]), "cover-folk-5", "Giai điệu dân ca Pháp với nhịp chậm; bản luyện kéo dài bằng các lần lặp có chủ đích.", "Traditional"),
    song("amazing-grace", "Amazing Grace — Theme", "John Newton / Traditional", "Hymn / public-domain melody", "C major", 72, "BEGINNER / SLOW PRACTICE", "https://imslp.org/wiki/Amazing_Grace_(Newton,_John)", melody([67,60,64,60,64,62,60,62,64,67,67,69,67,64,60,64,67,60,64,60,64,62,60,62,64,67,64,60,62,60,60,60]), "cover-folk-6", "Chủ đề thánh ca được giản lược cho tay phải; câu nhạc dài giúp luyện chuyển nốt chậm và đều.", "Traditional"),
    song("when-saints", "When the Saints Go Marching In", "Traditional American", "Traditional / gospel song", "C major", 104, "BEGINNER / RHYTHM", "https://en.wikipedia.org/wiki/When_the_Saints_Go_Marching_In", melody([60,64,65,67,60,64,65,67,60,64,65,67,69,69,67,65,64,60,64,65,67,67,65,64,60,65,64,62,60,60,62,64]), "cover-folk-7", "Bản giai điệu hành khúc dễ nhận, thích hợp luyện phím trắng và giữ nhịp ổn định.", "Traditional"),
    song("auld-lang-syne", "Auld Lang Syne", "Robert Burns / Traditional", "Traditional Scottish song", "C major", 76, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/Auld_Lang_Syne", melody([67,60,60,60,64,62,60,62,64,60,62,67,67,64,64,67,69,69,67,64,64,62,60,62,64,60,67,69,67,64,62,60]), "cover-folk-8", "Bản dân ca Scotland được giản lược, có phần câu hỏi–đáp quen thuộc.", "Traditional"),
    song("jingle-bells", "Jingle Bells — Chorus", "James Lord Pierpont", "Holiday song / public domain", "C major", 112, "BEGINNER / RHYTHM", "https://imslp.org/wiki/Jingle_Bells_(Pierpont,_James_Lord)", melody([64,64,64,64,64,64,64,67,60,62,64,65,65,65,65,65,64,64,64,64,62,62,64,62,67,64,64,64,64,64,64,67]), "cover-folk-9", "Điệp khúc rút gọn để tập nhịp nhanh hơn; không kèm lời ca.", "Traditional"),
    song("greensleeves", "Greensleeves — Theme", "Traditional English", "Traditional / folk song", "A minor", 78, "BEGINNER / SHARP NOTES", "https://en.wikipedia.org/wiki/Greensleeves", melody([76,72,74,76,77,76,74,71,67,69,71,72,71,69,67,64,67,69,71,72,74,76,72,74,76,77,76,74,71,69,67,69]), "cover-folk-10", "Chủ đề Greensleeves được đơn giản hóa trong âm vực hai quãng tám của studio.", "Traditional"),
    song("scarborough-fair", "Scarborough Fair", "Traditional English", "Traditional / folk song", "D Dorian", 74, "BEGINNER / MODAL", "https://en.wikipedia.org/wiki/Scarborough_Fair", melody([69,74,69,69,67,65,64,64,65,67,69,69,69,71,72,69,67,65,64,62,60,62,64,65,64,62,60,60,62,64,62,60]), "cover-folk-11", "Bản giai điệu dân gian Anh ở D Dorian, chuyển thành một tuyến giai điệu đơn giản.", "Traditional"),
    song("oh-susanna", "Oh! Susanna", "Stephen Foster", "American folk song / public domain", "C major", 104, "BEGINNER / RHYTHM", "https://imslp.org/wiki/Oh!_Susanna_(Foster,_Stephen_Collins)", melody([60,60,62,64,67,67,64,60,62,64,65,67,60,60,69,67,65,64,62,60,60,60,62,64,67,67,64,60,62,64,62,60]), "cover-folk-12", "Chủ đề dân ca Mỹ được rút gọn, nhấn nhịp và chuyển động từng bậc.", "Traditional"),
    song("camptown-races", "Camptown Races", "Stephen Foster", "American folk song / public domain", "C major", 108, "BEGINNER / RHYTHM", "https://imslp.org/wiki/Camptown_Races_(Foster,_Stephen_Collins)", melody([67,67,67,64,62,60,62,64,67,67,69,67,64,62,60,62,64,67,67,67,64,62,60,62,64,67,64,62,60,60,62,64]), "cover-folk-13", "Giai điệu vui, nhịp rõ; phần học là tuyến giai điệu tay phải giản lược.", "Traditional"),
    song("yankee-doodle", "Yankee Doodle", "Traditional American", "Traditional / folk song", "C major", 96, "BEGINNER / 1 HAND", "https://en.wikipedia.org/wiki/Yankee_Doodle", melody([60,60,62,64,60,64,62,60,60,62,64,65,67,64,60,64,62,60,62,64,65,67,64,60,62,62,64,65,67,64,60,60]), "cover-folk-14", "Dân ca Mỹ với nốt lặp và bước chuyển gần, phù hợp làm quen bàn phím.", "Traditional"),
    song("brahms-lullaby", "Wiegenlied — Lullaby", "Johannes Brahms", "Op. 49 No. 4 / public domain", "G major", 70, "BEGINNER / SLOW PRACTICE", "https://imslp.org/wiki/Wiegenlied,_Op.49_No.4_(Brahms,_Johannes)", melody([67,67,67,67,67,67,67,62,64,67,64,62,64,64,64,64,64,64,64,60,62,64,62,60,67,67,67,67,67,67,67,62]), "cover-classic-1", "Khúc ru Brahms được giản lược cho một tay, với nhịp chậm và câu nhạc lặp.", "Classical"),
    song("minuet-g", "Minuet in G — Theme", "Christian Petzold", "BWV Anh. 114 / public-domain attribution", "C major", 92, "BEGINNER / 1 HAND", "https://imslp.org/wiki/Menuet_in_G_major,_BWV_Anh.114_(Pezold,_Christian)", melody([67,64,65,67,64,67,72,71,72,74,67,69,71,72,64,76,74,72,71,69,67,64,65,67,64,67,72,71,72,74,67,67]), "cover-classic-2", "Chủ đề Minuet in G được chuyển giọng và rút gọn thành study tay phải.", "Classical"),
    song("eine-kleine", "Eine kleine Nachtmusik — Allegro", "W. A. Mozart", "Serenade No. 13 / K. 525", "C major", 112, "BEGINNER / QUICK NOTES", "https://imslp.org/wiki/Serenade_No.13,_K.525_(Mozart,_Wolfgang_Amadeus)", melody([67,67,79,79,78,78,79,75,75,74,74,72,72,71,71,69,67,69,71,72,74,75,76,74,72,71,69,67,72,74,72,67]), "cover-classic-3", "Chủ đề đầu của Serenade K.525 chuyển về âm vực bàn phím hiện có.", "Classical"),
    song("canon-d", "Canon in D — Theme Study", "Johann Pachelbel", "Canon and Gigue in D major", "C major", 78, "BEGINNER / PATTERN", "https://imslp.org/wiki/Canon_and_Gigue_in_D_major_(Pachelbel,_Johann)", melody([67,64,65,62,60,62,64,67,64,65,62,60,62,64,65,67,64,65,62,60,62,64,60,62,64,65,67,69,67,65,64,62]), "cover-classic-4", "Study giai điệu trên vòng hòa âm Canon, chuyển về Đô trưởng; không phải bản chép đầy đủ.", "Classical"),
    song("air-g-string", "Air on the G String — Theme", "J. S. Bach", "Orchestral Suite No. 3 / BWV 1068", "C major", 68, "BEGINNER / SLOW PRACTICE", "https://imslp.org/wiki/Orchestral_Suite_No.3,_BWV_1068_(Bach,_Johann_Sebastian)", melody([67,71,72,74,72,71,69,67,65,67,69,71,69,67,65,64,62,64,67,69,67,64,62,60,64,67,69,71,69,67,64,62]), "cover-classic-5", "Chủ đề Air giản lược cho tay phải; dùng tốc độ thấp để theo dõi bước giai điệu.", "Classical"),
    song("chopin-prelude-e", "Prelude in E minor — Theme", "Frédéric Chopin", "Prelude Op. 28 No. 4", "E minor", 66, "BEGINNER / SLOW PRACTICE", "https://imslp.org/wiki/Prelude,_Op.28,_No.4_(Chopin,_Fr%C3%A9d%C3%A9ric)", melody([64,67,71,67,64,67,71,67,62,65,69,65,62,65,69,65,60,64,67,64,60,64,67,64,62,65,69,65,62,65,69,65]), "cover-classic-6", "Study giai điệu rút gọn gợi từ Prelude Op. 28 No. 4; hòa âm nguyên tác phức tạp hơn nhiều.", "Classical"),
    song("chopin-waltz-a", "Waltz in A minor — Theme", "Frédéric Chopin", "Waltz in A minor / B. 150", "A minor", 92, "BEGINNER / WALTZ", "https://imslp.org/wiki/Waltz_in_A_minor,_B.150_(Chopin,_Fr%C3%A9d%C3%A9ric)", melody([69,72,76,75,76,72,69,67,65,64,65,69,72,76,75,76,72,69,69,72,76,81,79,76,72,69,67,65,64,65,69,72]), "cover-classic-7", "Chủ đề waltz A minor được giản lược, nhấn nhóm ba để gợi nhịp khi luyện.", "Classical"),
    song("gymnopedie", "Gymnopédie No. 1 — Theme", "Erik Satie", "Gymnopédies / No. 1", "D major", 62, "BEGINNER / SLOW PRACTICE", "https://imslp.org/wiki/Gymnop%C3%A9dies_(Satie,_Erik)", melody([62,65,69,74,69,65,60,64,67,72,67,64,62,65,69,74,72,69,65,64,67,71,74,71,67,62,65,69,72,69,65,62]), "cover-classic-8", "Study giai điệu chậm và thoáng gợi từ Gymnopédie No. 1.", "Classical"),
    song("morning-mood", "Morning Mood — Theme", "Edvard Grieg", "Peer Gynt Suite No. 1 / Op. 46", "C major", 82, "BEGINNER / 1 HAND", "https://imslp.org/wiki/Peer_Gynt_Suites_(Grieg,_Edvard)", melody([64,67,71,72,74,71,67,71,74,76,79,76,74,71,67,64,67,71,74,76,79,81,79,76,74,71,67,64,64,67,71,74]), "cover-classic-9", "Chủ đề Morning Mood được chuyển về Đô trưởng và giữ ở một giai điệu đơn.", "Classical"),
    song("blue-danube", "The Blue Danube — Waltz Theme", "Johann Strauss II", "An der schönen blauen Donau / Op. 314", "C major", 96, "BEGINNER / WALTZ", "https://imslp.org/wiki/An_der_sch%C3%B6nen_blauen_Donau,_Op.314_(Strauss_Jr.,_Johann)", melody([69,69,69,64,64,62,60,60,69,69,69,64,64,62,60,60,64,64,64,67,67,65,64,64,67,67,67,72,72,69,67,67]), "cover-classic-10", "Mô-típ waltz Blue Danube được rút gọn, chuyển về vùng phím dễ đọc.", "Classical"),
    song("swan-lake", "Swan Lake — Main Theme", "Pyotr Ilyich Tchaikovsky", "Swan Lake / Op. 20", "B minor", 74, "BEGINNER / 1 HAND", "https://imslp.org/wiki/Swan_Lake,_Op.20_(Tchaikovsky,_Pyotr)", melody([71,76,79,78,76,74,72,71,69,71,72,74,76,79,83,81,79,76,74,72,71,69,67,69,71,72,74,76,79,76,74,72]), "cover-classic-11", "Chủ đề chính được giản lược thành tuyến giai điệu; bản giao hưởng nguyên tác có nhiều bè.", "Classical"),
    song("habanera", "Habanera — Theme", "Georges Bizet", "Carmen / Act I", "D minor", 84, "BEGINNER / RHYTHM", "https://imslp.org/wiki/Carmen_(Bizet,_Georges)", melody([[62,.5],[65,.5],[69,1],[69,1],[70,.5],[69,.5],[65,1],[62,1],[60,.5],[62,.5],[65,1],[69,1],[67,.5],[65,.5],[64,1],[62,1],[62,.5],[65,.5],[69,1],[72,1],[71,.5],[69,.5],[67,1],[65,1],[64,.5],[65,.5],[67,1],[69,1],[65,.5],[64,.5],[62,1],[62,1]]), "cover-classic-12", "Mô-típ Habanera giản lược, giữ nét nhịp đảo đặc trưng nhưng không chép toàn bộ aria.", "Classical"),
    song("william-tell", "William Tell Overture — Finale", "Gioachino Rossini", "Guillaume Tell / Overture", "C major", 112, "BEGINNER / QUICK NOTES", "https://imslp.org/wiki/Guillaume_Tell_(Rossini,_Gioacchino)", melody([64,64,64,64,65,67,67,69,71,72,74,76,76,76,76,72,72,72,72,69,67,65,64,64,67,67,69,72,74,72,69,67]), "cover-classic-13", "Giai điệu finale quen thuộc được chuyển thành phiên bản bàn phím một tay.", "Classical"),
    song("spring-vivaldi", "Spring — Allegro Theme", "Antonio Vivaldi", "The Four Seasons / Op. 8 No. 1", "C major", 104, "BEGINNER / QUICK NOTES", "https://imslp.org/wiki/Le_quattro_stagioni,_Op.8_(Vivaldi,_Antonio)", melody([76,76,76,72,76,79,79,77,76,74,72,72,74,76,76,74,74,72,72,71,72,74,76,77,79,81,79,77,76,74,72,72]), "cover-classic-14", "Chủ đề mở đầu Spring được chuyển giọng và giản lược, giữ nhịp sáng.", "Classical"),
    song("hallelujah", "Hallelujah Chorus — Theme", "George Frideric Handel", "Messiah / HWV 56", "C major", 90, "BEGINNER / 1 HAND", "https://imslp.org/wiki/Messiah,_HWV_56_(Handel,_George_Frideric)", melody([67,67,69,67,65,64,65,67,67,69,67,65,64,65,67,72,71,69,67,65,64,62,60,62,64,67,69,67,65,64,62,60]), "cover-classic-15", "Chủ đề giai điệu Hallelujah được đơn giản hóa; không bao gồm lời hoặc bản hợp xướng đầy đủ.", "Classical"),
    song("entertainer", "The Entertainer — Ragtime Theme", "Scott Joplin", "Ragtime / piano study", "C major", 112, "BEGINNER / SYNCOPATION", "https://imslp.org/wiki/The_Entertainer_(Joplin,_Scott)", melody([[74,.5],[76,.5],[72,1],[69,1],[72,.5],[76,.5],[74,1],[72,1],[69,.5],[67,.5],[69,1],[72,1],[74,.5],[76,.5],[74,1],[72,1],[69,.5],[72,.5],[76,1],[79,1],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[69,.5],[72,1],[74,1],[72,.5],[69,.5],[67,1],[64,1]]), "cover-classic-16", "Mô-típ ragtime được rút gọn để tập nốt lệch phách; bản đầy đủ có nhiều đoạn và bè hơn.", "Classical")
  ];
  const songMap = new Map(songs.map((item) => [item.id, item]));

  let audioContext = null;
  let masterGain = null;
  let practiceMode = false;
  let muteGuideNotes = false;
  let songState = null;
  let schedulerId = 0;
  let animationId = 0;
  let canvasRatio = 1;
  let pianoKeyElements = new Map();
  let toastTimer = 0;
  const showToast = (message) => {
    const toast = $("#toast");
    toast.querySelector("p").textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  const updateAudioState = () => {
    const active = audioContext && audioContext.state === "running";
    $("#sound-state").classList.toggle("active", Boolean(active));
    $("#sound-state").innerHTML = `<i></i> ${active ? "AUDIO READY" : "TAP TO ENABLE"}`;
    $("#audio-unlock").setAttribute("aria-label", active ? "Âm thanh đang bật" : "Bật âm thanh");
  };

  const initializeAudio = async () => {
    if (!audioContext) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) { showToast("Trình duyệt chưa hỗ trợ Web Audio."); return false; }
      audioContext = new Engine();
      masterGain = audioContext.createGain();
      const compressor = audioContext.createDynamicsCompressor();
      compressor.threshold.value = -18; compressor.knee.value = 14; compressor.ratio.value = 3; compressor.attack.value = .004; compressor.release.value = .2;
      masterGain.gain.value = Number($("#master-volume").value) / 100;
      masterGain.connect(compressor); compressor.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") await audioContext.resume();
    updateAudioState();
    return true;
  };

  const playTone = (midi, when, duration = .58, velocity = .72) => {
    if (!audioContext || !masterGain) return;
    const frequency = 440 * Math.pow(2, (midi - 69) / 12);
    const envelope = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.setValueAtTime(5700, when); filter.frequency.exponentialRampToValueAtTime(2200, when + Math.min(.24, duration * .7));
    envelope.gain.setValueAtTime(.0001, when); envelope.gain.exponentialRampToValueAtTime(Math.max(.012, velocity * .27), when + .008); envelope.gain.exponentialRampToValueAtTime(Math.max(.006, velocity * .105), when + Math.min(.13, duration * .42)); envelope.gain.setValueAtTime(Math.max(.004, velocity * .064), when + Math.max(.16, duration)); envelope.gain.exponentialRampToValueAtTime(.0001, when + duration + .24);
    envelope.connect(filter); filter.connect(masterGain);
    [["triangle",1,1],["sine",2,.15],["sine",3.97,.035]].forEach(([type,ratio,level]) => { const osc=audioContext.createOscillator(),gain=audioContext.createGain(); osc.type=type; osc.frequency.value=frequency*ratio; gain.gain.value=level; osc.connect(gain); gain.connect(envelope); osc.start(when); osc.stop(when+duration+.26); });
  };

  const buildKeyboard = () => {
    const keyboard = $("#piano-keyboard");
    keyboard.replaceChildren();
    pianoKeyElements = new Map();
    for (let midi = 60; midi <= 83; midi += 1) {
      if (isBlack(midi)) continue;
      const key = document.createElement("button");
      key.type = "button"; key.className = "piano-key white"; key.dataset.midi = midi;
      key.setAttribute("aria-label", `${noteName(midi)}, phím ${keyLabels[midi]}`);
      key.innerHTML = `<span class="key-note-label"><b>${noteName(midi)}</b><small>${keyLabels[midi]}</small></span>`;
      keyboard.append(key); pianoKeyElements.set(midi,key);
    }
    for (let midi = 60; midi <= 83; midi += 1) {
      if (!isBlack(midi)) continue;
      const key = document.createElement("button");
      key.type = "button"; key.className = "piano-key black"; key.dataset.midi = midi;
      key.setAttribute("aria-label", `${noteName(midi)}, phím ${keyLabels[midi]}`);
      key.innerHTML = `<span class="key-note-label"><b>${noteName(midi)}</b><small>${keyLabels[midi]}</small></span>`;
      keyboard.append(key); pianoKeyElements.set(midi,key);
    }
    sizeBlackKeys();
  };

  const sizeBlackKeys = () => {
    const keyboard = $("#piano-keyboard");
    if (!keyboard.clientWidth) return;
    const whiteWidth = keyboard.clientWidth / 14;
    const blackWidth = whiteWidth * .57;
    pianoKeyElements.forEach((key,midi) => {
      if (!key.classList.contains("black")) return;
      const octave = Math.floor((midi - 60) / 12), before = ({1:0,3:1,6:3,8:4,10:5})[midi % 12];
      key.style.left = `${(octave * 7 + before + 1) * whiteWidth - blackWidth / 2}px`;
      key.style.width = `${blackWidth}px`;
    });
  };

  const keyCenter = (midi,width) => {
    const whiteWidth = width / 14, octave = Math.floor((midi - 60) / 12), pitch = midi % 12, whiteIndex = [0,2,4,5,7,9,11].indexOf(pitch);
    return whiteIndex >= 0 ? (octave * 7 + whiteIndex + .5) * whiteWidth : (octave * 7 + ({1:0,3:1,6:3,8:4,10:5})[pitch] + 1) * whiteWidth;
  };

  const flashKey = (midi) => { const key = pianoKeyElements.get(midi); if (!key) return; key.classList.add("active"); setTimeout(() => key.classList.remove("active"), 210); };

  const handleNote = async (midi) => {
    if (!await initializeAudio()) return;
    flashKey(midi); playTone(midi,audioContext.currentTime,.58,.74);
    if (songState?.mode === "practice") {
      const expected = songState.song.notes[songState.practiceIndex];
      if (expected && expected.midi === midi) {
        songState.practiceIndex += 1;
        songState.practiceDue = Math.max(songState.practiceDue + expected.beats * songState.beatSeconds, audioContext.currentTime + .14);
        updateProgress();
        if (songState.practiceIndex >= songState.song.notes.length) { finishSong(true); return; }
        updateCue(); $("#lesson-message").textContent = "Đúng rồi — chờ nốt sáng tiếp theo. Không cần vội.";
      } else if (expected) $("#lesson-message").textContent = `Thử lại ${noteName(expected.midi)} / phím ${keyLabels[expected.midi]}.`;
    } else {
      $("#note-prompt").textContent = `LIVE NOTE / ${noteName(midi)}`;
      $("#lesson-message").textContent = "Đang chơi tự do. Chọn bài để xem nốt rơi dẫn đường.";
    }
  };

  const updateProgress = () => {
    if (!songState) return;
    const done = songState.mode === "practice" ? songState.practiceIndex : songState.scheduledIndex;
    const total = songState.song.notes.length;
    $("#lesson-progress-text").textContent = `${done} / ${total} NOTES`;
    $("#lesson-progress-bar").style.width = `${done / total * 100}%`;
  };

  const updateCue = () => {
    if (!songState) return;
    const at = songState.mode === "practice" ? songState.practiceIndex : songState.scheduledIndex;
    const next = songState.song.notes[at];
    if (!next) return;
    $("#next-note").textContent = noteName(next.midi);
    $("#next-note-name").textContent = `${noteName(next.midi).replace(/[0-9]/g, "")} / PHÍM ${keyLabels[next.midi]}`;
    $("#note-prompt").textContent = `${songState.mode === "practice" ? "PLAY" : "NEXT"} ${noteName(next.midi)} · ${keyLabels[next.midi]}`;
    $("#finger-indicator").textContent = ({0:"1",2:"2",4:"3",5:"1",7:"2",9:"3",11:"4"})[next.midi % 12] || "♯";
    $("#measure-label").textContent = `BAR ${String(Math.floor((songState.beatStarts[at] || 0) / 4) + 1).padStart(2,"0")}`;
  };

  const updateSongInfo = (id) => {
    const item = songMap.get(id);
    if (!item) return;
    if (songState) finishSong(false);
    $("#song-select").value = id;
    $("#song-composer").textContent = item.composer.toUpperCase();
    $("#song-difficulty").textContent = item.level;
    $("#roll-title").textContent = id.startsWith("mozart") ? "MOZART / K.265" : item.title.toUpperCase();
    $("#score-source").href = item.source;
    $("#lesson-message").textContent = item.description;
    $("#note-prompt").textContent = "CHỌN NGHE MẪU HOẶC LUYỆN TẬP";
    $("#next-note").textContent = noteName(item.notes[0].midi);
    $("#next-note-name").textContent = `${noteName(item.notes[0].midi).replace(/[0-9]/g, "")} / PHÍM ${keyLabels[item.notes[0].midi]}`;
    $("#finger-indicator").textContent = ({0:"1",2:"2",4:"3",5:"1",7:"2",9:"3",11:"4"})[item.notes[0].midi % 12] || "♯";
    $("#lesson-progress-text").textContent = `0 / ${item.notes.length} NOTES`;
    $("#lesson-progress-bar").style.width = "0%";
    $(".songbook-card.active")?.classList.remove("active");
    $(`[data-song-card="${id}"]`)?.classList.add("active");
  };

  const populateSongs = () => {
    $("#song-select").innerHTML = songs.map((item) => `<option value="${item.id}">${item.title} — ${item.composer}</option>`).join("");
    $("#songbook-grid").innerHTML = songs.map((item,index) => `<article class="songbook-card${index === 0 ? " active" : ""}" data-song-card="${item.id}"><div><span>PIECE / ${String(index + 1).padStart(2,"0")} · ${item.key}</span><h3>${item.title}</h3><p>${item.composer} · ${item.level}</p></div><button type="button" data-play-song="${item.id}" aria-label="Chọn ${item.title}">▶</button></article>`).join("");
    updateSongInfo(songs[0].id);
  };

  const updateVolume = () => {
    const slider = $("#master-volume"), value = Number(slider.value);
    if (masterGain && audioContext) masterGain.gain.setTargetAtTime(value / 100, audioContext.currentTime, .015);
    $("#volume-value").textContent = `${value}%`;
  };

  const resizeRoll = () => {
    const stage = $("#roll-stage");
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvasRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(rect.width * canvasRatio);
    const height = Math.round(rect.height * canvasRatio);
    if (rollCanvas.width !== width || rollCanvas.height !== height) {
      rollCanvas.width = width;
      rollCanvas.height = height;
    }
    drawRollFrame();
  };

  const drawRollFrame = () => {
    if (!rollCanvas.width || !rollCanvas.height) return;
    const context = rollCanvas.getContext("2d");
    const width = rollCanvas.width / canvasRatio;
    const height = rollCanvas.height / canvasRatio;
    const hitY = height - 25;
    context.setTransform(canvasRatio, 0, 0, canvasRatio, 0, 0);
    context.clearRect(0, 0, width, height);

    context.lineWidth = .7;
    context.strokeStyle = "rgba(205,225,229,.09)";
    for (let key = 0; key <= 14; key += 1) {
      const x = (width / 14) * key;
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, hitY); context.stroke();
    }
    for (let beat = 1; beat < 5; beat += 1) {
      const y = hitY - beat * Math.min(48, (hitY - 20) / 4);
      context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke();
    }

    if (songState) {
      const now = audioContext.currentTime;
      const pixelsPerBeat = Math.min(48, (hitY - 20) / 4);
      const currentBeat = Math.max(0, (now - songState.startAt) / songState.beatSeconds);
      const noteIndices = songState.mode === "practice" ? [songState.practiceIndex] : songState.song.notes.map((_, index) => index);
      noteIndices.forEach((index) => {
        const note = songState.song.notes[index];
        if (!note) return;
        const beatAt = songState.mode === "practice" ? Math.max(0, (songState.practiceDue - songState.startAt) / songState.beatSeconds) : songState.beatStarts[index];
        if (songState.mode !== "practice" && (beatAt < currentBeat - note.beats || beatAt > currentBeat + 4.5)) return;
        const y = hitY - (beatAt - currentBeat) * pixelsPerBeat;
        const noteHeight = Math.max(9, note.beats * pixelsPerBeat * .7);
        const noteWidth = (width / 14) * (isBlack(note.midi) ? .57 : .72);
        const x = keyCenter(note.midi, width) - noteWidth / 2;
        const top = y - noteHeight;
        if (y < -5 || top > hitY + 3) return;
        context.fillStyle = isBlack(note.midi) ? "#ffd8b0" : "#b9f0f2";
        context.globalAlpha = songState.mode === "practice" ? .95 : .84;
        context.shadowColor = context.fillStyle;
        context.shadowBlur = 8;
        context.beginPath();
        if (typeof context.roundRect === "function") context.roundRect(x, top, noteWidth, noteHeight, 3);
        else context.rect(x, top, noteWidth, noteHeight);
        context.fill();
        context.shadowBlur = 0;
        context.globalAlpha = 1;
        context.fillStyle = "rgba(8,13,16,.52)";
        context.font = "600 10px Tahoma, Geneva, sans-serif";
        context.fillText(noteName(note.midi), x + 3, top + Math.min(noteHeight - 2, 12));
      });
    }
  };

  const animateRoll = () => {
    if (!songState) return;
    drawRollFrame();
    animationId = requestAnimationFrame(animateRoll);
  };

  const scheduleNotes = () => {
    if (!songState || songState.mode !== "listen" || !audioContext) return;
    const now = audioContext.currentTime;
    const horizon = now + .14;
    while (songState.scheduledIndex < songState.song.notes.length) {
      const index = songState.scheduledIndex;
      const note = songState.song.notes[index];
      const noteTime = songState.startAt + songState.beatStarts[index] * songState.beatSeconds;
      if (noteTime > horizon) break;
      if (noteTime > now - .04) {
        if (!muteGuideNotes) playTone(note.midi, noteTime, Math.max(.22, note.beats * songState.beatSeconds * .82), note.velocity || .68);
        const delay = Math.max(0, (noteTime - now) * 1000);
        setTimeout(() => flashKey(note.midi), delay);
      }
      songState.scheduledIndex += 1;
      updateProgress();
      updateCue();
    }
    const completionTime = songState.startAt + songState.totalBeats * songState.beatSeconds + .25;
    if (songState.scheduledIndex >= songState.song.notes.length && now >= completionTime) finishSong(true);
  };

  const startSong = async () => {
    const item = songMap.get($("#song-select").value);
    if (!item || !await initializeAudio()) return;
    if (songState) finishSong(false);
    const beatSeconds = 60 / item.bpm / (Number($("#speed-slider").value) / 100);
    const beatStarts = [];
    let totalBeats = 0;
    item.notes.forEach((note) => { beatStarts.push(totalBeats); totalBeats += note.beats; });
    const startAt = audioContext.currentTime + .45;
    songState = {
      song: item,
      mode: practiceMode ? "practice" : "listen",
      beatSeconds,
      beatStarts,
      totalBeats,
      startAt,
      scheduledIndex: 0,
      practiceIndex: 0,
      practiceDue: startAt + beatSeconds * 2.3
    };
    $("#play-lesson").innerHTML = "<span>Ⅱ</span> Đang chạy";
    $("#play-lesson").classList.add("is-playing");
    $("#note-prompt").textContent = songState.mode === "practice" ? "CHỜ NỐT RƠI / BẤM PHÍM SÁNG" : "LISTEN MODE / NOTES IN MOTION";
    updateProgress();
    updateCue();
    if (songState.mode === "listen") {
      scheduleNotes();
      schedulerId = window.setInterval(scheduleNotes, 25);
    }
    animationId = requestAnimationFrame(animateRoll);
  };

  const finishSong = (completed) => {
    if (!songState) return;
    const total = songState.song.notes.length;
    clearInterval(schedulerId);
    cancelAnimationFrame(animationId);
    schedulerId = 0;
    animationId = 0;
    songState = null;
    $("#play-lesson").innerHTML = "<span>▶</span> Bắt đầu";
    $("#play-lesson").classList.remove("is-playing");
    if (completed) {
      $("#lesson-progress-text").textContent = `${total} / ${total} NOTES`;
      $("#lesson-progress-bar").style.width = "100%";
      $("#note-prompt").textContent = "PIECE COMPLETE";
      $("#lesson-message").textContent = "Hoàn thành. Bạn có thể chơi lại, chọn bài khác hoặc thử tự bấm.";
      showToast("Hoàn thành giai điệu!");
    } else {
      $("#lesson-progress-text").textContent = `0 / ${total} NOTES`;
      $("#lesson-progress-bar").style.width = "0%";
      $("#note-prompt").textContent = "CHỌN BÀI ĐỂ BẮT ĐẦU";
    }
    drawRollFrame();
  };

  const init = () => {
    populateSongs(); buildKeyboard(); resizeRoll();
    const observer = new ResizeObserver(() => { resizeRoll(); sizeBlackKeys(); });
    observer.observe($("#roll-stage")); observer.observe($("#piano-keyboard"));
    $("#song-select").addEventListener("change",(event) => updateSongInfo(event.target.value));
    $("#songbook-grid").addEventListener("click",(event) => { const button=event.target.closest("[data-play-song]"); if(button){updateSongInfo(button.dataset.playSong);startSong();} });
    $("#play-lesson").addEventListener("click",startSong);
    $("#stop-lesson").addEventListener("click",() => finishSong(false));
    $("#mute-guide-button").addEventListener("click",(event) => {
      muteGuideNotes = !muteGuideNotes;
      event.currentTarget.setAttribute("aria-pressed",String(muteGuideNotes));
      event.currentTarget.setAttribute("aria-label",muteGuideNotes ? "Bật tiếng nốt gợi ý" : "Tắt tiếng nốt gợi ý");
      event.currentTarget.querySelector("small").textContent = muteGuideNotes ? "GUIDE MUTED" : "GUIDE ON";
      showToast(muteGuideNotes ? "Nốt gợi ý tắt tiếng — phím bạn bấm vẫn có tiếng." : "Nốt gợi ý đang phát âm thanh.");
    });
    $("#practice-toggle").addEventListener("click",(event) => { const enabled=event.currentTarget.getAttribute("aria-pressed")!=="true"; event.currentTarget.setAttribute("aria-pressed",String(enabled)); event.currentTarget.querySelector("span").textContent=enabled?"LUYỆN TẬP":"NGHE MẪU"; $("#mode-description").textContent=enabled?"Tự bấm theo nốt rơi":"Nghe mẫu và xem phím sáng"; if(songState)finishSong(false); });
    $("#speed-slider").addEventListener("input",(event) => {
      $("#speed-value").textContent = `${event.target.value}%`;
      if (!songState || !audioContext) return;
      const now = audioContext.currentTime;
      const oldBeat = songState.beatSeconds;
      const beatPosition = Math.max(0, (now - songState.startAt) / oldBeat);
      const practiceBeatsRemaining = songState.mode === "practice" ? Math.max(0, (songState.practiceDue - now) / oldBeat) : 0;
      songState.beatSeconds = 60 / songState.song.bpm / (Number(event.target.value) / 100);
      songState.startAt = now - beatPosition * songState.beatSeconds;
      if (songState.mode === "practice") songState.practiceDue = now + practiceBeatsRemaining * songState.beatSeconds;
      updateCue();
    });
    $("#audio-unlock").addEventListener("click",async() => { if(await initializeAudio())showToast("Âm thanh piano đã bật."); });
    $("#master-volume").addEventListener("input",updateVolume);
    $("#piano-keyboard").addEventListener("pointerdown",(event) => { const key=event.target.closest("[data-midi]"); if(key){event.preventDefault();handleNote(Number(key.dataset.midi));} });
    document.addEventListener("keydown",(event) => { if(["INPUT","SELECT","TEXTAREA"].includes(event.target.tagName))return; if(event.code==="Space"){event.preventDefault();startSong();return;} const midi=keyMap[event.code]; if(midi!==undefined&&!event.repeat){event.preventDefault();handleNote(midi);} });
    updateVolume();
  };

  init();
})();
