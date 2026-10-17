import { WeatherData, WeatherLocation, CurrentWeather, DailyForecast } from '@/types';
import { findDistrictCoordinates } from '@/lib/constants/indian-states';
import { generateAgriculturalAdvisories } from './advisory';

export interface IWeatherProvider {
  getWeatherByCoordinates(lat: number, lon: number, locationName?: string, cropName?: string, cropStage?: string): Promise<WeatherData>;
  getWeatherByQuery(query: string, cropName?: string, cropStage?: string): Promise<WeatherData>;
}

function getWeatherConditionText(code: number): string {
  // WMO Weather interpretation codes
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
    case 80: return "Slight rain showers / हल्की बौछारें";
    case 81: return "Moderate showers / मध्यम बौछारें";
    case 82: return "Violent rain showers / तेज मूसलाधार बौछारें";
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
    url.searchParams.set("current", "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m");
    url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max");
    url.searchParams.set("timezone", "Asia/Kolkata");
    url.searchParams.set("forecast_days", "7");

    const response = await fetch(url.toString(), {
      next: { revalidate: 1800 }, // Cache 30 minutes
    });

    if (!response.ok) {
      throw new Error(`Weather service returned ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    const current: CurrentWeather = {
      temp_c: Math.round(data.current?.temperature_2m ?? 28),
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
    const matched = findDistrictCoordinates(query);
    if (matched) {
      return this.getWeatherByCoordinates(matched.lat, matched.lon, `${matched.name} (${matched.hindi_name})`, cropName, cropStage);
    }

    // Try geocoding through Open-Meteo Geocoding API (free, no key needed)
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json&country_code=IN`;
      const res = await fetch(geoUrl);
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

    // Default to Karnal, Haryana (Central Agricultural Research Zone) if not found
    return this.getWeatherByCoordinates(29.6857, 76.9905, `Karnal, Haryana (Default Agricultural Zone for "${query}")`, cropName, cropStage);
  }
}

export const weatherService = new OpenMeteoWeatherService();
