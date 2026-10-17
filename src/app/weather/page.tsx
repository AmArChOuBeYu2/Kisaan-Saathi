'use client';

import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  MapPin, 
  Navigation, 
  Search, 
  Droplets, 
  Wind, 
  Calendar, 
  RefreshCw, 
  AlertCircle, 
  Clock, 
  Sparkles,
  Thermometer
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { WeatherData } from '@/types';
import { saveUserHistoryItem } from '@/lib/history';

export default function WeatherPage() {
  const { t, language } = useLanguage();
  const { profile } = useAuth();

  const [searchQuery, setSearchQuery] = useState(profile?.district || 'Karnal');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locPermissionError, setLocPermissionError] = useState<string | null>(null);

  const fetchWeather = async (query?: string, lat?: number, lon?: number) => {
    setIsLoading(true);
    setError(null);
    setLocPermissionError(null);

    try {
      const url = new URL('/api/weather', window.location.origin);
      if (lat !== undefined && lon !== undefined) {
        url.searchParams.set('lat', lat.toString());
        url.searchParams.set('lon', lon.toString());
      } else {
        url.searchParams.set('query', query || searchQuery || 'Karnal');
      }

      if (profile?.crops?.[0]?.name) {
        url.searchParams.set('crop', profile.crops[0].name);
        url.searchParams.set('stage', profile.crops[0].stage);
      }

      const res = await fetch(url.toString());
      if (!res.ok) {
        throw new Error(`Weather service returned ${res.status}`);
      }

      const data: WeatherData = await res.json();
      setWeatherData(data);

      // Save to user history
      try {
        const historyItem = {
          id: `weather-${Date.now()}`,
          type: 'weather_advisory' as const,
          title: `Weather Advisory - ${data.location.name}`,
          summary: data.advisories[0]?.title || 'Weather snapshot',
          data: data,
          created_at: new Date().toISOString()
        };
        await saveUserHistoryItem(historyItem);
      } catch {}
    } catch (err: any) {
      console.error("Failed to load weather:", err);
      setError(language === 'hi' ? 'मौसम की जानकारी प्राप्त करने में विफल। कृपया जिला पुनः जांचें।' : 'Failed to retrieve weather forecast. Please verify the location.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(profile?.district || 'Karnal');
  }, [profile?.district]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchWeather(searchQuery.trim());
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setLocPermissionError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather(undefined, pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.warn("Geolocation error:", err);
        setLocPermissionError("Location access was denied or unavailable. Please type your district name manually.");
      },
      { timeout: 8000 }
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
          <CloudSun className="w-8 h-8 text-emerald-800" />
          <span>{t.weather.title}</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {t.weather.subtitle}
        </p>
      </div>

      {/* Location Search Bar & GPS Button */}
      <div className="space-y-2">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.weather.search_placeholder}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition-colors shadow-xs"
          >
            {language === 'hi' ? 'मौसम खोजें' : 'Search Location'}
          </button>

          <button
            type="button"
            onClick={handleUseLocation}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border border-neutral-300 font-semibold text-sm transition-colors"
          >
            <Navigation className="w-4 h-4 text-emerald-800" />
            <span>{t.weather.use_gps}</span>
          </button>
        </form>

        {locPermissionError && (
          <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">
            {locPermissionError}
          </p>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div role="alert" className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-xl text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchWeather()}
            className="px-3 py-1 bg-red-100 rounded-lg text-xs font-bold text-red-900 hover:bg-red-200"
          >
            {t.common.retry}
          </button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-12 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-800 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-neutral-700">
            {language === 'hi' ? 'वास्तविक उपग्रह व मौसम पूर्वानुमान प्राप्त किया जा रहा है...' : 'Fetching live Open-Meteo agricultural forecast...'}
          </p>
        </div>
      )}

      {/* Main Weather Data Display */}
      {!isLoading && weatherData && (
        <div className="space-y-8">
          
          {/* Current Conditions Card */}
          <div className="bg-gradient-to-br from-emerald-900 to-[#123116] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-800/80 pb-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
                  <MapPin className="w-4 h-4" />
                  <span>{weatherData.location.name}</span>
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold mt-1 text-white">
                  {weatherData.current.condition_text}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-emerald-200/80 bg-emerald-800/50 px-3 py-1.5 rounded-full border border-emerald-700">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {language === 'hi' ? 'अद्यतन: ' : 'Updated: '} 
                  {new Date(weatherData.fetched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
              <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-2xl p-4">
                <span className="text-xs text-emerald-200 block">{t.weather.current_temp}</span>
                <span className="text-3xl font-black text-white mt-1 block">
                  {weatherData.current.temp_c}°C
                </span>
                {weatherData.current.apparent_temp_c !== undefined && (
                  <span className="text-[11px] text-emerald-300 block mt-0.5">
                    {language === 'hi' ? 'महसूस:' : 'Feels like:'} {weatherData.current.apparent_temp_c}°C
                  </span>
                )}
              </div>

              <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-2xl p-4">
                <span className="text-xs text-emerald-200 block flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'आज का न्यूनतम / अधिकतम' : 'Today Min / Max'}</span>
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                  {weatherData.current.temp_min_today}° - {weatherData.current.temp_max_today}°C
                </span>
                <span className="text-[11px] text-emerald-300 block mt-0.5">
                  {language === 'hi' ? 'तापमान विस्तार' : 'Daily Range'}
                </span>
              </div>

              <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-2xl p-4">
                <span className="text-xs text-emerald-200 block flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" />
                  <span>{t.weather.humidity} & {t.weather.wind}</span>
                </span>
                <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                  {weatherData.current.humidity}%
                </span>
                <span className="text-[11px] text-emerald-300 flex items-center gap-1 mt-0.5">
                  <Wind className="w-3 h-3" />
                  <span>{weatherData.current.wind_kph} km/h wind</span>
                </span>
              </div>

              <div className="bg-emerald-800/40 border border-emerald-700/60 rounded-2xl p-4">
                <span className="text-xs text-emerald-200 block">{t.weather.rain_chance}</span>
                <span className="text-3xl font-black text-white mt-1 block">
                  {weatherData.daily_forecast[0]?.rain_probability ?? 0}%
                </span>
                <span className="text-[11px] text-emerald-300 block mt-0.5">
                  {weatherData.current.rain_mm > 0 ? `${weatherData.current.rain_mm} mm expected` : (language === 'hi' ? 'कोई वर्षा नहीं' : 'No rain recorded')}
                </span>
              </div>
            </div>
          </div>

          {/* Agricultural Advisories Generated from Weather Data */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-800" />
                <span>{t.weather.advisories_title}</span>
              </h2>
              <p className="text-xs text-neutral-600 mt-0.5">
                {t.weather.advisory_notice}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weatherData.advisories.map((adv) => {
                const isWarn = adv.urgency === 'warning';
                const isCaution = adv.urgency === 'caution';

                return (
                  <div
                    key={adv.id}
                    className={`rounded-2xl p-5 border shadow-2xs space-y-3 ${
                      isWarn
                        ? 'bg-red-50/70 border-red-200 text-red-950'
                        : isCaution
                        ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                        : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        isWarn 
                          ? 'bg-red-200 text-red-900' 
                          : isCaution 
                          ? 'bg-amber-200 text-amber-900' 
                          : 'bg-emerald-200 text-emerald-900'
                      }`}>
                        {adv.type.toUpperCase()} • {adv.urgency.toUpperCase()}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-tight">
                      {adv.title}
                    </h3>

                    <p className="text-sm leading-relaxed">
                      {adv.recommendation}
                    </p>

                    <div className="pt-2 border-t border-black/10 text-xs opacity-80 italic">
                      <span className="font-semibold">Agronomic Rationale:</span> {adv.rationale}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7-Day Forecast Row */}
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-800" />
              <span>{t.weather.forecast_7d}</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weatherData.daily_forecast.map((day, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-neutral-200 rounded-2xl p-3.5 text-center shadow-2xs space-y-2"
                >
                  <span className="text-xs font-bold text-neutral-600 block">
                    {new Date(day.date).toLocaleDateString([], { weekday: 'short', day: 'numeric' })}
                  </span>

                  <span className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-800 block truncate">
                    {day.condition_text.split('/')[0]}
                  </span>

                  <div className="flex items-center justify-center gap-2 text-sm font-bold">
                    <span className="text-red-700">{day.temp_max}°</span>
                    <span className="text-neutral-400">/</span>
                    <span className="text-blue-700">{day.temp_min}°</span>
                  </div>

                  <div className="text-[11px] text-neutral-500 pt-1 border-t border-neutral-100">
                    <span>🌧️ {day.rain_probability}%</span>
                    {day.precipitation_sum > 0 && (
                      <span className="block font-semibold text-blue-800">
                        {day.precipitation_sum} mm
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
