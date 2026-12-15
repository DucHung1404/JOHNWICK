# Data Schema

Defines the shape of every data object used by SOLARIS views. Views must treat
data as read-only; do not mutate.

## Planet

```js
{
  id: string,                 // kebab-case, matches route param
  name: string,               // English
  nameVi: string,             // Vietnamese translation
  type: 'terrestrial' | 'gas-giant' | 'ice-giant',
  orderFromSun: number,       // 1..8
  tagline: string,            // short poetic tagline
  accentColor: string,        // hex — used for page theme

  intro: string,              // 2-4 sentences, plain text

  metrics: {
    distanceFromSun?: { value: number, unit: string, note?: string },
    diameter?:        { value: number, unit: string, note?: string },
    mass?:            { value: number, unit: string, note?: string },
    gravity?:         { value: number, unit: string, note?: string },
    escapeVelocity?:  { value: number, unit: string },
    surfaceTemp?: {
      avg?: { value: number, unit: string },
      min?: { value: number, unit: string, note?: string },
      max?: { value: number, unit: string, note?: string },
      note?: string,          // for gas giants: "cloud-top" vs "surface"
    },
    rotationPeriod?: { value: number, unit: string, note?: string },  // negative = retrograde
    orbitalPeriod?:  { value: number, unit: string, note?: string },
    moons?:          { value: number, note?: string },                 // note = "as of <date>"
    axialTilt?:      { value: number, unit: string, note?: string },
  },

  atmosphere: {
    composition: Array<{ gas: string, percent: number }>,  // must sum to ~100
    note?: string,
  },

  structure: string,          // 2-3 sentences
  formation: string,          // 2-3 sentences

  highlights: string[],       // 3-5 notable features

  facts: Array<{
    text: string,
    source: string,           // id referencing a source in `sources`
  }>,

  missions: string[],         // mission ids (kebab-case); details in js/data/missions.js

  sources: Array<{
    id: string,
    label: string,
    url: string,
  }>,
}