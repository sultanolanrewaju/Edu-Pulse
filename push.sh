#!/bin/bash

git add .
read"Commit message"
git commit -m read

sleep 1
git push  origin main