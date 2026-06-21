// telemetry.js – simple client‑side telemetry collector

(function () {
  window.SV = window.SV || {};
  window.SV.telemetry = window.SV.telemetry || {};

  // Store events in memory; in a real app this would POST to the backend.
  const events = [];

  window.SV.telemetry.record = function (type, payload) {
    const event = { type, payload, timestamp: new Date().toISOString() };
    events.push(event);
    console.log('[Telemetry]', event);
    // Example: forward to AI analysis if needed
    if (window.SV.ai && typeof window.SV.ai.processTelemetry === 'function') {
      window.SV.ai.processTelemetry(event);
    }
  };

  // Utility to retrieve stored events (e.g., for debugging)
  window.SV.telemetry.getEvents = function () { return events.slice(); };
})();
