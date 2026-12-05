#!/usr/bin/env bash
# Prints the end of a CI step's log as one GitHub annotation, so that the reason a step failed can
# be read on the pull request and through the API, not only in the raw log.
#
#   scripts/ci/explain-failure.sh <name>    (reads ci-logs/<name>.log)
log="ci-logs/$1.log"
[ -s "$log" ] || exit 0
body=$(tail -n 60 "$log" |
  sed -e 's/\x1b\[[0-9;]*[A-Za-z]//g' -e 's/\r//g' -e 's/%/%25/g' |
  awk 'BEGIN { ORS = "%0A" } { print }')
echo "::error title=$1::$body"
