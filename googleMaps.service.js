const axios = require('axios');
require('dotenv').config();

const GOOGLE_KEY = process.env.GOOGLE_MAPS_SERVER_KEY;

/**
 * Authoritative distance/duration calculation — always computed server-side
 * so a client can never spoof a shorter route to underpay.
 */
async function getDistanceAndDuration(pickup, dropoff) {
  const url = 'https://maps.googleapis.com/maps/api/directions/json';
  const response = await axios.get(url, {
    params: {
      origin: `${pickup.lat},${pickup.lng}`,
      destination: `${dropoff.lat},${dropoff.lng}`,
      key: GOOGLE_KEY,
    },
  });

  const route = response.data.routes?.[0];
  if (!route) {
    throw new Error('No route found between pickup and dropoff');
  }

  const leg = route.legs[0];
  return {
    distanceKm: leg.distance.value / 1000,
    durationMin: Math.ceil(leg.duration.value / 60),
    polyline: route.overview_polyline.points,
  };
}

async function reverseGeocode(lat, lng) {
  const url = 'https://maps.googleapis.com/maps/api/geocode/json';
  const response = await axios.get(url, {
    params: { latlng: `${lat},${lng}`, key: GOOGLE_KEY },
  });
  return response.data.results?.[0]?.formatted_address || null;
}

module.exports = { getDistanceAndDuration, reverseGeocode };
