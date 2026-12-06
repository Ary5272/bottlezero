import { load, save } from './storage'

const OVERPASS_URLS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
]

const REQUEST_TIMEOUT_MS = 12000
const RETRY_DELAY_MS = 2000
const CACHE_KEY = 'fountains_cache'
const CACHE_RADIUS_KM = 2

function distanceKm(aLat, aLng, bLat, bLng) {
  const toRad = d => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

async function askServer(url, query) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const res = await fetch(url, {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`Overpass API error ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data?.elements) || /error/i.test(data.remark || '')) {
      throw new Error('Overpass API returned no usable data')
    }
    return data
  } finally {
    clearTimeout(timer)
  }
}

async function queryOverpass(query) {
  let lastError = new Error('Overpass API error')
  for (let round = 0; round < 2; round++) {
    if (round > 0) await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS))
    for (const url of OVERPASS_URLS) {
      try {
        return await askServer(url, query)
      } catch (err) {
        lastError = err
      }
    }
  }
  throw lastError
}

export async function fetchNearbyFountains(lat, lng, radiusMeters = 3000) {
  const query = `
    [out:json][timeout:10];
    (
      node["amenity"="drinking_water"](around:${radiusMeters},${lat},${lng});
      node["man_made"="water_tap"]["drinking_water"="yes"](around:${radiusMeters},${lat},${lng});
    );
    out body;
  `

  try {
    const data = await queryOverpass(query)
    const fountains = data.elements.map(el => ({
      id: `osm_${el.id}`,
      name: el.tags?.name || el.tags?.description || 'Water Fountain',
      type: 'fountain',
      lat: el.lat,
      lng: el.lon,
      source: 'osm',
      verified: true,
    }))
    save(CACHE_KEY, { lat, lng, fountains })
    return fountains
  } catch (err) {
    const cached = load(CACHE_KEY, null)
    if (cached?.fountains?.length && distanceKm(lat, lng, cached.lat, cached.lng) <= CACHE_RADIUS_KM) {
      return cached.fountains
    }
    throw err
  }
}
