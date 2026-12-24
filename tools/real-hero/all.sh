# builds many at once, four at a time, and copies them into the game
cd /home/user/hero3d/mk; one(){ OMP_NUM_THREADS=1 timeout 600 /tmp/bl/bin/python make.py $1 --pic > /tmp/h/l_$1.txt 2>&1; grep -E "Error|glb .*MB" /tmp/h/l_$1.txt | tail -1 | sed "s/^/$1 /"; [ -f /tmp/h/$1/$1.glb ] && cp /tmp/h/$1/$1.glb /home/user/The-Atlas/assets/real/; }
export -f one; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'; echo ALLDONE
