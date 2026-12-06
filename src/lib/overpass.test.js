import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchNearbyFountains } from './overpass'

const node = { type: 'node', id: 42, lat: 35.78, lon: -78.66, tags: { amenity: 'drinking_water' } }

function reply(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) })
}

function memoryStorage() {
  const items = new Map()
  return {
    getItem: key => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: key => items.delete(key),
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('localStorage', memoryStorage())
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function settle(promise) {
  const outcome = promise.then(value => ({ value }), error => ({ error }))
  await vi.runAllTimersAsync()
  return outcome
}

describe('fetchNearbyFountains', () => {
  it('turns OpenStreetMap nodes into fountains', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply(200, { elements: [node] })))
    const { value } = await settle(fetchNearbyFountains(35.78, -78.66))
    expect(value).toEqual([
      { id: 'osm_42', name: 'Water Fountain', type: 'fountain', lat: 35.78, lng: -78.66, source: 'osm', verified: true },
    ])
  })

  it('tries the backup server when the main one is busy', async () => {
    const fetchMock = vi.fn()
      .mockImplementationOnce(() => reply(429, null))
      .mockImplementationOnce(() => reply(200, { elements: [node] }))
    vi.stubGlobal('fetch', fetchMock)
    const { value } = await settle(fetchNearbyFountains(35.78, -78.66))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][0]).not.toBe(fetchMock.mock.calls[0][0])
    expect(value).toHaveLength(1)
  })

  it('treats an error page as a failure and tries again after a pause', async () => {
    const fetchMock = vi.fn()
      .mockImplementationOnce(() => reply(429, null))
      .mockImplementationOnce(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError('not JSON')) }))
      .mockImplementationOnce(() => reply(200, { elements: [node] }))
    vi.stubGlobal('fetch', fetchMock)
    const { value } = await settle(fetchNearbyFountains(35.78, -78.66))
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(value).toHaveLength(1)
  })

  it('uses the last fountains it loaded nearby when every server fails', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply(200, { elements: [node] })))
    await settle(fetchNearbyFountains(35.78, -78.66))
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    const { value } = await settle(fetchNearbyFountains(35.781, -78.661))
    expect(value).toHaveLength(1)
  })

  it('throws when every server fails and nothing nearby was saved', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply(200, { elements: [node] })))
    await settle(fetchNearbyFountains(35.78, -78.66))
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    const { error } = await settle(fetchNearbyFountains(36.1, -79.8))
    expect(error.message).toBe('offline')
  })
})
