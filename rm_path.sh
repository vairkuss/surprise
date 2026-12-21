#!/usr/bin/env bash

# get project root
root="$(dirname -- "$(realpath -- "${BASH_SOURCE[0]}")")"
file="$HOME/.bashrc"
mrk=$(grep -nEm1 '^[[:blank:]]*# 714825285:surprise$' "$file" | cut -d: -f1)
cmd=$(grep -nF -- "$root" "$file" | cut -d: -f1)

[[ -z $cmd ]] && echo "Nothing to remove" && exit 1

start=$cmd
[[ -n $mrk ]] && start=$((mrk > cmd ? cmd : mrk))

echo "These lines will be removed:"
if [[ -n $mrk ]]; then
    (( mrk > 1 )) && [[ -z $(sed -n "$((mrk - 1))p" "$file") ]] &&
        nl -ba "$file" | sed -n "$((mrk - 1))p"
    nl -ba "$file" | sed -n "${mrk}p"
fi
nl -ba "$file" | sed -n "${cmd}p"

read -rp "Proceed? [Y/n] " answ
[[ -n $answ && ! $answ =~ ^[Yy]$ ]] && { echo "Cancelled"; exit 0; }

if [[ -n $mrk ]]; then
    (( mrk > 1 )) && [[ -z $(sed -n "$((mrk - 1))p" "$file") ]] &&
        mrk=$((mrk - 1))
    sed -i "${cmd}d;${mrk}d" "$file"
else
    sed -i "${cmd}d" "$file"
fi

echo "Removed"
