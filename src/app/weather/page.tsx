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
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2.5">
          <CloudSun className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692]" />
          <span>{t.weather.title}</span>
        </h1>
        <p className="mt-1 text-sm text-[#556358] dark:text-[#AFC0B0]">
          {t.weather.subtitle}
        </p>
      </div>

      {/* Location Search Bar & GPS Button */}
      <div className="space-y-2">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#556358] dark:text-[#AFC0B0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.weather.search_placeholder}
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 sm:flex-none min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163920] dark:hover:bg-[#2C7841] text-white font-medium text-sm transition-colors shadow-xs flex items-center justify-center"
            >
              {language === 'hi' ? 'मौसम खोजें' : 'Search Location'}
            </button>

            <button
              type="button"
              onClick={handleUseLocation}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#17201A] hover:bg-[#EDF4E9]/50 dark:hover:bg-[#1E3325] text-[#1C221D] dark:text-[#EFF5EE] border border-[#DCE4D8] dark:border-[#2C3D30] font-medium text-sm transition-colors shadow-xs"
            >
              <Navigation className="w-4 h-4 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span className="hidden xs:inline">{t.weather.use_gps}</span>
              <span className="xs:hidden">GPS</span>
            </button>
          </div>
        </form>

        {locPermissionError && (
          <p className="text-xs text-amber-900 dark:text-amber-100 bg-amber-50 dark:bg-amber-950/45 p-3 rounded-xl border border-amber-200 dark:border-amber-700/50">
            {locPermissionError}
          </p>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div role="alert" className="p-3.5 bg-red-50 dark:bg-red-950/45 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/50 rounded-xl text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchWeather()}
            className="px-3 py-1.5 min-h-[36px] bg-red-100 dark:bg-red-900/60 rounded-lg text-xs font-semibold text-red-900 dark:text-red-100 hover:bg-red-200 dark:hover:bg-red-900"
          >
            {t.common.retry}
          </button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-12 text-center space-y-3">
          <RefreshCw className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692] animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#556358] dark:text-[#AFC0B0]">
            {language === 'hi' ? 'वास्तविक उपग्रह व मौसम पूर्वानुमान प्राप्त किया जा रहा है...' : 'Fetching live Open-Meteo agricultural forecast...'}
          </p>
        </div>
      )}

      {/* Main Weather Data Display */}
      {!isLoading && weatherData && (
        <div className="space-y-6">
          
          {/* Current Conditions Card */}
          <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-[#1E4D2B] dark:text-[#7AD692] text-sm font-semibold">
                  <MapPin className="w-4 h-4" />
                  <span>{weatherData.location.name}</span>
                </div>
                <p className="text-2xl sm:text-3xl font-bold mt-1 text-[#1C221D] dark:text-[#EFF5EE]">
                  {weatherData.current.condition_text}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#556358] dark:text-[#AFC0B0] bg-[#F7F8F5] dark:bg-[#1E2A22] px-3 py-1.5 rounded-full border border-[#DCE4D8] dark:border-[#2C3D30]">
                <Clock className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
                <span>
                  {language === 'hi' ? 'अद्यतन: ' : 'Updated: '} 
                  {new Date(weatherData.fetched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-5">
              <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl p-3.5 sm:p-4">
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block font-medium">{t.weather.current_temp}</span>
                <span className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-1 block">
                  {weatherData.current.temp_c}°C
                </span>
                {weatherData.current.apparent_temp_c !== undefined && (
                  <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block mt-0.5">
                    {language === 'hi' ? 'महसूस:' : 'Feels like:'} {weatherData.current.apparent_temp_c}°C
                  </span>
                )}
              </div>

              <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl p-3.5 sm:p-4">
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block font-medium flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
                  <span>{language === 'hi' ? 'न्यूनतम / अधिकतम' : 'Min / Max'}</span>
                </span>
                <span className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-1 block">
                  {weatherData.current.temp_min_today}° - {weatherData.current.temp_max_today}°C
                </span>
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block mt-0.5">
                  {language === 'hi' ? 'आज का विस्तार' : 'Daily Range'}
                </span>
              </div>

              <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl p-3.5 sm:p-4">
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block font-medium flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
                  <span>{t.weather.humidity} & {t.weather.wind}</span>
                </span>
                <span className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-1 block">
                  {weatherData.current.humidity}%
                </span>
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] flex items-center gap-1 mt-0.5">
                  <Wind className="w-3 h-3 text-[#4A7C59] dark:text-[#66BA7E]" />
                  <span>{weatherData.current.wind_kph} km/h</span>
                </span>
              </div>

              <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl p-3.5 sm:p-4">
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block font-medium">{t.weather.rain_chance}</span>
                <span className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-1 block">
                  {weatherData.daily_forecast[0]?.rain_probability ?? 0}%
                </span>
                <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block mt-0.5">
                  {weatherData.current.rain_mm > 0 ? `${weatherData.current.rain_mm} mm expected` : (language === 'hi' ? 'कोई वर्षा नहीं' : 'No rain recorded')}
                </span>
              </div>
            </div>
          </div>

          {/* Agricultural Advisories Generated from Weather Data */}
          <div className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4A7C59] dark:text-[#66BA7E]" />
                <span>{t.weather.advisories_title}</span>
              </h2>
              <p className="text-xs text-[#556358] dark:text-[#AFC0B0] mt-0.5">
                {t.weather.advisory_notice}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {weatherData.advisories.map((adv) => {
                const isWarn = adv.urgency === 'warning';
                const isCaution = adv.urgency === 'caution';

                return (
                  <div
                    key={adv.id}
                    className={`rounded-xl p-4 sm:p-5 border shadow-2xs space-y-2.5 ${
                      isWarn
                        ? 'bg-rose-50/80 dark:bg-rose-950/45 border-rose-200 dark:border-rose-800/50 text-rose-950 dark:text-rose-100'
                        : isCaution
                        ? 'bg-amber-50/80 dark:bg-amber-950/45 border-amber-200 dark:border-amber-700/50 text-amber-950 dark:text-amber-100'
                        : 'bg-[#EDF4E9] dark:bg-[#1E3325] border-[#4A7C59]/30 dark:border-[#2C3D30] text-[#1C221D] dark:text-[#EFF5EE]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        isWarn 
                          ? 'bg-rose-200 dark:bg-rose-900/70 text-rose-900 dark:text-rose-100' 
                          : isCaution 
                          ? 'bg-amber-200 dark:bg-amber-900/70 text-amber-900 dark:text-amber-100' 
                          : 'bg-[#1E4D2B]/15 dark:bg-[#236335] text-[#1E4D2B] dark:text-[#EFF5EE]'
                      }`}>
                        {adv.type.toUpperCase()} • {adv.urgency.toUpperCase()}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold leading-snug">
                      {adv.title}
                    </h3>

                    <p className="text-xs sm:text-sm leading-relaxed text-[#1C221D] dark:text-[#EFF5EE]/90">
                      {adv.recommendation}
                    </p>

                    <div className="pt-2 border-t border-black/10 dark:border-white/10 text-xs text-[#556358] dark:text-[#AFC0B0]">
                      <span className="font-semibold text-[#1C221D] dark:text-[#EFF5EE]">Agronomic Rationale:</span> {adv.rationale}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7-Day Forecast */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span>{t.weather.forecast_7d}</span>
            </h2>

            <div className="grid grid-cols-2 min-[440px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {weatherData.daily_forecast.map((day, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl p-3 text-center shadow-2xs space-y-2"
                >
                  <span className="text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] block">
                    {new Date(day.date).toLocaleDateString([], { weekday: 'short', day: 'numeric' })}
                  </span>

                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#F7F8F5] dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] border border-[#DCE4D8] dark:border-[#2C3D30] block truncate">
                    {day.condition_text.split('/')[0]}
                  </span>

                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                    <span className="text-rose-700 dark:text-rose-400">{day.temp_max}°</span>
                    <span className="text-neutral-300 dark:text-neutral-600">/</span>
                    <span className="text-[#1E4D2B] dark:text-[#7AD692]">{day.temp_min}°</span>
                  </div>

                  <div className="text-[11px] text-[#556358] dark:text-[#AFC0B0] pt-1 border-t border-[#DCE4D8] dark:border-[#2C3D30]">
                    <span>🌧️ {day.rain_probability}%</span>
                    {day.precipitation_sum > 0 && (
                      <span className="block font-semibold text-[#1E4D2B] dark:text-[#7AD692]">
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
