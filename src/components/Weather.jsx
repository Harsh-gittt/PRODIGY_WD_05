import { useEffect, useState } from "react";

export default function Weather() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch weather using coordinates
  const fetchWeatherByCoords = async (lat, lon) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
      );
      const data = await res.json();
      setWeather({
        city: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
        temp: data.current_weather.temperature,
        wind: data.current_weather.windspeed,
        code: data.current_weather.weathercode,
        time: data.current_weather.time,
      });
    } catch (err) {
      setError("Failed to fetch weather");
      setWeather(null);
    }
    setLoading(false);
  };

  // Fetch weather using city name
  const fetchWeatherByCity = async (cityName) => {
    setLoading(true);
    setError("");
    try {
      // Step 1: Get coordinates from Open-Meteo Geocoding API
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`
      );
      const geoData = await geoRes.json();
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found");
      }
      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Fetch weather using coords
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: `${name}, ${country}`,
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
        code: weatherData.current_weather.weathercode,
        time: weatherData.current_weather.time,
      });
    } catch (err) {
      setError(err.message);
      setWeather(null);
    }
    setLoading(false);
  };

  // Fetch weather by geolocation
  const fetchByLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          setError("Geolocation permission denied");
        }
      );
    } else {
      setError("Geolocation not supported");
    }
  };

  // Load weather on first render
  useEffect(() => {
    fetchByLocation();
  }, []);

  return (
    <div className="w-full max-w-md bg-white/10 backdrop-blur-md p-6 rounded-2xl shadow-xl">
      <h1 className="text-3xl font-bold text-center mb-4">🌤 Weather App</h1>

      {/* Search Box */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full px-3 py-2 rounded-lg text-white outline-none"
        />
        <button
          onClick={() => fetchWeatherByCity(city)}
          className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 rounded-lg font-semibold text-black"
        >
          Search
        </button>
      </div>

      {/* Use My Location */}
      <button
        onClick={fetchByLocation}
        className="w-full py-2 mb-4 bg-green-400 hover:bg-green-500 rounded-lg font-semibold text-black"
      >
        📍 Use My Location
      </button>

      {/* Loading / Error */}
      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-center text-red-300">{error}</p>}

      {/* Weather Info */}
      {weather && !loading && (
        <div className="text-center">
          <h2 className="text-2xl font-semibold">{weather.city}</h2>
          <p className="text-lg mt-2">Updated: {new Date(weather.time).toLocaleString()}</p>
          <p className="text-5xl font-bold my-4">{Math.round(weather.temp)}°C</p>

          <div className="grid grid-cols-2 gap-4 text-sm mt-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <p>🌬 Wind Speed</p>
              <p className="font-semibold">{weather.wind} km/h</p>
            </div>
            <div className="bg-white/20 p-3 rounded-lg">
              <p>🌦 Condition Code</p>
              <p className="font-semibold">{weather.code}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
