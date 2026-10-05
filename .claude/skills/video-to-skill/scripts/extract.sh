#!/usr/bin/env bash
# Extract timestamped frames, contact sheets and a transcript from a video.
# Usage: extract.sh <video-file-or-url> <outdir> [seconds-between-frames]
set -euo pipefail

src="${1:?usage: extract.sh <video-file-or-url> <outdir> [interval]}"
out="${2:?usage: extract.sh <video-file-or-url> <outdir> [interval]}"
interval="${3:-1}"
here="$(cd "$(dirname "$0")" && pwd)"

command -v ffmpeg >/dev/null || { echo "ffmpeg is required" >&2; exit 1; }
mkdir -p "$out/frames" "$out/sheets"

# 1. Resolve the source to a local file.
if [[ "$src" =~ ^https?:// ]]; then
  echo "$src" > "$out/source_url.txt"
  if command -v yt-dlp >/dev/null; then
    yt-dlp -q -f "mp4/best" -o "$out/video.%(ext)s" "$src" || {
      echo "Download failed. Ask the user to upload the video file." >&2; exit 2; }
    video="$(ls "$out"/video.* | head -n1)"
  else
    echo "yt-dlp not installed (pip install yt-dlp), or ask the user to upload the file." >&2
    exit 2
  fi
else
  video="$src"
fi

duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")"
echo "Video: $video (${duration}s)"

# 2. Frames, named by the second they were taken at.
ffmpeg -v error -y -i "$video" -vf "fps=1/$interval,scale=540:-2" "$out/frames/raw%05d.jpg"
i=0
for f in "$out"/frames/raw*.jpg; do
  printf -v name "t%04d.jpg" $(( i * interval ))
  mv "$f" "$out/frames/$name"
  i=$(( i + 1 ))
done
echo "Frames: $i (every ${interval}s) -> $out/frames"

# 3. Contact sheets: 12 frames each, 6x2, in reading order.
ffmpeg -v error -y -i "$video" -vf "fps=1/$interval,scale=300:-2,tile=6x2" "$out/sheets/sheet%02d.jpg"
echo "Contact sheets: $(ls "$out"/sheets | wc -l) -> $out/sheets"

# 4. Transcript.
ffmpeg -v error -y -i "$video" -vn -ar 16000 -ac 1 "$out/audio.wav" || true
if python3 "$here/transcribe.py" "$video" "$out/audio.wav" "$out/transcript.txt" "${src}"; then
  echo "Transcript -> $out/transcript.txt"
else
  echo "No transcript backend worked. Read the burned-in captions from the contact sheets instead." >&2
fi
