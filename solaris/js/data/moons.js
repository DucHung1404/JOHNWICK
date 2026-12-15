(function () {
  const S = window.SOLARIS;
  const NASA_MOONS = { id: 'nasa-moons', label: 'NASA — Moons', url: 'https://science.nasa.gov/solar-system/moons/' };

  S.data.moons = [
    {
      id: 'moon', name: 'The Moon', nameVi: 'Mặt Trăng', parentPlanet: 'Earth', parentId: 'earth', type: 'Major Moon', tagline: 'Our Constant Companion', accentColor: '#C0C0C0',
      imageUrl: 'images/moons/moon.jpg',
      intro: 'The Moon stabilizes Earth’s axial tilt and drives our ocean tides.',
      metrics: {
        diameter: { value: 3474, unit: 'km' },
        mass: { value: 7.342e22, unit: 'kg' },
        gravity: { value: 1.62, unit: 'm/s²' },
        distanceFromParent: { value: 384400, unit: 'km', note: 'average' },
        orbitalPeriod: { value: 27.3, unit: 'Earth days' }
      },
      facts: [{ text: 'Always shows the same face to Earth.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    },
    {
      id: 'europa', name: 'Europa', nameVi: 'Sao Âu La Ba', parentPlanet: 'Jupiter', parentId: 'jupiter', type: 'Ocean Moon', tagline: 'The Icy Enigma', accentColor: '#E8DBC8',
      imageUrl: 'images/moons/europa.jpg',
      intro: 'Beneath its icy crust lies a global ocean of liquid water.',
      metrics: {
        diameter: { value: 3122, unit: 'km' },
        mass: { value: 4.799e22, unit: 'kg' },
        gravity: { value: 1.31, unit: 'm/s²' },
        distanceFromParent: { value: 670900, unit: 'km' },
        orbitalPeriod: { value: 3.55, unit: 'Earth days' }
      },
      facts: [{ text: 'Contains more water than Earth’s oceans.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    },
    {
      id: 'ganymede', name: 'Ganymede', nameVi: 'Sao Cam Mộc', parentPlanet: 'Jupiter', parentId: 'jupiter', type: 'Major Moon', tagline: 'The Largest Moon', accentColor: '#9C8C7C',
      imageUrl: 'images/moons/ganymede.jpg',
      intro: 'The largest moon in the Solar System, bigger than Mercury.',
      metrics: {
        diameter: { value: 5268, unit: 'km' },
        mass: { value: 1.4819e23, unit: 'kg' },
        gravity: { value: 1.43, unit: 'm/s²' },
        distanceFromParent: { value: 1070400, unit: 'km' },
        orbitalPeriod: { value: 7.15, unit: 'Earth days' }
      },
      facts: [{ text: 'The only moon with its own magnetic field.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    },
    {
      id: 'titan', name: 'Titan', nameVi: 'Sao Thái Điếu', parentPlanet: 'Saturn', parentId: 'saturn', type: 'Atmospheric Moon', tagline: 'Earth’s Toxic Twin', accentColor: '#D9A05B',
      imageUrl: 'images/moons/titan.jpg',
      intro: 'The only moon with a dense atmosphere and liquid on its surface.',
      metrics: {
        diameter: { value: 5150, unit: 'km' },
        mass: { value: 1.3452e23, unit: 'kg' },
        gravity: { value: 1.35, unit: 'm/s²' },
        distanceFromParent: { value: 1221870, unit: 'km' },
        orbitalPeriod: { value: 15.9, unit: 'Earth days' }
      },
      facts: [{ text: 'Has rivers and lakes of liquid methane.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    },
    {
      id: 'enceladus', name: 'Enceladus', nameVi: 'Sao Enceladus', parentPlanet: 'Saturn', parentId: 'saturn', type: 'Ocean Moon', tagline: 'The Geyser Moon', accentColor: '#F2F5F8',
      imageUrl: 'images/moons/enceladus.jpg',
      intro: 'Famous for massive plumes of water vapor erupting from its south pole.',
      metrics: {
        diameter: { value: 504, unit: 'km' },
        mass: { value: 1.08e20, unit: 'kg' },
        gravity: { value: 0.11, unit: 'm/s²' },
        distanceFromParent: { value: 238040, unit: 'km' },
        orbitalPeriod: { value: 1.37, unit: 'Earth days' }
      },
      facts: [{ text: 'Feeds Saturn’s E-ring.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    },
    {
      id: 'io', name: 'Io', nameVi: 'Sao Io', parentPlanet: 'Jupiter', parentId: 'jupiter', type: 'Volcanic Moon', tagline: 'The Volcano World', accentColor: '#E6D55E',
      imageUrl: 'images/moons/io.jpg',
      intro: 'The most volcanically active body in the Solar System.',
      metrics: {
        diameter: { value: 3643, unit: 'km' },
        mass: { value: 8.931e22, unit: 'kg' },
        gravity: { value: 1.79, unit: 'm/s²' },
        distanceFromParent: { value: 421700, unit: 'km' },
        orbitalPeriod: { value: 1.77, unit: 'Earth days' }
      },
      facts: [{ text: 'Hundreds of active volcanoes.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    },
    {
      id: 'triton', name: 'Triton', nameVi: 'Sao Hải Vệ Nhất', parentPlanet: 'Neptune', parentId: 'neptune', type: 'Captured Moon', tagline: 'The Backward Moon', accentColor: '#D1B2B2',
      imageUrl: 'images/moons/triton.jpg',
      intro: 'Orbits in the opposite direction, likely a captured Kuiper Belt object.',
      metrics: {
        diameter: { value: 2707, unit: 'km' },
        mass: { value: 2.139e22, unit: 'kg' },
        gravity: { value: 0.78, unit: 'm/s²' },
        distanceFromParent: { value: 354759, unit: 'km' },
        orbitalPeriod: { value: -5.87, unit: 'Earth days', note: 'retrograde' }
      },
      facts: [{ text: 'One of the coldest objects in the Solar System.', source: 'nasa-moons' }],
      sources: [NASA_MOONS],
    }
  ];
})();