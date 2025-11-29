const comfortIndexService = require('../../src/services/comfortIndexService');
const WeatherData = require('../../src/models/WeatherData');

describe('Comfort Index Service', () => {
  describe('Temperature Score Calculation', () => {
    test('should return 100 for optimal temperature (20°C)', () => {
      const score = comfortIndexService.calculateTemperatureScore(20);
      expect(score).toBe(100);
    });

    test('should return 100 for optimal temperature (24°C)', () => {
      const score = comfortIndexService.calculateTemperatureScore(24);
      expect(score).toBe(100);
    });

    test('should penalize cold temperatures', () => {
      const score = comfortIndexService.calculateTemperatureScore(10);
      expect(score).toBe(50); // 10°C is 10 degrees below optimal, penalty: 10 * 5 = 50
    });

    test('should penalize hot temperatures', () => {
      const score = comfortIndexService.calculateTemperatureScore(32);
      expect(score).toBe(68); // 32°C is 8 degrees above optimal, penalty: 8 * 4 = 32
    });

    test('should not return negative scores', () => {
      const score = comfortIndexService.calculateTemperatureScore(-10);
      expect(score).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Humidity Score Calculation', () => {
    test('should return 100 for optimal humidity (45%)', () => {
      const score = comfortIndexService.calculateHumidityScore(45);
      expect(score).toBe(100);
    });

    test('should penalize low humidity', () => {
      const score = comfortIndexService.calculateHumidityScore(20);
      expect(score).toBe(80); // 20% is 10% below optimal, penalty: 10 * 2 = 20
    });

    test('should penalize high humidity', () => {
      const score = comfortIndexService.calculateHumidityScore(80);
      expect(score).toBe(70); // 80% is 20% above optimal, penalty: 20 * 1.5 = 30
    });
  });

  describe('Wind Score Calculation', () => {
    test('should return 100 for calm winds', () => {
      const score = comfortIndexService.calculateWindScore(3);
      expect(score).toBe(100);
    });

    test('should penalize strong winds', () => {
      const score = comfortIndexService.calculateWindScore(10);
      expect(score).toBe(50); // 10 m/s is 5 above optimal, penalty: 5 * 10 = 50
    });
  });

  describe('Overall Comfort Score', () => {
    test('should calculate overall score correctly', () => {
      // Mock weather data
      const mockApiResponse = {
        id: 1248991,
        name: 'Colombo',
        sys: { country: 'LK' },
        main: {
          temp: 295.15, // 22°C (optimal)
          feels_like: 295.15,
          temp_min: 294.15,
          temp_max: 296.15,
          humidity: 50, // optimal
          pressure: 1013
        },
        wind: { speed: 3, deg: 180 }, // optimal
        clouds: { all: 30 }, // optimal
        visibility: 10000, // optimal
        weather: [{ description: 'clear sky', main: 'Clear', icon: '01d' }],
        coord: { lon: 79.85, lat: 6.93 },
        dt: 1699999999
      };

      const weatherData = new WeatherData(mockApiResponse);
      const comfortScore = comfortIndexService.calculate(weatherData);

      // With all optimal values, score should be close to 100
      expect(comfortScore.score).toBeGreaterThan(95);
      expect(comfortScore.score).toBeLessThanOrEqual(100);
    });

    test('should return lower score for uncomfortable conditions', () => {
      const mockApiResponse = {
        id: 1248991,
        name: 'Test City',
        sys: { country: 'XX' },
        main: {
          temp: 308.15, // 35°C (very hot)
          feels_like: 310.15,
          temp_min: 307.15,
          temp_max: 309.15,
          humidity: 85, // very humid
          pressure: 1000
        },
        wind: { speed: 12, deg: 0 }, // very windy
        clouds: { all: 90 }, // very cloudy
        visibility: 5000, // poor visibility
        weather: [{ description: 'heavy rain', main: 'Rain', icon: '10d' }],
        coord: { lon: 0, lat: 0 },
        dt: 1699999999
      };

      const weatherData = new WeatherData(mockApiResponse);
      const comfortScore = comfortIndexService.calculate(weatherData);

      // Should be significantly lower than 100
      expect(comfortScore.score).toBeLessThan(60);
    });
  });

  describe('Comfort Level Description', () => {
    test('should return correct comfort level for score', () => {
      const mockWeatherData = {
        cityId: 1,
        cityName: 'Test',
        getComfortData: () => ({
          temperature: 22,
          humidity: 50,
          windSpeed: 3,
          cloudiness: 30,
          visibility: 10000
        }),
        toJSON: () => ({})
      };

      const comfortScore = comfortIndexService.calculate(mockWeatherData);
      const level = comfortScore.getComfortLevel();

      expect(['Excellent', 'Good', 'Moderate', 'Poor', 'Very Poor']).toContain(level);
    });
  });
});
