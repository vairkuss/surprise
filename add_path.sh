#!/usr/bin/env bash

# get project root path
ROOT="$( dirname -- "$( realpath -- "${BASH_SOURCE[0]}" )" )"

# update ~/.bashrc
echo -e "\n# 714825285:surprise" >> ~/.bashrc
[[ -z $( grep -F -- "$ROOT" ~/.bashrc 2>/dev/null ) ]] && \
if [[ "$OSTYPE" == "linux-android" ]]; then
    echo -e "alias surprise='bash $ROOT/bin/surprise'"
else
    printf 'export PATH="$PATH:%s"' "$ROOT/bin" >> ~/.bashrc
fi
echo -e "# 582528417:surprise\n" >> ~/.bashrc

# update current shell
source ~/.bashrc
