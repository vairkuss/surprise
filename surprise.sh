#!/usr/bin/env bash

# move to project directory
SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
    DIR="$( cd -P -- "$( dirname -- "$SOURCE" )" && pwd )"
    SOURCE="$( readlink -- "$SOURCE" )"
    [[ "$SOURCE" != /* ]] && SOURCE="$DIR/$SOURCE"
done
cd -- "$( dirname -- "$SOURCE" )" || exit 1

# process arguments
while getopt ":hlp:" opt; do 
    case opt in
        h ) sed -E 's/<[^>]*>|\*{1,2}|[#]+ |`//g' README.md;;
        l ) l=true;;
        p ) PORT=$OPTARG;;
    esac
done

# start server
node "./.res/server/server.js" "localhost" $PORT &
SERVER_PID=$!

# kill server on exit
trap 'kill "$SERVER_PID"; wait "$SERVER_PID"' EXIT

# open browser
if [ -z $l ]; then
    URL="http://127.0.0.1:${PORT:-7148}/25285"
    if [ -n $TERMUX_VERSION ]; then 
        termux-open $URL
    else
        xdg-open $URL
    fi
fi

# live with the server
wait "$SERVER_PID"
