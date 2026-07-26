# Google Photos Enhanced Review

Quickly review and organize your media through a side-by-side comparison overlay.

## How It Works

In your browser, utilizing Google Photos' undocumented web API (powered by [Google-Photos-Toolkit](https://github.com/xob0t/Google-Photos-Toolkit)). It provides a full-screen 3-photo view to compare sequential photos side-by-side, allowing you to instantly delete bad shots using keyboard shortcuts without any confirmation prompts.

<img width="1901" height="855" alt="image" src="https://github.com/user-attachments/assets/5e1c3e6e-cd1f-43b0-8ed5-3c3dbd8894d4" />


## How To Install

1. Install the [Tampermonkey](https://www.tampermonkey.net/) extension for your browser.
2. Click here to install the script: **[Install Google Photos Enhanced Review](https://github.com/icterine/google-photos-enhanced-review/releases/latest/download/google_photos_enhanced_review.user.js)**
3. Tampermonkey will open a new tab. Click **Install**.
4. Open [Google Photos](https://photos.google.com).

## Features & Shortcuts

- **3-Photo View**: See the previous, current, and next photo side-by-side.
- **Sliding Carousel**: Silky-smooth CSS transitions when navigating between photos.
- **Deep Linking**: Click on any photo in your Google Photos grid to open it, then click "Start Compare Mode" to instantly jump the API to that exact date in your timeline!
- **Fast Navigation**: Use `ArrowLeft` and `ArrowRight` to shift the view one photo at a time.
- **Fast Delete**: Press `Spacebar` to instantly delete the middle photo.
- **Exit Mode**: Press `Escape` to close the comparison overlay.

## BUGS

If something does not work, please open an issue and describe it in detail.

## Credits

This script is made possible by:
- [Google-Photos-Toolkit](https://github.com/xob0t/Google-Photos-Toolkit) for the incredible API wrapper and reverse engineering of Google Photos.
