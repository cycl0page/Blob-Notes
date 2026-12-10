// Start-up and window resize

function frame() { step(); render(); requestAnimationFrame(frame); }
// Window resize: blob positions scale with the window so the composition survives instead of piling up.
// Everything else (title, bar, hint) is laid out by CSS above and reflows by itself.
addEventListener("resize", () => {
  if (CONFIG.RESIZE_REFLOW) {
    const sx = innerWidth / viewW, sy = innerHeight / viewH;
    blobs.forEach((b) => { b.x *= sx; b.y *= sy; });
  }
  viewW = innerWidth; viewH = innerHeight;
  applyBg();
});

applyFilter();
buildPanel();
buildBgPicker();
frame();
