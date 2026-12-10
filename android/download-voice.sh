#!/bin/bash
set -euo pipefail
DEST="$(dirname "$0")/app/src/main/assets/nara/shoon"
mkdir -p "$DEST"
for f in encoder.onnx decoder.onnx voice.json; do
  curl -fL -o "$DEST/$f" "https://huggingface.co/amkyawdev/nara-mini-v1-voices/resolve/main/onnx/shoon/$f"
done
ls -lh "$DEST"
