// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { RelayEnvironmentProvider } from 'react-relay'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { relayEnvironment } from '../graphql/client'
import { IncidentsView } from './IncidentsView'

vi.mock('./IncidentMap', () => ({ IncidentMap: () => null }))

const setProgressState = vi.fn()
vi.mock('../bridge', () => ({
  bermudaHost: { window: { setProgressState: (state: string) => setProgressState(state) } },
}))

const incident = {
  id: '1',
  date: '2024-03-12',
  location: '25.0°N 71.0°W',
  description: 'Vessel disappeared',
  status: 'OPEN',
  priority: 'LOW',
  witnesses: 2,
}

beforeEach(() => {
  setProgressState.mockClear()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('chrome', {
    webview: { hostObjects: { windowController: { ClearOverlayIcon: vi.fn() } } },
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('a failed load shows an error, and Retry loads the incidents', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(new Response('Bermuda API unreachable', { status: 502 }))
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValueOnce(Response.json({ data: { incidents: [incident] } }))
  vi.stubGlobal('fetch', fetchMock)

  render(
    <RelayEnvironmentProvider environment={relayEnvironment}>
      <IncidentsView />
    </RelayEnvironmentProvider>,
  )

  // The host's proxy answers 502 when the API is down...
  await screen.findByText(/HTTP 502/)
  expect(setProgressState.mock.lastCall).toEqual(['none'])

  // ...and in a plain browser fetch itself rejects.
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await screen.findByText('Failed to fetch')

  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await screen.findByText('Vessel disappeared')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(setProgressState.mock.lastCall).toEqual(['none'])
  expect(fetchMock).toHaveBeenCalledTimes(3)
})
