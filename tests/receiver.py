"""Single-use test receiver. Accepts one localhost stream. Never executes data."""
import argparse
import socket
import struct
from pathlib import Path


def listener():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.settimeout(10)
    server.bind(("127.0.0.1", 0))
    server.listen(1)
    return server


def receive(server, dest, reset=False):
    with server.accept()[0] as peer, dest.open("xb") as output:
        peer.settimeout(20)
        while chunk := peer.recv(65536):
            output.write(chunk)
            if reset:
                fmt = 'hh' if hasattr(socket, 'SIO_RCVALL') else 'ii'
                peer.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack(fmt, 1, 0))
                break


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new output file")
    args = parser.parse_args()
    with listener() as sock:
        sock.settimeout(120)
        print("127.0.0.1", sock.getsockname()[1], flush=True)
        receive(sock, args.output)
