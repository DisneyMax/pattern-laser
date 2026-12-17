"""Shared dependency bundling for hosted and offline builds."""
from pathlib import Path


def clipper_source(root: Path) -> str:
    source = (root / 'node_modules/clipper-lib/clipper.js').read_text()
    license_text = (root / 'THIRD_PARTY_LICENSES/Clipper-Boost-1.0.txt').read_text()
    return ('/*\n' + license_text + '\n*/\n'
            'const ClipperLib=(()=>{const module={exports:{}};\n' + source +
            '\nreturn module.exports;})();\n')
