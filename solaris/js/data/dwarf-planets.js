(function () {
  const S = window.SOLARIS;
  const NASA_DWARF = { id: 'nasa-dwarf', label: 'NASA — Dwarf Planets', url: 'https://science.nasa.gov/solar-system/dwarf-planets/' };

  S.data.dwarfPlanets = [
    {
      id: 'pluto', name: 'Pluto', nameVi: 'Sao Diêm Vương', type: 'dwarf-planet', orderFromSun: 9, tagline: 'The King of the Kuiper Belt', accentColor: '#D4B89C',
      imageUrl: 'images/dwarf-planets/pluto.jpg',
      intro: 'Pluto was considered the ninth planet until 2006, when the IAU reclassified it as a dwarf planet. It is a complex world of ice mountains, nitrogen glaciers, and a hazy blue atmosphere.',
      metrics: {
        distanceFromSun: { value: 5906.4, unit: 'million km', note: 'average' },
        diameter: { value: 2376, unit: 'km' },
        mass: { value: 1.303e22, unit: 'kg' },
        gravity: { value: 0.62, unit: 'm/s²' },
        surfaceTemp: { avg: { value: -229, unit: '°C' } },
        rotationPeriod: { value: -153.3, unit: 'hours', note: 'retrograde' },
        orbitalPeriod: { value: 248, unit: 'Earth years' },
        moons: { value: 5 }
      },
      atmosphere: { composition: [{ gas: 'N₂', percent: 99 }], note: 'Thin, temporary atmosphere.' },
      structure: 'Rocky core, water-ice mantle.', formation: 'Formed in the Kuiper Belt.',
      highlights: ['Heart-shaped nitrogen glacier', 'Charon forms a binary system'],
      facts: [{ text: 'A day lasts 153.3 hours.', source: 'nasa-dwarf' }],
      missions: ['new-horizons'], sources: [NASA_DWARF],
    },
    {
      id: 'ceres', name: 'Ceres', nameVi: 'Sao Cốc Thần', type: 'dwarf-planet', orderFromSun: 5, tagline: 'The Queen of the Asteroid Belt', accentColor: '#A0A0A0',
      imageUrl: 'images/dwarf-planets/ceres.jpg',
      intro: 'Ceres is the largest object in the asteroid belt. It may harbor a subsurface ocean.',
      metrics: {
        distanceFromSun: { value: 413.7, unit: 'million km' },
        diameter: { value: 939, unit: 'km' },
        mass: { value: 9.38e20, unit: 'kg' },
        gravity: { value: 0.27, unit: 'm/s²' },
        surfaceTemp: { avg: { value: -105, unit: '°C' } },
        rotationPeriod: { value: 9.07, unit: 'hours' },
        orbitalPeriod: { value: 4.6, unit: 'Earth years' },
        moons: { value: 0 }
      },
      atmosphere: { composition: [], note: 'No significant atmosphere.' },
      structure: 'Rocky core, icy mantle.', formation: 'Formed ~4.5 billion years ago.',
      highlights: ['Contains 25% of asteroid belt mass', 'Bright spots are salt deposits'],
      facts: [{ text: 'Named after the Roman goddess of agriculture.', source: 'nasa-dwarf' }],
      missions: ['dawn'], sources: [NASA_DWARF],
    },
    {
      id: 'eris', name: 'Eris', nameVi: 'Sao Dự', type: 'dwarf-planet', orderFromSun: 10, tagline: 'The Most Massive Dwarf Planet', accentColor: '#E0E0E0',
      imageUrl: 'images/dwarf-planets/eris.png',
      intro: 'Eris is roughly the same size as Pluto but 27% more massive.',
      metrics: {
        distanceFromSun: { value: 10120, unit: 'million km' },
        diameter: { value: 2326, unit: 'km' },
        mass: { value: 1.646e22, unit: 'kg' },
        gravity: { value: 0.82, unit: 'm/s²' },
        surfaceTemp: { avg: { value: -231, unit: '°C' } },
        rotationPeriod: { value: 25.9, unit: 'hours' },
        orbitalPeriod: { value: 558, unit: 'Earth years' },
        moons: { value: 1, note: 'Dysnomia' }
      },
      atmosphere: { composition: [], note: 'May have a thin methane atmosphere.' },
      structure: 'Rocky surface covered with methane ice.', formation: 'Formed in the scattered disc.',
      highlights: ['More massive than Pluto', 'Extremely eccentric orbit', 'Has one known moon, Dysnomia'],
      facts: [{ text: 'Named after the Greek goddess of discord.', source: 'nasa-dwarf' }],
      missions: [], sources: [NASA_DWARF],
    },
    {
      id: 'haumea', name: 'Haumea', nameVi: 'Sao Haumea', type: 'dwarf-planet', orderFromSun: 11, tagline: 'The Egg-Shaped Planet', accentColor: '#C8D4D8',
      imageUrl: 'images/dwarf-planets/haumea.jpg',
      intro: 'Haumea is unique due to its highly elongated, egg-like shape caused by fast rotation.',
      metrics: {
        distanceFromSun: { value: 6452, unit: 'million km' },
        diameter: { value: 1560, unit: 'km' },
        mass: { value: 4.006e21, unit: 'kg' },
        gravity: { value: 0.44, unit: 'm/s²' },
        surfaceTemp: { avg: { value: -241, unit: '°C' } },
        rotationPeriod: { value: 3.9, unit: 'hours' },
        orbitalPeriod: { value: 283, unit: 'Earth years' },
        moons: { value: 2 }
      },
      atmosphere: { composition: [], note: 'No substantial atmosphere.' },
      structure: 'Rocky core with thick icy crust.', formation: 'Kuiper Belt object.',
      highlights: ['Rotates once every 4 hours', 'Has a ring system'],
      facts: [{ text: 'Spins faster than any other equilibrium body.', source: 'nasa-dwarf' }],
      missions: [], sources: [NASA_DWARF],
    },
    {
      id: 'makemake', name: 'Makemake', nameVi: 'Sao Makemake', type: 'dwarf-planet', orderFromSun: 12, tagline: 'The Icy Wanderer', accentColor: '#C07A5A',
      imageUrl: 'images/dwarf-planets/makemake.jpg',
      intro: 'Makemake is the second-brightest object in the Kuiper Belt after Pluto.',
      metrics: {
        distanceFromSun: { value: 6796, unit: 'million km' },
        diameter: { value: 1430, unit: 'km' },
        mass: { value: 3.1e21, unit: 'kg' },
        gravity: { value: 0.5, unit: 'm/s²' },
        surfaceTemp: { avg: { value: -239, unit: '°C' } },
        rotationPeriod: { value: 22.8, unit: 'hours' },
        orbitalPeriod: { value: 306, unit: 'Earth years' },
        moons: { value: 1, note: 'MK 2' }
      },
      atmosphere: { composition: [], note: 'Possible transient methane atmosphere.' },
      structure: 'Rocky body covered in volatile ices.', formation: 'Kuiper Belt object.',
      highlights: ['Covered in methane ice', 'Reddish hue'],
      facts: [{ text: 'Named after the Rapa Nui creator deity.', source: 'nasa-dwarf' }],
      missions: [], sources: [NASA_DWARF],
    }
  ];
})();