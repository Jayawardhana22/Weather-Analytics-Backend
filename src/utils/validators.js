class Validators {
  isValidCityId(cityId) {
    return cityId && typeof cityId === 'string' && /^\d+$/.test(cityId);
  }

  isValidScore(score) {
    return typeof score === 'number' && score >= 0 && score <= 100;
  }

  sanitizeString(str) {
    return str ? String(str).trim() : '';
  }
}

module.exports = new Validators();