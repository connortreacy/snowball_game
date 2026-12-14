let tiltOn = false,
  neutral = null,
  tiltX = 0,
  tiltY = 0,
  timeout,
  lastAngle;
function motionStatus(text) {
  $("motion").textContent = text;
}
function stopTilt(reason) {
  clearTimeout(timeout);
  tiltOn = false;
  neutral = null;
  tiltX = tiltY = 0;
  removeEventListener("deviceorientation", sense);
  $("tilt").textContent = "Enable tilt";
  $("zero").hidden = true;
  motionStatus(reason);
}
function calibrate() {
  neutral = null;
  tiltX = tiltY = 0;
  clearInput();
  clearTimeout(timeout);
  motionStatus("Hold the iPad at your comfortable playing angle…");
  timeout = setTimeout(
    () => stopTilt("No motion signal. Try Safari on an iPad, or drag to roll."),
    4500,
  );
}
function sense(e) {
  if (!tiltOn || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
  let rad = PI / 180,
    angle = screen.orientation?.angle ?? window.orientation ?? 0;
  let a = angle * rad,
    b = e.beta * rad,
    d = e.gamma * rad;
  let gx = sin(d) * cos(b),
    gy = sin(b);
  let u = gx * cos(a) + gy * sin(a),
    v = gy * cos(a) - gx * sin(a);
  if (!neutral || lastAngle !== angle) {
    clearTimeout(timeout);
    lastAngle = angle;
    neutral = [u, v];
    tiltX = tiltY = 0;
    motionStatus(
      "Tilt is on. Lower an edge to roll that way. Recalibrate if you change your grip.",
    );
    return;
  }
  u -= neutral[0];
  v -= neutral[1];
  let m = dist(u, v),
    k = clamp((m - 0.042) / 0.255, 0, 1) / (m || 1);
  tiltX += (u * k - tiltX) * 0.28;
  tiltY += (v * k - tiltY) * 0.28;
}
$("zero").onclick = calibrate;
$("tilt").onclick = async () => {
  if (tiltOn) return stopTilt("Tilt is off.");
  if (!window.isSecureContext)
    return motionStatus(
      "Tilt needs HTTPS. Open the secure game link in Safari, or drag to roll.",
    );
  let D = window.DeviceOrientationEvent;
  if (!D)
    return motionStatus("Motion is unavailable on this device. Drag to roll.");
  try {
    if (D.requestPermission && (await D.requestPermission()) !== "granted")
      return stopTilt(
        "Motion access was declined. You can still drag to roll.",
      );
    tiltOn = true;
    $("tilt").textContent = "Turn off tilt";
    $("zero").hidden = false;
    calibrate();
    addEventListener("deviceorientation", sense);
  } catch {
    stopTilt("Motion access is unavailable. Open in Safari or drag to roll.");
  }
};
