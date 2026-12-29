#!/bin/sh
set -eu
cd "$(dirname "$0")"
for mode in live soft proposed combined rarity balancedLive balanced
do
  node run.cjs "$mode"
done
python3 report.py
