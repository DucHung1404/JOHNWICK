# Sources

Primary references used for SOLARIS content. Every factual claim in
`js/data/*.js` must trace to one of these (or a source cited inline in the
data object itself).

## Authoritative data

- **NASA Planetary Fact Sheet** — https://nssdc.gsfc.nasa.gov/planetary/factsheet/
  Reference for: mass, diameter, gravity, escape velocity, rotation, orbital
  period, axial tilt, mean temperature, moon counts.

- **NASA Sun Fact Sheet** — https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html
  Reference for: Sun mass, radius, temperature, composition.

- **NASA Solar System Exploration** — https://science.nasa.gov/solar-system/
  Reference for: mission history, atmosphere composition, structural descriptions,
  and qualitative content ("facts").

- **NASA Sun** — https://science.nasa.gov/sun/
  Reference for: Sun structure, fusion, activity, lifecycle.

## Secondary references

- **IAU Minor Planet Center** — https://www.minorplanetcenter.net/
  For moon counts and provisional confirmations.

- **ESA Science** — https://www.esa.int/Science_Exploration
  Cross-checks for atmosphere and mission content.

## Volatile values (updated in 2024–2025)

- **Saturn moon count = 274** — announced March 2025 (IAU confirmed 128 new
  moons discovered with the Canada–France–Hawaii Telescope).
- **Uranus moon count = 28** — confirmed February 2024.
- **Neptune moon count = 16** — confirmed February 2024.
- **Jupiter moon count = 95** — confirmed as of 2023.

Values shown in the site carry the "as of" date in their `note` field.

## How to cite a fact

In `js/data/*.js`:

```js
facts: [
  {
    text: 'One million Earths would fit inside the Sun.',
    source: 'nasa-science-sun',   // must match an id in `sources`
  },
],
sources: [
  {
    id: 'nasa-science-sun',
    label: 'NASA Science — The Sun',
    url: 'https://science.nasa.gov/sun/',
  },
],