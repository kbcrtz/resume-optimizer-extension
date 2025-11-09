#!/usr/bin/env python3
"""
Simple script to create placeholder icon files for the Chrome extension.
Requires Pillow library: pip install Pillow
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    import os

    # Icon sizes needed
    sizes = [16, 48, 128]

    # Extension directory
    script_dir = os.path.dirname(os.path.abspath(__file__))

    for size in sizes:
        # Create a new image with a green background
        img = Image.new('RGB', (size, size), color='#4CAF50')
        draw = ImageDraw.Draw(img)

        # Draw a simple document icon shape
        # White rectangle for document
        margin = size // 8
        draw.rectangle(
            [margin, margin, size - margin, size - margin],
            fill='white',
            outline='#333333',
            width=max(1, size // 32)
        )

        # Draw lines to represent text
        if size >= 48:
            line_start = margin + size // 8
            line_spacing = size // 12
            line_width = size - 2 * margin - size // 4

            for i in range(3):
                y = margin + size // 4 + i * line_spacing
                draw.line(
                    [line_start, y, line_start + line_width, y],
                    fill='#333333',
                    width=max(1, size // 32)
                )

        # Save the icon
        filename = f'icon-{size}.png'
        filepath = os.path.join(script_dir, filename)
        img.save(filepath, 'PNG')
        print(f'Created {filename}')

    print('\nPlaceholder icons created successfully!')
    print('You can replace these with custom icons later.')

except ImportError:
    print('Error: Pillow library not found.')
    print('Install it with: pip install Pillow')
    print('\nAlternatively, create the following PNG files manually:')
    print('  - icon-16.png (16x16 pixels)')
    print('  - icon-48.png (48x48 pixels)')
    print('  - icon-128.png (128x128 pixels)')
