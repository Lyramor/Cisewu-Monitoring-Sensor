from alpine

run apk update
run apk add openssh uv bash runuser
run apk add vim

run adduser gadm -s /bin/bash -D
run echo gadm:h4rdT0bre4k | chpasswd

