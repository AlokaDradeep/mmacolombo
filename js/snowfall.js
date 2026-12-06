(function () {
    'use strict';

    if (document.getElementById('mma-snowfall')) return;

    var canvas = document.createElement('canvas');
    var context = canvas.getContext('2d');
    if (!context) return;

    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var storageKey = 'mma-colombo-snowfall';
    var preference = null;
    try { preference = window.localStorage.getItem(storageKey); } catch (error) { /* Storage is optional. */ }

    var enabled = !motion.matches && preference !== 'off';
    var frame = 0;
    var lastDraw = 0;
    var width = 0;
    var height = 0;
    var needsResize = true;
    var flakes = [];

    canvas.id = 'mma-snowfall';
    canvas.className = 'mma-snowfall';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mma-snow-toggle';
    toggle.setAttribute('aria-controls', canvas.id);

    var icon = document.createElement('span');
    icon.textContent = '\u2744';
    icon.setAttribute('aria-hidden', 'true');
    var label = document.createElement('span');
    toggle.appendChild(icon);
    toggle.appendChild(label);
    document.body.appendChild(canvas);
    document.body.appendChild(toggle);

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        var ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        flakes = [];
        var count = width < 768 ? 34 : 70;
        for (var i = 0; i < count; i++) {
            flakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: 0.8 + Math.random() * 2,
                speed: 28 + Math.random() * 42,
                wind: 3 + Math.random() * 12,
                phase: Math.random() * Math.PI * 2,
                opacity: 0.3 + Math.random() * 0.5
            });
        }
        needsResize = false;
    }

    function render(timestamp) {
        frame = window.requestAnimationFrame(render);
        // A modest frame rate and bounded particle count keep phones cool.
        if (lastDraw && timestamp - lastDraw < 1000 / 30) return;
        var delta = lastDraw ? Math.min((timestamp - lastDraw) / 1000, 0.1) : 0;
        lastDraw = timestamp;
        if (needsResize) resize();
        context.clearRect(0, 0, width, height);
        context.fillStyle = '#fff';
        for (var i = 0; i < flakes.length; i++) {
            var flake = flakes[i];
            flake.y += flake.speed * delta;
            flake.x += (flake.wind + Math.sin(timestamp / 1800 + flake.phase) * 12) * delta;
            if (flake.y > height + flake.radius) {
                flake.y = -flake.radius;
                flake.x = Math.random() * width;
            }
            if (flake.x > width + flake.radius) flake.x = -flake.radius;
            if (flake.x < -flake.radius) flake.x = width + flake.radius;
            context.globalAlpha = flake.opacity;
            context.beginPath();
            context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            context.fill();
        }
        context.globalAlpha = 1;
    }

    function sync() {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        lastDraw = 0;
        var introActive = document.documentElement.classList.contains('intro-active');
        var running = enabled && !document.hidden && !introActive;
        canvas.hidden = !running;
        toggle.hidden = introActive;
        label.textContent = enabled ? 'Pause snow' : 'Play snow';
        toggle.setAttribute('aria-label', enabled ? 'Pause snowfall' : 'Start snowfall');
        toggle.setAttribute('aria-pressed', String(enabled));
        if (running) frame = window.requestAnimationFrame(render);
    }

    toggle.addEventListener('click', function () {
        enabled = !enabled;
        preference = enabled ? 'on' : 'off';
        try { window.localStorage.setItem(storageKey, preference); } catch (error) { /* Keep the control working without storage. */ }
        sync();
    });
    window.addEventListener('resize', function () { needsResize = true; });
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('homeintro:end', sync);
    window.addEventListener('pagehide', function () {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
    });
    window.addEventListener('pageshow', sync);

    function onMotionChange() {
        enabled = !motion.matches && preference !== 'off';
        sync();
    }
    if (motion.addEventListener) motion.addEventListener('change', onMotionChange);
    else if (motion.addListener) motion.addListener(onMotionChange);
    sync();
})();
