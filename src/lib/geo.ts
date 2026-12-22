import { geoCentroid, geoGraticule, geoOrthographic } from "d3-geo"

import { RENAMED } from "./updates"

import type { GeoPermissibleObjects, GeoProjection } from "d3-geo"

export type Area = {
  type: "Feature"
  properties: { area: string; continent: string; kind: string; resolved: boolean }
  geometry: GeoJSON.Geometry
}

export type Entry = {
  feature: Area
  number: number
  label: string
  centre: [number, number]
}

export type View = {
  name: string
  entries: Entry[]
  features: Area[]
}

export type Zone = {
  lon: [number, number]
  lat: [number, number]
  at: [number, number]
  span: number
}

const CONTINENTS: [string, string][] = [
  ["Asia", "Asia"],
  ["Africa", "Africa"],
  ["South America", "South America"],
  ["Europe", "Europe"],
  ["North America", "North America"],
  ["Seven seas (open ocean)", "Open ocean"],
  ["Oceania", "Oceania"],
]

// Crowded corners of the Asia globe get their own enlargement circle,
// placed as fractions of the globe's size.
export const ENLARGED: Zone[] = [
  { lon: [72, 82.5], lat: [28, 38], at: [0.855, 0.855], span: 0.145 },
  { lon: [33.8, 36.5], lat: [29, 34], at: [0.145, 0.855], span: 0.145 },
]

export const graticule = geoGraticule().step([10, 10])()

export const collection = (features: Area[]) =>
  ({ type: "FeatureCollection", features }) as GeoPermissibleObjects

// Disputes are numbered per continent in alphabetical order; the same
// number is on the pin and in the register.
export function buildViews(disputed: { features: Area[] }): View[] {
  return CONTINENTS.map(([key, name]) => {
    const label = (f: Area) => RENAMED[f.properties.area] ?? f.properties.area
    const features = disputed.features
      .filter((f) => f.properties.continent === key)
      .sort((a, b) => label(a).localeCompare(label(b), "en"))
    const entries = features.map((feature, i) => ({
      feature,
      number: i + 1,
      label: label(feature),
      centre: geoCentroid(feature as GeoPermissibleObjects),
    }))
    return { name, entries, features }
  })
}

// A whole globe filling a square frame edge to edge, turned to the middle
// of the areas' pins. Every area counts the same whatever its size, so one
// large area cannot push the small ones over the horizon.
export function fullGlobe(areas: Area[], size: number): GeoProjection {
  const coordinates = areas.map((area) => geoCentroid(area as GeoPermissibleObjects))
  const [lon, lat] = geoCentroid({ type: "MultiPoint", coordinates })
  return geoOrthographic()
    .rotate([-lon, -lat])
    .clipAngle(90)
    .scale(size / 2 - 0.6)
    .translate([size / 2, size / 2])
}

// A close-up: the globe turned to face a set of areas and enlarged until
// they fill a square frame, less an inset.
export function globeProjection(fit: Area[], size: number, inset: number): GeoProjection {
  const [lon, lat] = geoCentroid(collection(fit))
  return geoOrthographic()
    .rotate([-lon, -lat])
    .clipAngle(90)
    .fitExtent(
      [
        [inset, inset],
        [size - inset, size - inset],
      ],
      collection(fit),
    )
}

export const inZone = (zone: Zone) => (entry: Entry) =>
  entry.centre[0] >= zone.lon[0] &&
  entry.centre[0] <= zone.lon[1] &&
  entry.centre[1] >= zone.lat[0] &&
  entry.centre[1] <= zone.lat[1]

export const centreOf = (area: Area) => geoCentroid(area as GeoPermissibleObjects)
