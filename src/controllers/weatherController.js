const weatherService = require('../services/weatherService');
const cacheService = require('../services/cacheService');

/**
 * Weather Controller
 */
class WeatherController {
  async getAllWeather(req, res, next) {
    try {
      const cacheKey = 'all_weather_data';
      
      const cached = cacheService.get(cacheKey);
      if (cached.hit) {
        return res.json({
          success: true,
          cached: true,
          data: cached.data.cities,
          summary: cached.data.summary,
          timestamp: new Date().toISOString()
        });
      }

      const cities = await weatherService.fetchAllCitiesWeather();
      const summary = weatherService.getWeatherSummary(cities);

      const responseData = { cities, summary };
      
      cacheService.set(cacheKey, responseData, 300);

      res.json({
        success: true,
        cached: false,
        data: cities,
        summary: summary,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  async getWeatherByCity(req, res, next) {
    try {
      const { cityId } = req.params;

      if (!cityId) {
        return res.status(400).json({
          success: false,
          error: 'City ID is required'
        });
      }

      const data = await weatherService.fetchWeatherForCity(cityId);

      res.json({
        success: true,
        data: data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  async getCitiesList(req, res, next) {
    try {
      const cities = await weatherService.loadCities();
      
      res.json({
        success: true,
        data: cities,
        count: cities.length
      });
    } catch (error) {
      next(error);
    }
  }

  getCacheStats(req, res) {
    const stats = cacheService.getDetailedInfo();
    
    res.json({
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    });
  }

  clearCache(req, res) {
    cacheService.flush();
    
    res.json({
      success: true,
      message: 'Cache cleared successfully',
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = new WeatherController();