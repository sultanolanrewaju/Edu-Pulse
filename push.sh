#!/bin/bash

message="Commit message"

git add .
read message
git commit -m read

sleep 1
git push  origin main