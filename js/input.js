// Mouse, touch and keyboard

stage.addEventListener("pointerdown", (e) => {
  if (e.target.classList.contains("editing")) return;
  if (drag || (e.button !== 0 && e.button !== 2)) return;   // one hold at a time; left or right button only
  const hit = hitTest(e.clientX, e.clientY);
  const a = document.activeElement;
  const activeEditor = a && a.matches(".note, #title") ? a : null;
  if (!hit) {
    if (activeEditor) { activeEditor.blur(); return; }
    if (e.button === 2) return;                          // right-click on empty space does nothing
    spawn(e.clientX, e.clientY);
    e.preventDefault();
    return;
  }
  if (activeEditor) activeEditor.blur();
  e.preventDefault();
  hit.pinned = true;
  drag = { b: hit, button: e.button, sx: e.clientX, sy: e.clientY, ox: hit.x - e.clientX, oy: hit.y - e.clientY, moved: false,
           snap: blobs.map((o) => [o, o.x / viewW, o.y / viewH]) };
  blobs.push(blobs.splice(blobs.indexOf(hit), 1)[0]);
  blobLayer.appendChild(hit.shape);
  stage.setPointerCapture(e.pointerId);
});

stage.addEventListener("pointermove", (e) => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > CONFIG.CLICK_TOLERANCE) drag.moved = true;
  if (drag.moved) { drag.b.x = e.clientX + drag.ox; drag.b.y = e.clientY + drag.oy; drag.b.vx = drag.b.vy = 0; }
});

// End of a hold (left or right button). A plain left click edits the text; a right click without moving does nothing.
function endHold(e) {
  if (!drag) return;
  if (e.type === "pointerup" && e.button !== drag.button) return;   // ignore the other button being released
  const cancelled = e.type === "pointercancel";
  drag.b.pinned = false;
  if (drag.moved) {
    const snap = drag.snap;
    record(() => restorePositions(snap));
  } else if (drag.button === 0 && !drag.usedKey && !cancelled) {
    startEdit(drag.b);
  }
  drag = null;
}
stage.addEventListener("pointerup", endHold);
stage.addEventListener("pointercancel", endHold);

// Right-click is used for dragging and colours, so hide the browser's menu (except inside text being edited)
stage.addEventListener("contextmenu", (e) => {
  if (!e.target.classList.contains("editing")) e.preventDefault();
});

// Put blob positions back (positions are stored as fractions of the window, so this survives a resize).
function restorePositions(snap) {
  snap.forEach(([o, x, y]) => { if (blobs.includes(o)) { o.x = x * viewW; o.y = y * viewH; o.vx = o.vy = 0; } });
}

// Delete the blob being held. Escape again (with nothing held) undoes it.
function deleteHeld() {
  const b = drag.b, index = blobs.indexOf(b);
  b.pinned = false;
  drag = null;
  removeBlob(b);
  record(() => restoreBlob(b, index));
  say("Blob deleted. Press Escape to undo.");
}
function restoreBlob(b, index) {
  blobLayer.appendChild(b.shape);
  stage.appendChild(b.el);
  blobs.splice(Math.min(index, blobs.length), 0, b);
  b.vx = b.vy = 0;
}

document.addEventListener("keydown", (e) => {
  // Holding a blob and pressing 1-9: left button = text size, right button = colour
  if (drag && /^[1-9]$/.test(e.key)) {
    if (drag.button === 2) setColourKey(drag.b, Number(e.key));
    else setFontLevel(drag.b, Number(e.key));
    drag.usedKey = true;
    e.preventDefault();
    return;
  }

  if (e.key !== "Escape") return;
  e.preventDefault();

  // Holding a blob: Escape deletes it (the next Escape brings it back)
  if (drag) {
    if (CONFIG.ESC_DELETES_HELD_BLOB) deleteHeld();
    return;
  }

  // Focus on the settings button or inside the panel: Escape closes it
  const panel = $("panel");
  const inSettings = panel && (panel.contains(document.activeElement) || document.activeElement === $("settingsBtn"));
  if (inSettings && !panel.hidden) {
    setPanel(false);
    $("settingsBtn")?.focus();
    return;
  }

  // Typing in the title: Escape just leaves it
  if (document.activeElement === $("title")) {
    $("title").blur();
    return;
  }

  undo();
});
