"""Offline Rust tests, SHA-256 checks, optional independent loopback tests."""
import hashlib
import os
import socket
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from receiver import listener, receive

ROOT = Path(__file__).resolve().parents[1]


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def compile_rs(output, *args):
    subprocess.run(["rustc", "--edition=2021", *args, "-o", output], cwd=ROOT, check=True)


def check_tcp(driver, source, output, mode="normal"):
    with listener() as server, ThreadPoolExecutor(1) as pool:
        task = pool.submit(receive, server, output, mode == "reset")
        result = subprocess.run([driver, source, str(server.getsockname()[1]), mode],
                                capture_output=True, text=True, timeout=25)
        task.result(timeout=20)
        expected = {"cancel": "stopped", "normal": "ok", "reset": "broken"}[mode]
        assert result.stdout.split()[0] == expected, (result.stdout, result.stderr)
        if mode == "normal":
            assert sha(output) == sha(source)
        else:
            assert 0 < int(result.stdout.split()[1]) < source.stat().st_size
        print("TCP", mode, source.stat().st_size, result.stdout.strip(), flush=True)


def check_stall(driver, source):
    # Accept the connection but leave the receive buffer full throughout the test.
    with listener() as server:
        server.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 8192)
        with subprocess.Popen([driver, source, str(server.getsockname()[1])],
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True) as proc:
            try:
                start = time.monotonic()
                with server.accept()[0]:
                    out, err = proc.communicate(timeout=35)
                elapsed = time.monotonic() - start
            finally:
                if proc.poll() is None:
                    proc.kill()
                    proc.communicate()
        assert proc.returncode == 2 and out.startswith("stalled "), (out, err)
        assert 0 < int(out.split()[1]) < source.stat().st_size, out
        assert elapsed >= 15, elapsed
        print(f"TCP stalled after {elapsed:.2f}s, partial write confirmed", flush=True)


def run(d):
    ext = ".exe" if os.name == "nt" else ""
    tests, driver = d / ("units" + ext), d / ("driver" + ext)
    compile_rs(tests, "--test", "src-tauri/src/transfer.rs")
    subprocess.run([tests], check=True)
    compile_rs(driver, "tests/driver.rs")
    sources = []
    for n in [1, 1_048_576, 104_857_600]:
        src = d / f"Örnek Şğ İı {n}.bin"
        dest = d / f"copy-{n}"
        with src.open("wb") as f:
            for pos in range(0, n, 1024*1024):
                f.write(os.urandom(min(1024*1024, n-pos)))
        subprocess.run([driver, src, "copy", dest], check=True)
        expected = sha(src)
        assert expected == sha(dest)
        print("File pump SHA-256", n, expected, flush=True)
        dest.unlink()
        # A real OS pipe also exercises an independent file sink without binding a port.
        with subprocess.Popen([driver, src, "pipe"], stdout=subprocess.PIPE) as sender:
            with dest.open("xb") as received:
                while part := sender.stdout.read(32768):
                    received.write(part)
            assert sender.wait(timeout=5) == 0
        assert dest.stat().st_size == n and sha(dest) == expected
        print("Pipe SHA-256", n, "OK", flush=True)
        sources.append(src)
        dest.unlink()
    if "--offline" in sys.argv:
        return
    for i, src in enumerate(sources):
        check_tcp(driver, src, d / f"received-{i}")
    with listener() as server:
        closed = server.getsockname()[1]
    res = subprocess.run([driver, sources[0], str(closed)], capture_output=True, text=True, timeout=8)
    assert res.stdout.startswith("refused "), res.stdout
    print("TCP refused OK")
    for mode in ("reset", "cancel"):
        check_tcp(driver, sources[-1], d / mode, mode)
        check_tcp(driver, sources[0], d / ("retry-" + mode))
    check_stall(driver, sources[-1])
    check_tcp(driver, sources[0], d / "retry-stall")


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        run(Path(folder))
