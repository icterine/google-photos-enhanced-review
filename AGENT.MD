# Google Photos Enhanced Review

## Project Context
This project started as a Plasmo Chrome extension but has pivoted into a Tampermonkey Userscript. It overlays on Google Photos to display a 3-photo side-by-side comparison view. It allows users to quickly organize their photo library by comparing the current photo with the surrounding ones and deleting them rapidly via API.

## Requirements
- Tampermonkey Userscript running on Google Photos (`https://photos.google.com/*`).
- Displays exactly 3 photos side-by-side (Left, Center, Right) using a full-screen overlay.
- "Fast Delete" capability on the Center photo using the Google Photos Toolkit API.
- Keyboard shortcuts:
  - `Space` to Fast Delete the center photo.
  - `ArrowLeft` / `ArrowRight` to navigate the timeline.
  - `Escape` to close the overlay.
- Complete bypass of native Google Photos confirmation prompts.

## Reference Repositories
- [Google Photos Toolkit](https://github.com/xob0t/Google-Photos-Toolkit)
