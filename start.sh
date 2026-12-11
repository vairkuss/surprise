#!/usr/bin/env bash

SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
    DIR="$( cd -P -- "$( dirname -- "$SOURCE" )" && pwd )"
    SOURCE="$( readlink -- "$SOURCE" )"
    [[ "$SOURCE" != /* ]] && SOURCE="$DIR/$SOURCE"
done
cd -- "$( dirname -- "$SOURCE" )" || exit 1
printf "pwd: %s" "$(pwd)"


while getopt ":hlt:p:" opt; do 
    case
        h ) sed -E 's/<[^>]*>|\*{1,2}|[#]+\s//g' ./README.md;;
        l ) l=true;;
        t ) ((t=$));;
        p ) ;;
    esac
done


node ".res/server/server.js" $1 $2 &
SERVER_PID=$!

trap 'kill "$SERVER_PID"; wait "$SERVER_PID"' EXIT

URL="http://127.0.0.1:$( "$1" || 7148 )/25285"
if [ -n $TERMUX_VERSION ]; then 
    termux-open
else
    xdg-open 
fi
