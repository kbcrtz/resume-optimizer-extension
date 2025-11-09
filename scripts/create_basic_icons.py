#!/usr/bin/env python3
"""
Create minimal valid PNG files for Chrome extension icons.
Uses base64-encoded minimal PNG data (no external dependencies).
"""

import base64
import os

# Minimal 1x1 green PNG, we'll use this for all sizes
# This is a valid PNG file that's just 1x1 pixel in green (#4CAF50)
# In production, replace these with proper icons
minimal_png_base64 = """
iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==
""".strip()

# For better placeholder, here's a 16x16 green square
green_16x16_base64 = """
iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAHklEQVR42mNk+M/AyMDAwMgABv+h+D8U/4caBgMA
l8YEQCvt5qwAAAAASUVORK5CYII=
""".strip()

# Get script directory
script_dir = os.path.dirname(os.path.abspath(__file__))

# Create icon files
sizes = [16, 48, 128]

for size in sizes:
    # Use the 16x16 green square for all sizes (will be scaled by Chrome)
    png_data = base64.b64decode(green_16x16_base64)

    filename = f'icon-{size}.png'
    filepath = os.path.join(script_dir, filename)

    with open(filepath, 'wb') as f:
        f.write(png_data)

    print(f'Created {filename}')

print('\nBasic placeholder icons created successfully!')
print('These are simple green squares - replace with custom icons for production.')
print('See ICONS-NEEDED.md for instructions on creating proper icons.')
