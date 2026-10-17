import { WeatherData, WeatherLocation, CurrentWeather, DailyForecast } from '@/types';
import { findDistrictCoordinates } from '@/lib/constants/indian-states';
import { generateAgriculturalAdvisories } from './advisory';

export interface IWeatherProvider {
  getWeatherByCoordinates(lat: number, lon: number, locationName?: string, cropName?: string, cropStage?: string): Promise<WeatherData>;
  getWeatherByQuery(query: string, cropName?: string, cropStage?: string): Promise<WeatherData>;
}

export function getWeatherConditionText(code: number): string {
  // WMO Weather interpretation codes (WW)
  switch (code) {
    case 0: return "Clear sky / साफ आसमान";
    case 1: return "Mainly clear / मुख्य रूप से साफ";
    case 2: return "Partly cloudy / आंशिक रूप से बादल";
    case 3: return "Overcast / बादल छाए रहेंगे";
    case 45: return "Fog / कोहरा";
    case 48: return "Depositing rime fog / घना कोहरा";
    case 51: return "Light drizzle / हल्की बूंदाबांदी";
    case 53: return "Moderate drizzle / मध्यम बूंदाबांदी";
    case 55: return "Dense drizzle / तेज बूंदाबांदी";
    case 61: return "Slight rain / हल्की बारिश";
    case 63: return "Moderate rain / मध्यम बारिश";
    case 65: return "Heavy rain / भारी बारिश";
    case 71: return "Slight snow fall / हल्की बर्फबारी";
    case 73: return "Moderate snow fall / मध्यम बर्फबारी";
    case 75: return "Heavy snow fall / भारी बर्फबारी";
    case 77: return "Snow grains / बर्फ के दाने";
    case 80: return "Slight rain showers / हल्की बौछारें";
    case 81: return "Moderate showers / मध्यम बौछारें";
    case 82: return "Violent rain showers / तेज मूसलाधार बौछारें";
    case 85: return "Slight snow showers / हल्की बर्फबारी की बौछारें";
    case 86: return "Heavy snow showers / तेज बर्फबारी की बौछारें";
    case 95: return "Thunderstorm / आंधी-तूफान";
    case 96: return "Thunderstorm with slight hail / ओलावृष्टि के साथ तूफान";
    case 99: return "Thunderstorm with heavy hail / भारी ओलावृष्टि";
    default: return "Normal conditions / सामान्य मौसम";
  }
}

export class OpenMeteoWeatherService implements IWeatherProvider {
  private baseUrl = "https://api.open-meteo.com/v1/forecast";

  async getWeatherByCoordinates(
    lat: number, 
    lon: number, 
    locationName: string = "Farm Location", 
    cropName?: string, 
    cropStage?: string
  ): Promise<WeatherData> {
    const url = new URL(this.baseUrl);
    url.searchParams.set("latitude", lat.toString());
    url.searchParams.set("longitude", lon.toString());
    url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m");
    url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max");
    url.searchParams.set("timezone", "Asia/Kolkata");
    url.searchParams.set("forecast_days", "7");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let response: Response;
    try {
      response = await fetch(url.toString(), {
        next: { revalidate: 1800 }, // Cache 30 minutes in Next.js
        signal: controller.signal,
      });
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error("Weather service timed out after 8 seconds. Please check your connection.");
      }
      throw new Error(`Failed to contact weather provider: ${err.message}`);
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      throw new Error(`Weather service returned HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    const todayMin = Math.round(data.daily?.temperature_2m_min?.[0] ?? (data.current?.temperature_2m - 5));
    const todayMax = Math.round(data.daily?.temperature_2m_max?.[0] ?? (data.current?.temperature_2m + 5));

    const current: CurrentWeather = {
      temp_c: Math.round(data.current?.temperature_2m ?? 28),
      apparent_temp_c: Math.round(data.current?.apparent_temperature ?? data.current?.temperature_2m ?? 28),
      temp_min_today: todayMin,
      temp_max_today: todayMax,
      humidity: Math.round(data.current?.relative_humidity_2m ?? 55),
      wind_kph: Math.round(data.current?.wind_speed_10m ?? 8),
      weather_code: data.current?.weather_code ?? 0,
      condition_text: getWeatherConditionText(data.current?.weather_code ?? 0),
      rain_mm: data.current?.precipitation ?? 0,
    };

    const daily_forecast: DailyForecast[] = (data.daily?.time || []).map((dateStr: string, idx: number) => {
      const code = data.daily?.weather_code?.[idx] ?? 0;
      return {
        date: dateStr,
        temp_max: Math.round(data.daily?.temperature_2m_max?.[idx] ?? 32),
        temp_min: Math.round(data.daily?.temperature_2m_min?.[idx] ?? 20),
        rain_probability: Math.round(data.daily?.precipitation_probability_max?.[idx] ?? 10),
        precipitation_sum: Number((data.daily?.precipitation_sum?.[idx] ?? 0).toFixed(1)),
        weather_code: code,
        condition_text: getWeatherConditionText(code),
      };
    });

    const location: WeatherLocation = {
      name: locationName,
      latitude: lat,
      longitude: lon,
    };

    const advisories = generateAgriculturalAdvisories(current, daily_forecast, cropName, cropStage);

    return {
      location,
      current,
      daily_forecast,
      advisories,
      fetched_at: new Date().toISOString(),
      is_cached: false,
    };
  }

  async getWeatherByQuery(query: string, cropName?: string, cropStage?: string): Promise<WeatherData> {
    const trimmed = query.trim();
    if (!trimmed) {
      return this.getWeatherByCoordinates(29.6857, 76.9905, "Karnal, Haryana", cropName, cropStage);
    }

    // 1. Direct match with verified Indian agricultural dataset
    const matched = findDistrictCoordinates(trimmed);
    if (matched) {
      return this.getWeatherByCoordinates(matched.lat, matched.lon, `${matched.name} (${matched.hindi_name})`, cropName, cropStage);
    }

    // 2. Open-Meteo Geocoding API for any city/town in India
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=en&format=json&country_code=IN`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(geoUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const geoData = await res.json();
        if (geoData.results && geoData.results.length > 0) {
          const item = geoData.results[0];
          return this.getWeatherByCoordinates(
            item.latitude,
            item.longitude,
            `${item.name}, ${item.admin1 || 'India'}`,
            cropName,
            cropStage
          );
        }
      }
    } catch {
      // Fallback below
    }

    // 3. Fallback to default agricultural zone with explicit notice
    return this.getWeatherByCoordinates(29.6857, 76.9905, `Karnal, Haryana (Nearest Reference for "${trimmed}")`, cropName, cropStage);
  }
}

export const weatherService = new OpenMeteoWeatherService();
