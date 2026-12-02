package com.dhun.config;

import com.dhun.service.SongService;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Clears the trending cache on a timer, so new play counts show up within a few minutes. */
@Component
public class TrendingCacheRefresher {

    private final CacheManager cacheManager;

    public TrendingCacheRefresher(CacheManager cacheManager) {
        this.cacheManager = cacheManager;
    }

    @Scheduled(fixedRateString = "${dhun.trending.refresh-ms}", initialDelayString = "${dhun.trending.refresh-ms}")
    public void refresh() {
        Cache cache = cacheManager.getCache(SongService.TRENDING_CACHE);
        if (cache != null) {
            cache.clear();
        }
    }
}
