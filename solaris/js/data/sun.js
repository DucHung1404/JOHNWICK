/**
 * Sun data.
 */
(function () {
  const S = window.SOLARIS;
  const NASA_FACT_SHEET = { id: 'nasa-factsheet-sun', label: 'NASA Sun Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html' };
  const NASA_SCIENCE = { id: 'nasa-science-sun', label: 'NASA Science — The Sun', url: 'https://science.nasa.gov/sun/' };

  S.data.sun = {
    id: 'sun', 
    name: 'Sun', 
    nameVi: 'Mặt Trời', 
    type: 'G2V main-sequence star', 
    tagline: 'The heart of our Solar System', 
    accentColor: '#F0B429',
    imageUrl: 'images/sun/sun.jpg',
    intro: 'The Sun is a G-type main-sequence star (G2V) at the center of our Solar System. It contains 99.86% of the system’s total mass and produces the energy that sustains life on Earth through nuclear fusion in its core.',
    
    metrics: { 
      diameter: { value: 1391400, unit: 'km', note: 'about 109 × Earth' }, 
      mass: { value: 1.989e30, unit: 'kg', note: '99.86% of Solar System mass' }, 
      surfaceGravity: { value: 274, unit: 'm/s²', note: 'about 28 × Earth gravity' }, 
      photosphereTemp: { value: 5505, unit: '°C', note: 'visible surface temperature' }, 
      coreTemp: { value: 15000000, unit: '°C', note: '15 million °C — site of fusion' }, 
      coronaTemp: { value: 1500000, unit: '°C', note: 'outer atmosphere — approx. 1–3 million °C' }, 
      rotationPeriod: { value: 25.05, unit: 'days', note: 'sidereal, at equator' }, 
      age: { value: 4.6, unit: 'billion years', note: 'about halfway through main-sequence lifetime' }, 
      luminosity: { value: 3.828e26, unit: 'W', note: 'total energy output' }, 
      distanceFromEarth: { value: 149.6, unit: 'million km', note: '1 astronomical unit (AU), average' } 
    },
    
    composition: [
      { element: 'Hydrogen', symbol: 'H', percent: 73.46 }, 
      { element: 'Helium', symbol: 'He', percent: 24.85 }, 
      { element: 'Oxygen', symbol: 'O', percent: 0.77 }, 
      { element: 'Carbon', symbol: 'C', percent: 0.29 }, 
      { element: 'Iron', symbol: 'Fe', percent: 0.16 }, 
      { element: 'Other', symbol: '—', percent: 0.47 }
    ],
    
    structure: { 
      core: { title: 'Core', description: 'Extends to about 0.25 of the solar radius. Temperatures reach ~15 million °C and pressures ~250 billion atmospheres. Here, hydrogen fuses into helium via the proton–proton chain.' }, 
      radiativeZone: { title: 'Radiative Zone', description: 'From roughly 0.25 to 0.7 of the solar radius. Energy is transported outward by radiative diffusion.' }, 
      convectiveZone: { title: 'Convective Zone', description: 'From ~0.7 solar radius to the surface. Plasma churns like boiling water, carrying energy by convection.' }, 
      photosphere: { title: 'Photosphere', description: 'The visible surface, ~5,505 °C. It is only a few hundred kilometers thick but emits the sunlight we see.' }, 
      chromosphere: { title: 'Chromosphere', description: 'A thin layer above the photosphere, a few thousand kilometers thick, visible during total solar eclipses.' }, 
      corona: { title: 'Corona', description: 'The outermost atmosphere, extending millions of kilometers, much hotter than the photosphere.' } 
    },
    
    fusion: 'The Sun fuses hydrogen into helium via the proton–proton chain. Each second, it converts about 4 million tonnes of mass into energy.',
    
    activity: { 
      sunspots: 'Dark regions on the photosphere where intense magnetic fields suppress convection.', 
      solarWind: 'A continuous stream of charged particles flowing outward from the corona at 400–800 km/s.', 
      flaresAndCMEs: 'Solar flares are sudden bursts of radiation; coronal mass ejections (CMEs) hurl billions of tonnes of plasma into space.' 
    },
    
    lifecycle: 'The Sun is ~4.6 billion years old. In about 5 billion years it will exhaust core hydrogen, expand into a red giant, then shed its outer layers as a planetary nebula, leaving a white dwarf remnant.',
    
    highlights: [
      'Contains 99.86% of the mass of the entire Solar System', 
      'Energy produced in the core takes ~170,000 years to reach the surface', 
      'The corona is ~300× hotter than the visible surface'
    ],
    
    facts: [
      { text: 'One million Earths would fit inside the Sun.', source: 'nasa-science-sun' }, 
      { text: 'Sunlight takes about 8 minutes and 20 seconds to reach Earth.', source: 'nasa-science-sun' }, 
      { text: 'The Sun’s magnetic field flips polarity roughly every 11 years.', source: 'nasa-factsheet-sun' }
    ],
    
    missions: ['parker-solar-probe', 'sdo', 'soho', 'solar-orbiter'], 
    sources: [NASA_FACT_SHEET, NASA_SCIENCE]
  };
})();