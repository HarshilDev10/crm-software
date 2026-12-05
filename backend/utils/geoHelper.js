// Fallback office coordinates and allowed check-in radius (200 meters = 0.2 km)
const DEFAULT_OFFICE_LAT = 20.396339958822548;
const DEFAULT_OFFICE_LONG = 72.91285310065366;
const DEFAULT_RADIUS_KM = 0.2;

function parseEnvNumber(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

const OFFICE_LAT = parseEnvNumber(process.env.OFFICE_LAT, DEFAULT_OFFICE_LAT);
const OFFICE_LONG = parseEnvNumber(process.env.OFFICE_LONG, DEFAULT_OFFICE_LONG);
const ALLOWED_RADIUS_KM = parseEnvNumber(process.env.ALLOWED_RADIUS_KM, DEFAULT_RADIUS_KM);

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
