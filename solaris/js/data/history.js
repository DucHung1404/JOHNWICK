(function () {
  const S = window.SOLARIS;
  const NASA_HISTORY = { id: 'nasa-history', label: 'NASA — Solar System History', url: 'https://science.nasa.gov/solar-system/' };

  S.data.history = [
    { when: '4.6 billion years ago', era: 'Cosmic', title: 'Solar System Forms', icon: '💥', image: '', desc: 'A cloud of gas and dust (the solar nebula) collapses under gravity. The Sun ignites at the center, and a protoplanetary disk begins forming around it.' },
    { when: '4.54 billion years ago', era: 'Cosmic', title: 'Earth Forms', icon: '🌍', image: '', desc: 'Through accretion of planetesimals, Earth takes shape in the inner Solar System. It is a molten world, bombarded by impacts.' },
    { when: '4.5 billion years ago', era: 'Cosmic', title: 'The Moon is Born', icon: '🌑', image: '', desc: 'A Mars-sized body (Theia) collides with Earth. The debris coalesces into the Moon — beginning a relationship that will stabilize Earth’s axial tilt.' },
    { when: '4.0 – 3.8 billion years ago', era: 'Cosmic', title: 'Late Heavy Bombardment', icon: '☄️', image: '', desc: 'A period of intense asteroid and comet impacts reshapes the inner planets. Many craters visible on the Moon today date from this era.' },
    { when: '3.8 billion years ago', era: 'Cosmic', title: 'First Life on Earth', icon: '🦠', image: '', desc: 'Chemical traces suggest the earliest known life forms appear in Earth’s oceans.' },
    { when: '1610', era: 'Human', title: 'Galileo Observes Jupiter’s Moons', icon: '🔭', image: '', desc: 'Galileo Galilei points his telescope at Jupiter and discovers four large moons — proving not all bodies orbit Earth. This shatters the geocentric model.' },
    { when: '1781', era: 'Human', title: 'Uranus Discovered', icon: '🔭', image: '', desc: 'William Herschel discovers Uranus — the first planet found with a telescope, doubling the known size of the Solar System.' },
    { when: '1846', era: 'Human', title: 'Neptune Discovered', icon: '🔭', image: '', desc: 'Neptune is found by mathematical prediction (by Urbain Le Verrier) and confirmed observationally by Johann Galle — a triumph of celestial mechanics.' },
    { when: '1930', era: 'Human', title: 'Pluto Discovered', icon: '🔭', image: '', desc: 'Clyde Tombaugh discovers Pluto at Lowell Observatory. It is initially classified as the ninth planet.' },
    { when: '1957', era: 'Human', title: 'Space Age Begins', icon: '🛰️', image: '', desc: 'The Soviet Union launches Sputnik 1, the first artificial satellite. The Space Race begins.' },
    { when: '1969', era: 'Human', title: 'Humans Walk on the Moon', icon: '👨‍🚀', image: 'images/missions/apollo11.jpg', desc: 'Apollo 11 astronauts Neil Armstrong and Buzz Aldrin land on the Moon. "One small step for man, one giant leap for mankind."' },
    { when: '1977', era: 'Human', title: 'Voyagers Launch', icon: '🚀', image: 'images/missions/voyager1.jpg', desc: 'Voyager 1 and 2 depart Earth. Over the next decades they will conduct the first grand tour of the outer planets.' },
    { when: '1990', era: 'Human', title: 'Hubble Space Telescope', icon: '🔭', image: '', desc: 'Hubble launches into low Earth orbit, transforming our view of the cosmos with unprecedented deep-field images.' },
    { when: '2006', era: 'Human', title: 'Pluto Reclassified', icon: '📉', image: '', desc: 'The IAU formally redefines "planet," classifying Pluto as a dwarf planet. The Solar System now has 8 planets and 5 dwarf planets.' },
    { when: '2012', era: 'Human', title: 'Voyager 1 Enters Interstellar Space', icon: '🌌', image: 'images/missions/voyager1.jpg', desc: 'Voyager 1 becomes the first human-made object to cross the heliopause — the boundary of the Sun’s influence.' },
    { when: '2015', era: 'Human', title: 'New Horizons Flies Past Pluto', icon: '🪐', image: 'images/missions/newhorizons.jpg', desc: 'The first close-up images of Pluto reveal a world of nitrogen glaciers, ice mountains, and a hazy atmosphere.' },
    { when: '2021', era: 'Human', title: 'James Webb Space Telescope Launches', icon: '✨', image: 'images/missions/jwst.jpg', desc: 'The most powerful space telescope ever built is launched. It begins observing the universe in infrared from the L2 Lagrange point in 2022.' },
    // PHẦN KẾT MỚI
    { when: '2022 – 2026', era: 'Future', title: 'The Next Frontier', icon: '⏳', image: 'images/missions/JAMESWEBB.jpg', desc: 'JWST delivers its first breathtaking images. The Artemis program prepares to return humans to the Moon, paving the way for Mars. The future of our Solar System is being written right now.' }
  ];
})();