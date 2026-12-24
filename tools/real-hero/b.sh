# builds the named characters, three at a time
b(){ timeout 170 /tmp/bl/bin/python make.py $1 > /tmp/h/l_$1.txt 2>&1; grep -E "Error|  File|glb .*MB|tris" /tmp/h/l_$1.txt | tail -3 | sed "s/^/$1 /"; }
cd /home/user/hero3d/mk; i=0; for n in "$@"; do b $n & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
