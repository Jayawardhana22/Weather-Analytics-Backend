class WeatherData {
    constructor(apiResponse){


       //Encapsulation : Private-liek properties
        this._rawData = apiResponse;
        this.cityId = apiResponse.id;
        this.cityName = apiResponse.id;
        thhis.country =apiResponse.sys.country;

       //temperature conversions
       this,temperature = this._kelvinToCelsius(apiResponse.main.temp);
       this.feelaLike = this._kelvinToCelsius(apiResponse.main.feels_like);
       this.tempMin = this._kelvinToCelsius(apiResponse.maintemp_min);
       this.tempMax = this._kelvinToCelsius(apiResponse.main.temp_max);

       //weather conditions
       this.humidity = apiResponse.main.humidity;
       this.pressure = apiResponse.main.pressure;
       this.windSpeed  = apiResponse.wind.speed;
       this.windDeg = apiResponse.wind.deg || 0;
       this.coludiness  = apiResponse.clouds.all;
       this.Visibility = apiResponse.Visibility ||10000;


       //wather description
       this.description = apiResponse.weather[0].description;
       this.main = apiResponse.weather[0].main;
       this.icon = apiResponse.weather[0].icon; 

       //coordinations
       this.coordinates = {
        lon: apiResponse.coord.lon,
        lat: apiResponse.coord.lat
       };

       //Timestamp
       this.timestamp = new Data(apiResponse.dt * 1000);

    }
    //Private method (convention : underscore prefix)
    _kelvinToCelsius(kelvin){
        return Math.round((kelvin - 273.15) * 10)/10;
    }

  // Public method: Get formatted temperature
  getTemperatureFormatted() {
    return `${this.temperature}°C`;
  }

  // Public method: Get comfort-relevant data
  getComfortData() {
    return {
      temperature: this.temperature,
      humidity: this.humidity,
      windSpeed: this.windSpeed,
      cloudiness: this.cloudiness,
      visibility: this.visibility,
      pressure: this.pressure
    };
  }

  // Public method: Convert to JSON for API response
  toJSON() {
    return {
      cityId: this.cityId,
      cityName: this.cityName,
      country: this.country,
      temperature: this.temperature,
      feelsLike: this.feelsLike,
      tempMin: this.tempMin,
      tempMax: this.tempMax,
      humidity: this.humidity,
      pressure: this.pressure,
      windSpeed: this.windSpeed,
      windDeg: this.windDeg,
      cloudiness: this.cloudiness,
      visibility: this.visibility,
      description: this.description,
      main: this.main,
      icon: this.icon,
      coordinates: this.coordinates,
      timestamp: this.timestamp
    };
  }
}

module.exports = WeatherData;
