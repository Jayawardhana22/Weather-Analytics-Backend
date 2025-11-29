class ComfortScore{
    constructor(weatherData, finalScore, breakdown){
        this.cityId = weatherData.cityId;
        thiscityName = weatherData.cityName;
        this.score = score;
        this.breakdown = breakdown;
        this.wather = weatherData;
        this.rank = null ;
        
    }

    setRank(rank){
        this.rank = rank; 

    }

    // Get comfort level description 
    getComfortLevel(){

        if (this.score >= 80 ) return 'Excellent';
        if (this.score >= 60 ) return 'Good';
        if (this.score >= 40 ) return 'Moderate';
        if (this.score >= 20 ) return 'Poor';
        return 'Very Poor';
    }

    toJSON(){
    return {
      cityId: this.cityId,
      cityName: this.cityName,
      country: this.weather.country,
      rank: this.rank,
      comfortScore: this.score,
      comfortLevel: this.getComfortLevel(),
      breakdown: this.breakdown,
      weather: this.weather.toJSON()
    };
  }
}
module.exports = ComfortScore;
