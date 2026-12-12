
#!/bin/bash

DOWNLOADS_DIR="$(cd "$(dirname "$0")" && pwd)/public/downloads"

MAX_AGE=$((15 * 60))
CURRENT_TIME=$(date +%s)

find "$DOWNLOADS_DIR" -type f -name "*.mp4" -print0 |
while IFS= read -r -d '' file; do

    # Get last modification timestamp
    if FILE_TIME=$(stat -c "%Y" "$file" 2>/dev/null); then
        :
    elif FILE_TIME=$(stat -f "%m" "$file" 2>/dev/null); then
        :
    else
        echo "Could not get file timestamp: $file"
        continue
    fi

    # Calculate file age in seconds
    FILE_AGE=$((CURRENT_TIME - FILE_TIME))

    # Check whether file is 15 minutes old
    if [ "$FILE_AGE" -ge "$MAX_AGE" ]; then
        echo "Deleting expired file: $file"
        rm -f "$file"
    else
        echo "Keeping file: $file ($FILE_AGE seconds old)"
    fi

done
