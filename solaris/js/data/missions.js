/**
 * Space Missions data.
 */
(function () {
  const S = window.SOLARIS;
  const NASA_MISSION = { id: 'nasa-missions', label: 'NASA — Missions', url: 'https://science.nasa.gov/missions/' };

  S.data.missions = [
    {
      id: 'voyager-1', name: 'Voyager 1', agency: 'NASA', launchYear: 1977, status: 'Active', type: 'Flyby / Interstellar Probe', target: 'Jupiter, Saturn, Interstellar Space', color: '#F0B429',
      imageUrl: 'images/missions/voyager1.jpg',
      description: 'Voyager 1 is the most distant human-made object from Earth. After its historic flybys of Jupiter and Saturn, it crossed into interstellar space in 2012 — the first spacecraft ever to do so.',
      highlights: ['First spacecraft to enter interstellar space (August 2012)', 'Took the famous "Pale Blue Dot" photograph in 1990', 'Carries the Golden Record — a message to potential extraterrestrial life'],
      facts: [{ text: 'Voyager 1 is over 24 billion km from Earth — light takes ~22 hours to reach it.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'voyager-2', name: 'Voyager 2', agency: 'NASA', launchYear: 1977, status: 'Active', type: 'Flyby / Interstellar Probe', target: 'Jupiter, Saturn, Uranus, Neptune', color: '#4DD0E1',
      imageUrl: 'images/missions/voyager2.jpg',
      description: 'Voyager 2 is the only spacecraft to have visited all four gas giant planets. It entered interstellar space in 2018, six years after its twin Voyager 1.',
      highlights: ['Only spacecraft to visit Uranus (1986) and Neptune (1989)', 'Discovered 11 new moons of Uranus', 'Revealed the Great Dark Spot on Neptune'],
      facts: [{ text: 'Voyager 2 completed its "Grand Tour" using a rare planetary alignment that occurs once every 176 years.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'cassini-huygens', name: 'Cassini-Huygens', agency: 'NASA / ESA / ASI', launchYear: 1997, status: 'Completed', type: 'Orbiter + Lander', target: 'Saturn, Titan', color: '#E4C97C',
      imageUrl: 'images/missions/cassini.jpg',
      description: 'Cassini orbited Saturn for 13 years, transforming our understanding of the ringed planet and its moons. It carried the Huygens probe, which landed on Titan in 2005.',
      highlights: ['Discovered geysers on Enceladus venting water from a subsurface ocean', 'Huygens probe made first landing on Titan', 'Observed the formation and disappearance of storms in Saturn’s atmosphere'],
      facts: [{ text: 'Cassini ended its mission in 2017 by deliberately plunging into Saturn’s atmosphere.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'new-horizons', name: 'New Horizons', agency: 'NASA', launchYear: 2006, status: 'Active', type: 'Flyby', target: 'Pluto, Arrokoth, Kuiper Belt', color: '#D4B89C',
      imageUrl: 'images/missions/newhorizons.jpg',
      description: 'New Horizons flew past Pluto in July 2015, revealing a complex world with nitrogen glaciers, ice mountains, and a hazy atmosphere. In 2019, it visited Arrokoth.',
      highlights: ['First close-up images of Pluto and its moons', 'Discovered Sputnik Planitia — a vast nitrogen glacier heart', 'Flew past Arrokoth (486958) in the Kuiper Belt on Jan 1, 2019'],
      facts: [{ text: 'New Horizons traveled 9.5 years to reach Pluto — the longest journey to a primary target in history.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'juno', name: 'Juno', agency: 'NASA', launchYear: 2011, status: 'Active', type: 'Orbiter', target: 'Jupiter', color: '#D8A76A',
      imageUrl: 'images/missions/juno.jpg',
      description: 'Juno is studying Jupiter’s interior structure, magnetic field, and atmosphere from a highly elliptical polar orbit.',
      highlights: ['Revealed that Jupiter’s core may be "fuzzy" rather than solid', 'Discovered cyclones at both poles', 'Captured stunning close-up images of the Great Red Spot'],
      facts: [{ text: 'Juno’s orbit takes it as close as 4,200 km above Jupiter’s cloud tops.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'perseverance', name: 'Perseverance', agency: 'NASA', launchYear: 2020, status: 'Active', type: 'Rover', target: 'Mars — Jezero Crater', color: '#C1440E',
      imageUrl: 'images/missions/perseverance.jpg',
      description: 'Perseverance is searching for signs of ancient microbial life in Jezero Crater — an ancient river delta on Mars.',
      highlights: ['First rover to collect and cache samples for future return to Earth', 'Deployed Ingenuity — the first powered flight on another planet', 'Produced oxygen from the Martian atmosphere (MOXIE experiment)'],
      facts: [{ text: 'Perseverance landed on February 18, 2021, using the "sky crane" maneuver.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'apollo-11', name: 'Apollo 11', agency: 'NASA', launchYear: 1969, status: 'Completed', type: 'Crewed Lander', target: 'The Moon', color: '#C0C0C0',
      imageUrl: 'images/missions/apollo11.jpg',
      description: 'Apollo 11 was the first crewed mission to land humans on the Moon. Neil Armstrong and Buzz Aldrin spent about two hours on the lunar surface.',
      highlights: ['First human footsteps on another world (July 20, 1969)', 'Returned 21.5 kg of lunar samples', 'Watched live by an estimated 650 million people'],
      facts: [{ text: 'The Apollo Guidance Computer had roughly the computing power of a modern pocket calculator.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
    {
      id: 'james-webb', name: 'James Webb Space Telescope', agency: 'NASA / ESA / CSA', launchYear: 2021, status: 'Active', type: 'Space Telescope', target: 'Deep Space — infrared astronomy', color: '#7C6DB8',
      imageUrl: 'images/missions/jwst.jpg',
      description: 'JWST is the most powerful space telescope ever built. Its 6.5-meter gold-coated mirror observes in infrared light, allowing us to see the earliest galaxies.',
      highlights: ['Can see objects over 13.5 billion years old — near the dawn of the universe', 'Detects water vapor and CO₂ in exoplanet atmospheres', 'Revealed unprecedented detail in nebulae, galaxies, and stellar nurseries'],
      facts: [{ text: 'JWST orbits 1.5 million km from Earth at the L2 Lagrange point.', source: 'nasa-missions' }], sources: [NASA_MISSION],
    },
  ];
})();