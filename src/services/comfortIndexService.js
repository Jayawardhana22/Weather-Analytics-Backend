const ComfortScore = require('../models/ComfortScore');

/**
 * ComfortIndexService - Business Logic Layer
 * Calculates comfort index using weighted factors
 */
class ComfortIndexService {
  constructor() {
    // Optimal ranges for maximum comfort
    this.OPTIMAL_TEMP_MIN = 18;
    this.OPTIMAL_TEMP_MAX = 24;
    this.OPTIMAL_HUMIDITY_MIN = 30;
    this.OPTIMAL_HUMIDITY_MAX = 60;
    this.OPTIMAL_WIND_MAX = 5;
    this.OPTIMAL_CLOUD_MIN = 10;
    this.OPTIMAL_CLOUD_MAX = 50;
    this.OPTIMAL_VISIBILITY_MIN = 8000;
  }

  /**
   * Calculate overall comfort score
   */
  calculate(weatherData) {
    const comfortData = weatherData.getComfortData();

    // Calculate individual component scores
    const tempScore = this.calculateTemperatureScore(comfortData.temperature);
    const humidityScore = this.calculateHumidityScore(comfortData.humidity);
    const windScore = this.calculateWindScore(comfortData.windSpeed);
    const cloudScore = this.calculateCloudScore(comfortData.cloudiness);
    const visibilityScore = this.calculateVisibilityScore(comfortData.visibility);

    // Weighted average
    const overallScore = 
      tempScore * 0.35 + 
      humidityScore * 0.30 + 
      windScore * 0.20 + 
      cloudScore * 0.10 + 
      visibilityScore * 0.05;

    const finalScore = Math.round(overallScore * 10) / 10;

    const breakdown = {
      temperature: { score: tempScore, weight: 0.35, value: comfortData.temperature },
      humidity: { score: humidityScore, weight: 0.30, value: comfortData.humidity },
      windSpeed: { score: windScore, weight: 0.20, value: comfortData.windSpeed },
      cloudiness: { score: cloudScore, weight: 0.10, value: comfortData.cloudiness },
      visibility: { score: visibilityScore, weight: 0.05, value: comfortData.visibility }
    };

    return new ComfortScore(weatherData, finalScore, breakdown);
  }

  calculateTemperatureScore(temp) {
    if (temp >= this.OPTIMAL_TEMP_MIN && temp <= this.OPTIMAL_TEMP_MAX) {
      return 100;
    }
    if (temp < this.OPTIMAL_TEMP_MIN) {
      return Math.max(0, 100 - (this.OPTIMAL_TEMP_MIN - temp) * 5);
    }
    return Math.max(0, 100 - (temp - this.OPTIMAL_TEMP_MAX) * 4);
  }

  calculateHumidityScore(humidity) {
    if (humidity >= this.OPTIMAL_HUMIDITY_MIN && humidity <= this.OPTIMAL_HUMIDITY_MAX) {
      return 100;
    }
    if (humidity < this.OPTIMAL_HUMIDITY_MIN) {
      return Math.max(0, 100 - (this.OPTIMAL_HUMIDITY_MIN - humidity) * 2);
    }
    return Math.max(0, 100 - (humidity - this.OPTIMAL_HUMIDITY_MAX) * 1.5);
  }

  calculateWindScore(windSpeed) {
    if (windSpeed <= this.OPTIMAL_WIND_MAX) {
      return 100;
    }
    return Math.max(0, 100 - (windSpeed - this.OPTIMAL_WIND_MAX) * 10);
  }

  calculateCloudScore(cloudiness) {
    if (cloudiness >= this.OPTIMAL_CLOUD_MIN && cloudiness <= this.OPTIMAL_CLOUD_MAX) {
      return 100;
    }
    if (cloudiness < this.OPTIMAL_CLOUD_MIN) {
      return 80 + cloudiness * 2;
    }
    return Math.max(0, 100 - (cloudiness - this.OPTIMAL_CLOUD_MAX) * 1.2);
  }

  calculateVisibilityScore(visibility) {
    if (visibility >= this.OPTIMAL_VISIBILITY_MIN) {
      return 100;
    }
    return Math.max(0, (visibility / this.OPTIMAL_VISIBILITY_MIN) * 100);
  }
}

module.exports = new ComfortIndexService();