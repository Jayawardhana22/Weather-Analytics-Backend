const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const WeatherData = require('../models/WeatherData');
const comfortIndexService = require('./comfortIndexService');
const cacheService = require('./cacheService');

/**
 * WeatherService - API Integration Layer
 */
class WeatherService {
  constructor() {
    this.apiKey = process.env.OPENWEATHER_API_KEY;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5/weather';
    this.citiesData = null;
  }

  async loadCities() {
    if (this.citiesData) {
      return this.citiesData;
    }

    try {
      const filePath = path.join(__dirname, '../data/cities.json');
      const data = await fs.readFile(filePath, 'utf8');
      const json = JSON.parse(data);
      this.citiesData = json.List;
      
      console.log(`[CITIES] Loaded ${this.citiesData.length} cities`);
      return this.citiesData;
    } catch (error) {
      console.error('[CITIES] Error loading cities.json:', error.message);
      throw new Error('Failed to load cities data');
    }
  }

  async getCityCodes() {
    const cities = await this.loadCities();
    return cities.map(city => city.CityCode);
  }

  async fetchWeatherForCity(cityId) {
    const cacheKey = `weather_${cityId}`;
    
    // Check cache first
    const cached = cacheService.get(cacheKey);
    if (cached.hit) {
      return cached.data;
    }

    try {
      const url = `${this.baseUrl}?id=${cityId}&appid=${this.apiKey}`;
      console.log(`[API] Fetching weather for city ID: ${cityId}`);
      
      const response = await axios.get(url, {
        timeout: 5000
      });

      // Process weather data using OOP model
      const weatherData = new WeatherData(response.data);
      
      // Calculate comfort score
      const comfortScore = comfortIndexService.calculate(weatherData);
      
      const result = comfortScore.toJSON();

      // Cache the result for 5 minutes
      cacheService.set(cacheKey, result, 300);
      
      return result;
    } catch (error) {
      console.error(`[API] Error fetching weather for city ${cityId}:`, error.message);
      
      if (error.response) {
        throw new Error(`OpenWeatherMap API error: ${error.response.status} - ${error.response.data.message}`);
      } else if (error.request) {
        throw new Error('No response from OpenWeatherMap API');
      } else {
        throw new Error(`Weather fetch error: ${error.message}`);
      }
    }
  }

  async fetchWeatherForMultipleCities(cityIds) {
    console.log(`[SERVICE] Fetching weather for ${cityIds.length} cities`);
    
    const promises = cityIds.map(id => this.fetchWeatherForCity(id));
    const results = await Promise.allSettled(promises);
    
    const successfulResults = results
      .filter(result => result.status === 'fulfilled')
      .map(result => result.value);
    
    const failures = results.filter(result => result.status === 'rejected');
    if (failures.length > 0) {
      console.warn(`[SERVICE] ${failures.length} cities failed to fetch`);
    }

    // Sort by comfort score (descending)
    const sorted = successfulResults.sort((a, b) => b.comfortScore - a.comfortScore);
    
    // Assign rankings
    sorted.forEach((city, index) => {
      city.rank = index + 1;
    });

    console.log(`[SERVICE] Successfully processed ${sorted.length} cities`);
    return sorted;
  }

  async fetchAllCitiesWeather() {
    const cityCodes = await this.getCityCodes();
    return this.fetchWeatherForMultipleCities(cityCodes);
  }

  getWeatherSummary(weatherData) {
    if (!weatherData || weatherData.length === 0) {
      return null;
    }

    const temps = weatherData.map(w => w.weather.temperature);
    const scores = weatherData.map(w => w.comfortScore);

    return {
      totalCities: weatherData.length,
      averageTemperature: Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10,
      averageComfortScore: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      mostComfortable: weatherData[0].cityName,
      leastComfortable: weatherData[weatherData.length - 1].cityName
    };
  }
}

module.exports = new WeatherService();