import { ChannelPicker } from './components/ChannelPicker'
import { OpenWindows } from './components/OpenWindows'
import logo from './assets/bermuda.svg'
import { IncidentsView } from './components/IncidentsView'
import { UpdateBanner } from './components/UpdateBanner'
import './App.css'

function App() {
  return (
    <main className="content">
      <header className="app-header">
        <h1>
          <img className="heading-logo" src={logo} alt="" />
          Bermuda
        </h1>
        <ChannelPicker />
        <OpenWindows />
      </header>
      <UpdateBanner />
      <IncidentsView />
    </main>
  )
}

export default App
