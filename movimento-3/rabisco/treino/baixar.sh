#!/bin/bash
# First ~4 MB of each simplified QuickDraw category (a few thousand drawings each).
mkdir -p "$(dirname "$0")/data" && cd "$(dirname "$0")/data"
while read -r c; do f="${c// /_}.ndjson"; [ -s "$f" ] && continue
  curl -sL -r 0-4000000 "https://storage.googleapis.com/quickdraw_dataset/full/simplified/${c// /%20}.ndjson" -o "$f.part" && head -n -1 "$f.part" > "$f" && rm "$f.part"
done < ../classes.txt
echo done; wc -l *.ndjson | tail -1
