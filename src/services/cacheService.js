const NodeCache = require('node-cache');

/**
 * CacheService - Data Structure: HashMap (Map)
 */
class CacheService {
  constructor() {
    this.cache = new NodeCache({ 
      stdTTL: process.env.CACHE_TTL || 300,
      checkperiod: 60,
      useClones: false
    });
    
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0
    };
  }

  get(key) {
    const value = this.cache.get(key);
    
    if (value !== undefined) {
      this.stats.hits++;
      console.log(`[CACHE HIT] Key: ${key}`);
      return { hit: true, data: value };
    }
    
    this.stats.misses++;
    console.log(`[CACHE MISS] Key: ${key}`);
    return { hit: false, data: null };
  }

  set(key, value, ttl) {
    const success = this.cache.set(key, value, ttl || process.env.CACHE_TTL || 300);
    
    if (success) {
      this.stats.sets++;
      console.log(`[CACHE SET] Key: ${key}, TTL: ${ttl || 300}s`);
    }
    
    return success;
  }

  delete(key) {
    return this.cache.del(key);
  }

  flush() {
    this.cache.flushAll();
    console.log('[CACHE] Flushed all entries');
  }

  getStats() {
    const keys = this.cache.keys();
    const hitRate = this.stats.hits / (this.stats.hits + this.stats.misses) || 0;
    
    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      sets: this.stats.sets,
      hitRate: Math.round(hitRate * 100) / 100,
      hitRatePercentage: `${Math.round(hitRate * 100)}%`,
      totalKeys: keys.length,
      keys: keys
    };
  }

  getDetailedInfo() {
    const stats = this.getStats();
    const keys = this.cache.keys();
    
    const keyDetails = keys.map(key => ({
      key,
      ttl: this.cache.getTtl(key),
      createdAt: new Date(this.cache.getTtl(key) - (process.env.CACHE_TTL * 1000))
    }));

    return {
      ...stats,
      keyDetails
    };
  }
}

module.exports = new CacheService();