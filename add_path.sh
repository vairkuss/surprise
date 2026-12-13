#!/usr/bin/env bash

# get project root path
ROOT="$( dirname -- "$( realpath -- "${BASH_SOURCE[0]}" )" )"

# update ~/.bashrc
[[ -z $( grep -F -- "$ROOT" ~/.bashrc 2>/dev/null ) ]] && printf '
# 714825285:surprise
export PATH="$PATH:%s"
# 582528417:surprise\n
' "$ROOT/bin" >> ~/.bashrc
source ~/.bashrc
