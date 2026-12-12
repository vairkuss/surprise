#!/usr/bin/env bash

# move to project directory
SOURCE="${BASH_SOURCE[0]}"
while [ -L "$SOURCE" ]; do
    DIR="$( cd -P -- "$( dirname -- "$SOURCE" )" && pwd )"
    SOURCE="$( readlink -- "$SOURCE" )"
    [[ "$SOURCE" != /* ]] && SOURCE="$DIR/$SOURCE"
done
cd -- "$( dirname -- "$SOURCE" )/.res" || exit 1


print_help() {
sed -E 's/\*\*SURPRISE\*\*/\nSURPRISE/
            s/^\*|- /\t/g
            s/&emsp;/  /g
            s/<[^>]*>|\*|#+ //g' ../README.md
    exit 0
}

# process arguments
PORT=7148
while getopts ":hlp:" opt; do 
    case $opt in
        h) print_help;;
        l) l=true ;;
        p) PORT=$OPTARG ;;
    esac
done

# start server
node "./server/server.js" "localhost" $PORT &
SERVER_PID=$!

# kill server on exit
trap 'kill "$SERVER_PID" 2>/dev/null; wait "$SERVER_PID"' EXIT

# open browser
if [ -z $l ]; then
    URL="http://127.0.0.1:$PORT/25285"
    if [[ "$OSTYPE" == "linux-gnu" ]]; then
        xdg-open $URL
    elif [[ "$OSTYPE" == "msys" ]]; then
        start $URL
    elif [[ "$OSTYPE" == "linux-android" ]] && [ -v "$TERMUX_VERSION" ]; then
        termux-open $URL
    fi
fi

# live with the server
wait "$SERVER_PID"
