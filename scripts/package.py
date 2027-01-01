"""Run on the corresponding GitHub-hosted runner. Do not use a personal identity."""
from pathlib import Path
from hashlib import file_digest
import os
import getpass
import struct
import shutil
import subprocess
import sys
import plistlib
import time

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "packages"
WIN = sys.platform == "win32"


def run(*args, **kwargs):
    subprocess.run(args, check=True, cwd=ROOT, **kwargs)


def sanitize_build():
    paths = [ROOT, Path.home(), Path(os.environ.get("CARGO_HOME", Path.home()/".cargo")),
             Path(os.environ.get("RUSTUP_HOME", Path.home()/".rustup"))]
    for env in ("GITHUB_WORKSPACE", "RUNNER_TEMP", "RUNNER_TOOL_CACHE"):
        if env in os.environ:
            paths.append(Path(os.environ[env]))
    flags = ["-Cdebuginfo=0"]
    if WIN:
        flags.append("-Clink-arg=/PDBALTPATH:%_PDB%")
    for p in sorted({str(v) for v in paths}, key=len):
        for spelling in sorted({p, p.replace(chr(92), "/")}):
            flags.append("--remap-path-prefix="+spelling+"=.")
    os.environ["CARGO_ENCODED_RUSTFLAGS"] = "\x1f".join(flags)
    os.environ.pop("RUSTFLAGS", None)
    for key in list(os.environ):
        if key.startswith(("APPLE_", "TAURI_SIGNING_")):
            os.environ.pop(key)
    os.environ["CARGO_PROFILE_RELEASE_DEBUG"]="0"
    os.environ["CARGO_PROFILE_RELEASE_STRIP"]="true"
    os.environ["MACOSX_DEPLOYMENT_TARGET"]="13.0"


def audit(path):
    binary = path.read_bytes().lower()
    # Scan both the executable and the distributable; do not log matching values.
    tokens = {str(Path.home()), str(ROOT), "/Users/", "/home/", "C:\\Users\\", "D:\\a\\"}
    user = getpass.getuser()
    if user.lower() not in {"runner", "runneradmin", "administrator", "root"} and len(user)>=4:
        tokens.add(user)
    else:
        tokens.update({"/"+user+"/", "\\"+user+"\\"})
    for token in tokens:
        for enc in ("utf-8", "utf-16-le"):
            if token.lower().encode(enc) in binary:
                raise RuntimeError("Build path or user string in "+path.name)
    print("Privacy check passed:", path.name)


def one(folder, pattern):
    result=list(folder.glob(pattern))
    if len(result)!=1:
        raise RuntimeError("Expected one file matching "+pattern)
    return result[0]


def publish(src, name):
    audit(src)
    shutil.copyfile(src, OUTPUT/name)


def build():
    if not WIN and sys.platform != "darwin":
        raise SystemExit("Use Windows x64 or macOS")
    if os.environ.get("GITHUB_ACTIONS")!="true":
        raise SystemExit("Distribution packages are produced in GitHub Actions only.")
    sanitize_build()
    OUTPUT.mkdir(exist_ok=False)
    target = "x86_64-pc-windows-msvc" if WIN else "universal-apple-darwin"
    for attempt in range(3):
        try:
            run("npm.cmd" if WIN else "npm", "run", "tauri", "--", "build",
                "--target", target, "--bundles", "nsis" if WIN else "app")
            break
        except subprocess.CalledProcessError:
            # A transient NSIS download failure can occur after the EXE is built.
            if not WIN or attempt == 2:
                raise
            time.sleep(15 * (attempt + 1))
    release=ROOT/"src-tauri"/"target"/target/"release"
    if WIN:
        exe=release/"modbyte-cat.exe"
        if not exe.is_file():
            exe=one(release,"*.exe")
        pe = exe.read_bytes()
        offset = struct.unpack_from("<I", pe, 60)[0]
        if pe[:2] != b"MZ" or pe[offset:offset+6] != b"PE\0\0\x64\x86":
            raise RuntimeError("x64 PE expected")
        publish(exe,"ModByte-Cat-Windows-x64.exe")
        publish(one(release/"bundle"/"nsis","*.exe"),"ModByte-Cat-Setup-x64.exe")
    else:
        app=one(release/"bundle"/"macos","*.app")
        with (app/"Contents"/"Info.plist").open("rb") as f:
            info=plistlib.load(f)
        assert info["CFBundleIdentifier"]=="com.modbyte.cat" and info["NSLocalNetworkUsageDescription"]
        binary=app/"Contents"/"MacOS"/info["CFBundleExecutable"]
        archs = subprocess.check_output(["lipo", "-archs", binary], text=True).split()
        if set(archs) != {"x86_64", "arm64"}:
            raise RuntimeError("Expected a universal Intel and Apple Silicon executable")
        print("Verified architectures:", *archs)
        run("codesign","--verify","--strict","--deep",app)
        signature=subprocess.run(["codesign","-dv","--verbose=4",app],capture_output=True,text=True,check=True)
        assert "Signature=adhoc" in signature.stderr
        audit(binary)
        from mac_dmg import create_image
        image = release / "bundle" / "dmg" / "ModByte-Cat-macOS-universal.dmg"
        create_image(app, image, audit)
        publish(image,"ModByte-Cat-macOS-universal.dmg")
    with (OUTPUT/"SHA256SUMS.txt").open("w",encoding="ascii",newline="\n") as manifest:
        for path in sorted(OUTPUT.iterdir()):
            if path.suffix in {".exe",".dmg"}:
                with path.open("rb") as f:
                    manifest.write(file_digest(f,"sha256").hexdigest()+"  "+path.name+"\n")


if __name__=="__main__":
    build()
