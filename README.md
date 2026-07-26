# Google Photos Enhanced Review

Quickly review and organize your media through a side-by-side comparison overlay.

## How It Works

In your browser, utilizing Google Photos' undocumented web API (powered by [Google-Photos-Toolkit](https://github.com/xob0t/Google-Photos-Toolkit)). It provides a full-screen 3-photo view to compare sequential photos side-by-side, allowing you to instantly delete bad shots using keyboard shortcuts without any confirmation prompts.

## How To Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) userscript manager for your browser.
2. Open the [google_photos_enhanced_review.user.js](google_photos_enhanced_review.user.js) file from this repository.
3. Copy the script content, create a new script in Tampermonkey, and paste the code.
4. Save and open Google Photos.

## Features & Shortcuts

- **3-Photo View**: See the previous, current, and next photo side-by-side.
- **Fast Navigation**: Use `ArrowLeft` and `ArrowRight` to shift the view one photo at a time.
- **Fast Delete**: Press `Spacebar` to instantly delete the middle photo.
- **Exit Mode**: Press `Escape` to close the comparison overlay.

## BUGS

If something does not work, please open an issue and describe it in detail.

## Credits

This script is made possible by:
- [Google-Photos-Toolkit](https://github.com/xob0t/Google-Photos-Toolkit) for the incredible API wrapper and reverse engineering of Google Photos.
