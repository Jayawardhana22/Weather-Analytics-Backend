const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');
const { checkJwt } = require('../middleware/authMiddleware');

console.log('DEBUG CHECK:', {
    checkJwt: checkJwt, 
    getAllWeather: weatherController.getAllWeather,
    getWeatherByCity: weatherController.getWeatherByCity
});
// Protected routes (require authentication)
router.get('/weather', checkJwt, weatherController.getAllWeather.bind(weatherController));
router.get('/weather/:cityId', checkJwt, weatherController.getWeatherByCity.bind(weatherController));
router.get('/weather/cities/list', checkJwt, weatherController.getCitiesList.bind(weatherController));

// Cache management routes
router.get('/cache/stats', weatherController.getCacheStats.bind(weatherController));
router.post('/cache/clear', checkJwt, weatherController.clearCache.bind(weatherController));

module.exports = router;