#!/bin/bash
# commit everything and push, so a wiped cloud computer never loses work again
set -e
cd "$(dirname "$0")"
git add -A
git diff --cached --quiet && { echo "nothing to save"; exit 0; }
git commit -q -m "${1:-save}"
for i in 1 2 3 4; do git -c push.negotiate=true push -q origin HEAD:main && { echo "saved + pushed"; exit 0; }; sleep $((i*2)); done
echo "PUSH FAILED - work is committed locally only"; exit 1
