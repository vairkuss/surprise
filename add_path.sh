#!/usr/bin/env bash

# get project root
ROOT="$( dirname -- "$( realpath -- "${BASH_SOURCE[0]}" )" )"

grep -F -- "$ROOT" ~/.bashrc 2>/dev/null

# update ~/.bashrc
if [[ -z "$( grep -F -- "$ROOT" ~/.bashrc 2>/dev/null )" ]]; then
    
    echo -e "\n# 714825285:surprise" >> ~/.bashrc
    
    if [[ "$OSTYPE" == "linux-android" ]]; then
        echo -e "alias surprise='bash $ROOT/bin/surprise'"
    else
        printf 'export PATH="$PATH:%s"' "$ROOT/bin" >> ~/.bashrc
    fi

    # update shell
    source ~/.bashrc
fi
