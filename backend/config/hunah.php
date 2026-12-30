<?php

return [

    // A fix younger than this shows the member as live. Background updates run every 2 to 5 minutes.
    'live_ttl_seconds' => (int) env('HUNAH_LIVE_TTL', 420),

    // One live view session boosts the target phone for this long.
    'live_view_seconds' => (int) env('HUNAH_LIVE_VIEW_TTL', 300),

    // The target phone is alerted only after the viewer keeps the live view open this long.
    'view_alert_after_seconds' => (int) env('HUNAH_VIEW_ALERT_AFTER', 40),

    // One alert per viewer and target pair per cooldown window.
    'view_alert_cooldown_seconds' => (int) env('HUNAH_VIEW_ALERT_COOLDOWN', 600),

    // Location history kept on the server.
    'location_history_hours' => (int) env('HUNAH_LOCATION_HISTORY_HOURS', 48),

    // Voice notes are deleted after this many days.
    'voice_note_days' => (int) env('HUNAH_VOICE_NOTE_DAYS', 7),

    // Ringing calls turn into missed after this many seconds.
    'call_ring_timeout_seconds' => (int) env('HUNAH_CALL_RING_TIMEOUT', 45),

    // Voice notes longer than this are refused.
    'voice_note_max_ms' => (int) env('HUNAH_VOICE_NOTE_MAX_MS', 120000),
];
