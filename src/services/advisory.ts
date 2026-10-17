import { CurrentWeather, DailyForecast, AgriculturalAdvisory } from '@/types';

export function generateAgriculturalAdvisories(
  current: CurrentWeather,
  dailyForecast: DailyForecast[],
  cropName?: string,
  cropStage?: string
): AgriculturalAdvisory[] {
  const advisories: AgriculturalAdvisory[] = [];
  const cropText = cropName ? `for ${cropName}` : "for your crops";
  const stageText = cropStage ? ` (${cropStage} stage)` : "";

  // 1. Rainfall & Irrigation Decision
  const next3DaysRain = dailyForecast.slice(0, 3).reduce((sum, d) => sum + d.precipitation_sum, 0);
  const maxRainProbNext3Days = Math.max(...dailyForecast.slice(0, 3).map(d => d.rain_probability), 0);

  if (next3DaysRain >= 20 || maxRainProbNext3Days >= 60) {
    advisories.push({
      id: "adv-rain-halt-irrigation",
      type: "irrigation",
      urgency: "warning",
      title: "Halt Scheduled Irrigation / सिंचाई तुरंत रोकें",
      recommendation: `Heavy rainfall expected (${next3DaysRain.toFixed(1)} mm estimated over next 72h). Postpone tubewell pumping, clear field drainage channels to prevent waterlogging ${cropText}${stageText}.`,
      rationale: "Applying irrigation before imminent rainfall causes root aeration failure, nutrient leaching, and wastes diesel/electricity costs."
    });
  } else if (next3DaysRain < 3 && maxRainProbNext3Days < 25 && current.temp_c > 32) {
    advisories.push({
      id: "adv-irrigation-needed",
      type: "irrigation",
      urgency: "advisory",
      title: "Plan Morning Irrigation / सुबह की सिंचाई की योजना बनाएं",
      recommendation: `Dry weather with negligible rain probability forecasted. Irrigate ${cropText}${stageText} during early morning hours to maintain root moisture and prevent thermal shock.`,
      rationale: "Watering during midday high temperatures leads to rapid evaporation losses and soil crusting."
    });
  }

  // 2. Chemical / Organic Foliar Spraying Feasibility
  if (current.wind_kph > 18) {
    advisories.push({
      id: "adv-spray-high-wind",
      type: "spraying",
      urgency: "warning",
      title: "Avoid Foliar Spraying Due to High Wind / तेज हवा: छिड़काव न करें",
      recommendation: `Current wind velocity is ${current.wind_kph} km/h. Postpone all bio-pesticide, micronutrient, or foliar applications until wind drops below 12 km/h.`,
      rationale: "High winds cause severe droplet drift away from target leaves, contaminating nearby areas and wasting 40-60% of spray material."
    });
  } else if (maxRainProbNext3Days > 50) {
    advisories.push({
      id: "adv-spray-rain-risk",
      type: "spraying",
      urgency: "caution",
      title: "Postpone Foliar Sprays Before Rain / बारिश से पूर्व छिड़काव टालें",
      recommendation: `High chance of rain within 48 hours (${maxRainProbNext3Days}%). Avoid applying non-systemic chemicals or liquid fertilizers.`,
      rationale: "Rain washes away foliar deposits before absorption, leaving zero residual efficacy and polluting field runoff."
    });
  } else {
    advisories.push({
      id: "adv-spray-favorable",
      type: "spraying",
      urgency: "advisory",
      title: "Favorable Spray Window / छिड़काव के लिए अनुकूल मौसम",
      recommendation: `Calm wind (${current.wind_kph} km/h) and clear conditions. Ideal window for scheduled preventive sprays or organic neem formulations early in the morning.`,
      rationale: "Stable air allows even droplet coverage on both upper and lower leaf surfaces."
    });
  }

  // 3. Fungal Disease Risk (High Humidity + Warm Temps)
  if (current.humidity >= 75 && current.temp_c >= 22 && current.temp_c <= 32) {
    advisories.push({
      id: "adv-fungal-risk",
      type: "crop_protection",
      urgency: "caution",
      title: "Elevated Fungal Spore Risk / फंगल रोग का बढ़ता जोखिम",
      recommendation: `High humidity (${current.humidity}%) combined with warm ambient temperature (${current.temp_c}°C) creates favorable incubation for leaf blast, blight, and rust ${cropText}. Inspect dense lower canopies for early spot lesions.`,
      rationale: "Fungal spores require free leaf moisture for over 6-8 consecutive hours to germinate and penetrate plant epidermis."
    });
  }

  // 4. Extreme Heat or Cold Alerts
  const maxTempAhead = Math.max(...dailyForecast.map(d => d.temp_max), current.temp_c);
  const minTempAhead = Math.min(...dailyForecast.map(d => d.temp_min), current.temp_c);

  if (maxTempAhead >= 40) {
    advisories.push({
      id: "adv-heat-stress",
      type: "crop_protection",
      urgency: "warning",
      title: "Extreme Heat Wave Alert / भीषण गर्मी व लू चेतावनी",
      recommendation: `Forecast peaks at ${maxTempAhead}°C. Protect sensitive flowering stages with light micro-sprinkling or soil mulch. Avoid nitrogen top-dressing during extreme heat spikes.`,
      rationale: "Temperatures exceeding 40°C induce pollen sterility and accelerated moisture desiccation in vegetable and grain crops."
    });
  } else if (minTempAhead <= 5) {
    advisories.push({
      id: "adv-frost-warning",
      type: "crop_protection",
      urgency: "warning",
      title: "Ground Frost Risk Alert / पाला (पाला पड़ने का जोखिम)",
      recommendation: `Night minimum dropping to ${minTempAhead}°C. Run a light evening flood/drip irrigation in potato, mustard, or nursery fields to maintain soil heat retention.`,
      rationale: "Wet soil has higher specific heat capacity and conducts heat upwards during clear sub-zero radiative nights, preventing cellular freezing."
    });
  }

  // 5. Default general best practice if empty
  if (advisories.length === 0) {
    advisories.push({
      id: "adv-general-monitoring",
      type: "general",
      urgency: "advisory",
      title: "Normal Agricultural Conditions / सामान्य कृषि दशाएं",
      recommendation: `Weather conditions are moderate for ${cropText}${stageText}. Continue standard weeding, scouting for insect activity, and maintain uniform soil moisture.`,
      rationale: "Regular weekly field scouting helps catch initial pest clusters before economic threshold levels are crossed."
    });
  }

  return advisories;
}
