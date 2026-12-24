// Sunnah With Zaibi — offline prayer times (PrayTimes algorithm) + Qibla.
// Pure local astronomical calculation: no internet needed after install.
// Works in browser (window.SWZ) and Node (module.exports) for testing.
(function (root) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }
  function tan(d) { return Math.tan(d * D2R); }
  function asin(x) { return Math.asin(x) * R2D; }
  function acos(x) { return Math.acos(x) * R2D; }
  function atan2(y, x) { return Math.atan2(y, x) * R2D; }
  function acot(x) { return Math.atan(1 / x) * R2D; }
  function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  // Calculation methods: fajr angle, isha angle (or minutes after maghrib)
  var METHODS = {
    MWL:     { fajr: 18,   isha: 17 },
    Karachi: { fajr: 18,   isha: 18 },
    ISNA:    { fajr: 15,   isha: 15 },
    Makkah:  { fajr: 18.5, isha: '90min' },
    Egypt:   { fajr: 19.5, isha: 17.5 },
    Tehran:  { fajr: 17.7, isha: 14 },
    Jafari:  { fajr: 16,   isha: 14 }
  };

  function julian(year, month, day) {
    if (month <= 2) { year -= 1; month += 12; }
    var A = Math.floor(year / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
  }
  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(atan2(cos(e) * sin(L), cos(L)) / 15);
    var decl = asin(sin(e) * sin(L));
    var EqT = q / 15 - RA;
    return { declination: decl, equation: EqT };
  }
  function midDay(jDate, t) {
    var eqt = sunPosition(jDate + t).equation;
    return fixHour(12 - eqt);
  }
  function sunAngleTime(jDate, angle, t, lat, direction) {
    var decl = sunPosition(jDate + t).declination;
    var noon = midDay(jDate, t);
    var arg = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
    if (arg < -1 || arg > 1) return NaN;
    var diff = acos(arg) / 15;
    return noon + (direction === 'ccw' ? -diff : diff);
  }
  function asrTime(jDate, factor, t, lat) {
    var decl = sunPosition(jDate + t).declination;
    var angle = -acot(factor + tan(Math.abs(lat - decl)));
    return sunAngleTime(jDate, angle, t, lat, 'cw');
  }

  // date: JS Date (local). lat/lng degrees. tzOffsetHours: offset from UTC
  // for that date/place (e.g. Karachi +5, Seoul +9, New York -5/-4).
  // opts: {method:'Karachi', asr:1|2}  asr 1=Shafi, 2=Hanafi.
  // Returns {fajr,sunrise,dhuhr,asr,maghrib,isha} as decimal local hours.
  function prayerTimes(date, lat, lng, tzOffsetHours, opts) {
    opts = opts || {};
    var m = METHODS[opts.method] || METHODS.MWL;
    var asrFactor = opts.asr === 2 ? 2 : 1;
    var jDate = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
    var times = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (var iter = 0; iter < 2; iter++) {
      var t = {};
      for (var k in times) t[k] = times[k] / 24;
      times = {
        fajr: sunAngleTime(jDate, m.fajr, t.fajr, lat, 'ccw'),
        sunrise: sunAngleTime(jDate, 0.833, t.sunrise, lat, 'ccw'),
        dhuhr: midDay(jDate, t.dhuhr),
        asr: asrTime(jDate, asrFactor, t.asr, lat),
        maghrib: sunAngleTime(jDate, 0.833, t.maghrib, lat, 'cw'),
        isha: typeof m.isha === 'string'
          ? sunAngleTime(jDate, 0.833, t.maghrib, lat, 'cw') + parseFloat(m.isha) / 60
          : sunAngleTime(jDate, m.isha, t.isha, lat, 'cw')
      };
    }
    // High-latitude fallback: portion of night (angle/60), PrayTimes style.
    var night = fixHour(times.sunrise - times.maghrib);
    if (isNaN(times.fajr)) times.fajr = times.sunrise - (m.fajr / 60) * night;
    if (isNaN(times.isha)) times.isha = times.maghrib + ((typeof m.isha === 'number' ? m.isha : 18) / 60) * night;
    var adjust = tzOffsetHours - lng / 15;
    for (var key in times) times[key] = fixHour(times[key] + adjust);
    return times;
  }

  function formatTime(hours, use24) {
    if (isNaN(hours)) return '--:--';
    var h = Math.floor(hours), min = Math.round((hours - h) * 60);
    if (min === 60) { min = 0; h = (h + 1) % 24; }
    var mm = (min < 10 ? '0' : '') + min;
    if (use24) return (h < 10 ? '0' : '') + h + ':' + mm;
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + mm + ' ' + suffix;
  }

  var KAABA = { lat: 21.422487, lng: 39.826206 };
  // Initial bearing from (lat,lng) to Kaaba, degrees clockwise from true north.
  function qiblaBearing(lat, lng) {
    var dLng = (KAABA.lng - lng) * D2R;
    var y = Math.sin(dLng);
    var x = Math.cos(lat * D2R) * Math.tan(KAABA.lat * D2R) - Math.sin(lat * D2R) * Math.cos(dLng);
    return fixAngle(Math.atan2(y, x) * R2D);
  }
  function distanceKm(lat, lng) {
    var dLat = (KAABA.lat - lat) * D2R, dLng = (KAABA.lng - lng) * D2R;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat * D2R) * Math.cos(KAABA.lat * D2R) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  var api = { METHODS: METHODS, prayerTimes: prayerTimes, formatTime: formatTime, qiblaBearing: qiblaBearing, distanceKm: distanceKm, KAABA: KAABA };
  root.SWZ = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
