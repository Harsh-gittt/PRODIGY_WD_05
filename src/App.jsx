import React from 'react'
import Weather from './components/Weather'
import backgroundImage from './assets/background-image.jpg'

function App() {
  return (
    <div
      className="min-h-screen flex items-center justify-center text-white p-6 bg-cover bg-center"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <Weather />
    </div>
  )
}

export default App
