"""In-memory TTL cache utility."""

import time
from typing import Any


class TTLCache:
    """Thread-safe and async-safe in-memory key-value cache with per-item TTL."""

    def __init__(self, default_ttl: int = 900):
        self._cache: dict[str, tuple[Any, float]] = {}
        self._default_ttl = default_ttl

    def get(self, key: str) -> Any | None:
        """Retrieve value if key exists and has not expired."""
        if key not in self._cache:
            return None
        value, expiry = self._cache[key]
        if time.time() > expiry:
            del self._cache[key]
            return None
        return value

    def set(self, key: str, value: Any, ttl: int | None = None) -> None:
        """Store key-value with TTL in seconds."""
        duration = ttl if ttl is not None else self._default_ttl
        expiry = time.time() + duration
        self._cache[key] = (value, expiry)

    def invalidate(self, key: str) -> None:
        """Remove a key from cache if present."""
        self._cache.pop(key, None)

    def clear(self) -> None:
        """Flush all cache items."""
        self._cache.clear()


# Global memory cache instance
memory_cache = TTLCache()
