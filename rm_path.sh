#!/usr/bin/env bash

# get project root
root="$(dirname -- "$(realpath -- "${BASH_SOURCE[0]}")")"
file="$HOME/.bashrc"
marker=$(grep -nEm1 '^[[:blank:]]*# 714825285:surprise$' "$file" | cut -d: -f1)
command=$(grep -nFx -- "$root" "$file" | cut -d: -f1)

[[ -z $command ]] && echo "Nothing to remove" && exit 1

start=$command
[[ -n $marker ]] && start=$((marker > command ? command : marker))

echo "These lines will be removed:"
nl -ba "$file" | sed -n "${command}p"
if [[ -n $marker ]]; then
    (( marker > 1 )) && [[ -z $(sed -n "$((marker - 1))p" "$file") ]] &&
        nl -ba "$file" | sed -n "$((marker - 1))p"
    nl -ba "$file" | sed -n "${marker}p"
fi

read -rp "Proceed? [Y/n] " answ
[[ -n $answ && ! $answ =~ ^[Yy]$ ]] && { echo "Cancelled"; exit 0; }

if [[ -n $marker ]]; then
    (( marker > 1 )) && [[ -z $(sed -n "$((marker - 1))p" "$file") ]] &&
        marker=$((marker - 1))
    sed -i "${command}d;${marker}d" "$file"
else
    sed -i "${command}d" "$file"
fi

echo "Deleted"
