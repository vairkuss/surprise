#!/usr/bin/env bash

START=$(($( grep -nF "# 714825285:surprise" ~/.bashrc ) - 1))
END=$(($( grep -nF "# 582528417:surprise" ~/.bashrc ) + 1))
sed -i "${START},${END}d" ~/.bashrc
