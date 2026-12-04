// Office coordinates and allowed check-in radius (in kilometers)
const OFFICE_LAT = 20.396339958822548;
const OFFICE_LONG = 72.91285310065366;
const ALLOWED_RADIUS_KM = 0.1; // 100 meters

// Calculate straight-line distance between two GPS points using the Haversine formula
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

module.exports = {
  OFFICE_LAT,
  OFFICE_LONG,
  ALLOWED_RADIUS_KM,
  calculateDistanceKm,
};

