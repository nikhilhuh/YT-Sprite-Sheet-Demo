document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("main-video");
  const playBtn = document.getElementById("play-pause-btn");
  const seekBarContainer = document.getElementById("seek-bar-container");
  const seekFill = document.getElementById("seek-fill");
  const tooltip = document.getElementById("preview-tooltip");

  // Sprite Sheet Constants
  const TOTAL_FRAMES = 22;
  const COLS = 5;
  const ROWS = 5; // Not strictly needed for calculation but good for reference
  const FRAME_WIDTH = 90; // px
  const FRAME_HEIGHT = 160; // px

  // Play/Pause Toggle
  playBtn.addEventListener("click", togglePlay);
  video.addEventListener("click", togglePlay);

  function togglePlay() {
    if (video.paused) {
      video.play();
      playBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="currentColor" height="24" width="24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
    } else {
      video.pause();
      playBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="currentColor" height="24" width="24"><path d="M8 5v14l11-7z"/></svg>';
    }
  }

  // Update seek bar as video plays
  video.addEventListener("timeupdate", () => {
    const percent = (video.currentTime / video.duration) * 100;
    seekFill.style.width = `${percent}%`;
  });

  // Click to seek
  seekBarContainer.addEventListener("click", (e) => {
    const rect = seekBarContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percent = clickX / width;

    video.currentTime = percent * video.duration;
  });

  // Tooltip & Sprite Preview Logic
  seekBarContainer.addEventListener("mousemove", (e) => {
    const rect = seekBarContainer.getBoundingClientRect();

    // Calculate mouse position relative to seek bar
    let offsetX = e.clientX - rect.left;

    // Clamp offset to stay within bounds (0 to width)
    offsetX = Math.max(0, Math.min(offsetX, rect.width));

    const width = rect.width;
    const percent = offsetX / width;

    // 1. Calculate Frame Index
    // Map 0 -> 100% to 0 -> TOTAL_FRAMES - 1
    // We use Math.floor but cap it at TOTAL_FRAMES - 1
    let frameIndex = Math.floor(percent * TOTAL_FRAMES);
    if (frameIndex >= TOTAL_FRAMES) frameIndex = TOTAL_FRAMES - 1;

    // 2. Calculate Column and Row
    // Column = frameIndex % columns
    const col = frameIndex % COLS;

    // Row = Math.floor(frameIndex / columns)
    const row = Math.floor(frameIndex / COLS);

    // 3. Calculate Background Position
    // Negative values because we are moving the image "behind" the window
    const bgX = -(col * FRAME_WIDTH);
    const bgY = -(row * FRAME_HEIGHT);

    // Apply styles
    tooltip.style.backgroundImage = `url('assets/sprite.png')`;
    tooltip.style.backgroundPosition = `${bgX}px ${bgY}px`;

    // Move tooltip with mouse
    // We center it on the cursor using translateX(-50%) in CSS, so just setting left to offsetX works
    tooltip.style.left = `${offsetX}px`;

    // Show tooltip
    tooltip.classList.add("visible");

    // Optional: Update time display text
    if (video.duration) {
      const previewTime = percent * video.duration;
      const minutes = Math.floor(previewTime / 60);
      const seconds = Math.floor(previewTime % 60);
      const timeText = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
      const timeDisplay = document.getElementById("preview-time");
      if (timeDisplay) timeDisplay.innerText = timeText;
    }
  });

  // Hide tooltip when leaving seek bar
  seekBarContainer.addEventListener("mouseleave", () => {
    tooltip.classList.remove("visible");
  });
});
