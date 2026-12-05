// Read browser GPS coordinates with automatic fallback for Windows/laptop Wi-Fi positioning
export function getCurrentCoordinates() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (highAccError) => {
        // Only stop immediately if the user explicitly denied location permission (code === 1)
        if (highAccError.code === 1) {
          reject(highAccError);
          return;
        }

        // Fallback to standard accuracy so laptops without dedicated GPS hardware do not time out
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            });
          },
          (fallbackError) => reject(fallbackError),
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
    );
  });
}

