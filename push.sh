#!/bin/bash

message="Commit message"

git add .
sleep 1

echo "Commit message"
read message
git commit -m read

sleep 1
git push  origin main