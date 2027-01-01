/**
 * Veeky travel palette: sea, sunset, sun, sky, palm on a deep-night navy.
 * Simple and fun: one bright accent per element, navy instead of pure black.
 * Video stays full-screen; these colors are for bars, sheets, buttons and screens.
 */
export const colors = {
  // Backgrounds
  night: '#0E1C2B', // app background (deep navy, replaces pure black)
  card: '#17293D', // cards and rows on night
  cardLine: '#24384F', // dividers on cards

  // Accents
  sea: '#14C3C9', // primary: checkboxes, links, active states
  sunset: '#FF6B4A', // main call to action (book / reserve)
  sun: '#FFC53D', // highlights: active filter, saved, free day
  sky: '#4DA8FF', // secondary (messages)
  palm: '#2EC27E', // success / history

  // Text
  text: '#FFFFFF',
  textSoft: '#A9B8C9',
  textMuted: '#6F8196',
} as const;
