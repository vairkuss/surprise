#!/usr/bin/env bash

find_line()
{
    grep -nFx "$1" ~/.bashrc | cut -d: -f1
}

START=$(( $( find_line "# 714825285:surprise" ) - 1 ))
END=$(( $( find_line "# 582528417:surprise" ) + 1 ))
(( START < 0 )) && echo "was already absent" && exit 1

echo -e "Lines to be removed:\n"
nl ~/.bashrc | sed -n -- "${START},${END}p"
read -rp "Proceed? [Y/n] " answ
echo $answ
#sed -ni '${START},${END}d' ~/.bashrc
