type CachedImage = {
  value: string;
  expiresAt?: number;
};

class ImageCache {
  private prefix = 'image-cache:';

  get(key: string): string | null {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      if (!raw) return null;

      const cached = JSON.parse(raw) as CachedImage;

      if (cached.expiresAt && cached.expiresAt < Date.now()) {
        localStorage.removeItem(this.prefix + key);
        return null;
      }

      return cached.value;
    } catch {
      return null;
    }
  }

  set(key: string, value: string, ttlMs?: number): void {
    try {
      const cached: CachedImage = {
        value,
        expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
      };

      localStorage.setItem(this.prefix + key, JSON.stringify(cached));
    } catch {
      // Ignore cache write failures. Image caching is non-critical.
    }
  }

  clearCache(): void {
    try {
      const keysToRemove: string[] = [];

      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);

        if (key?.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore cache clear failures.
    }
  }
}

export const imageCache = new ImageCache();
