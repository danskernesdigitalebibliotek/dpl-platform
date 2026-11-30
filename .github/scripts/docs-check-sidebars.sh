#!/usr/bin/env bash
#
# Check the docsify sidebars in docs/:
#
# - every Markdown file is linked from the _sidebar.md docsify shows for it,
#   which is the nearest one in the file's own folder or a parent folder
#   (docs/cms/architecture/x.md -> docs/cms/_sidebar.md);
# - every sidebar link points to a file that exists.
#
# Usage: docs-check-sidebars.sh [docs-dir]   (default: docs)
#
# Exits non-zero and lists the problems if any check fails. Runs locally too,
# from the repository root.

set -euo pipefail
IFS=$'\n\t'

docs_dir="${1:-docs}"
cd "$docs_dir"

# Files that are not docs pages.
excluded='^(.*/)?(AGENTS|CLAUDE|_sidebar)\.md$'

status=0

# Links in a sidebar, as paths relative to docs/: "[x](/cms/)" -> "cms/README.md".
sidebar_links() {
  grep -oE '\]\(/[^)]+\)' "$1" |
    sed -E 's/^\]\(\///; s/\)$//; s/[?#].*$//; s/^$/README.md/; s/\/$/\/README.md/'
}

# The sidebar docsify uses for a file: the nearest _sidebar.md going up.
sidebar_for() {
  local dir
  dir=$(dirname "$1")
  while true; do
    if [[ -f "$dir/_sidebar.md" ]]; then
      if [[ "$dir" == "." ]]; then echo "_sidebar.md"; else echo "$dir/_sidebar.md"; fi
      return 0
    fi
    [[ "$dir" == "." ]] && return 1
    dir=$(dirname "$dir")
  done
}

# 1. Every sidebar link resolves.
while read -r sidebar; do
  while read -r link; do
    if [[ ! -f "$link" ]]; then
      echo "$docs_dir/$sidebar: link to missing file: /$link"
      status=1
    fi
  done < <(sidebar_links "$sidebar")
done < <(find . -name _sidebar.md | sed 's|^\./||' | sort)

# 2. Every doc is linked from its sidebar.
while read -r file; do
  if ! sidebar=$(sidebar_for "$file"); then
    echo "$docs_dir/$file: no _sidebar.md in its folder or any parent folder"
    status=1
  elif ! sidebar_links "$sidebar" | grep -qxF "$file"; then
    echo "$docs_dir/$file: not linked from $docs_dir/$sidebar"
    status=1
  fi
done < <(find . -name '*.md' | sed 's|^\./||' | grep -vE "$excluded" | sort)

if [[ $status -eq 0 ]]; then
  echo "All docs are linked from their sidebars, and all sidebar links resolve."
fi
exit $status
