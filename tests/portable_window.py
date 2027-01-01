"""Exercise only the packaged ModByte Cat on a disposable Windows runner."""
import hashlib
import os
from pathlib import Path
import socket
import subprocess
import tempfile
import time

if os.getenv("MB_HOST") != "github-hosted" or os.getenv("RUNNER_OS") != "Windows":
    raise RuntimeError("Hosted Windows job required")
from pywinauto import Desktop

app = Path("packages/ModByte-Cat-Windows-x64.exe").resolve()
digest = hashlib.sha256(app.read_bytes()).hexdigest()
assert digest == "6ad9638a4bf8083d00f0e9dd96071c460b633e68b7f9d58ae83f4bb59bc3b228"
print("Portable SHA-256 verified", digest)
desk = Desktop(backend="uia")


def wait_for(query, description, timeout=20):
    start = time.monotonic()
    while time.monotonic() < start + timeout:
        result = query()
        if result:
            return result
        time.sleep(0.3)
    raise TimeoutError(description)


def run(proc, sample):
    window = desk.window(process=proc.pid, title="ModByte Cat")
    window.wait("visible", timeout=40)
    root = window.wrapper_object()

    def field(name):
        return next((e for e in root.descendants(control_type="Edit")
                     if e.element_info.automation_id == name), None)

    def button(name):
        return next((e for e in root.descendants(control_type="Button")
                     if e.element_info.automation_id == name or e.window_text() == name), None)

    def status(*options):
        return next((e.window_text() for e in root.descendants(control_type="Text")
                     if e.window_text().startswith(options)), None)

    try:
        wait_for(lambda: field("ip"), "IP input")
        with socket.socket() as server:
            server.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 8192)
            server.bind(("127.0.0.1", 0))
            server.listen(1)
            server.settimeout(12)
            for key, value in (("ip", "127.0.0.1"), ("port", str(server.getsockname()[1]))):
                edit = field(key)
                edit.set_edit_text(value)
                wait_for(lambda: field(key).get_value() == value, key + " value", 6)
                print("Confirmed", key)
            button("choose").invoke()
            picker = desk.window(process=proc.pid, class_name="#32770")
            picker.wait("visible enabled ready", timeout=15)
            def filename_control():
                fields = picker.descendants(control_type="Edit")
                return next((e for e in fields if "file name" in e.window_text().lower()
                             or e.element_info.automation_id == "1148"), None)
            try:
                namebox = wait_for(filename_control, "File name", 8)
                namebox.set_focus()
                namebox.set_edit_text(str(sample))
                wait_for(lambda: str(filename_control().get_value()) == str(sample), "File path")
                picker.child_window(auto_id="1", control_type="Button").invoke()
                picker.wait_not("visible", timeout=10)
            except Exception:
                if picker.exists():
                    print("File controls", [(e.window_text()[:25], e.element_info.automation_id) for e in
                           picker.descendants() if e.element_info.control_type in ("Edit", "Button")][:25])
                raise
            wait_for(lambda: button("send") and button("send").is_enabled(), "File selection")
            button("send").invoke()
            with server.accept()[0]:
                print("Loopback accepted, holding reads")
                note = wait_for(lambda: status("No progress for 15 seconds", "15 saniye boyunca"), "Idle message", 42)
                print("PASS", note)
            assert button("send").is_enabled()
            button("send").invoke()
            with server.accept()[0] as conn:
                conn.settimeout(12)
                received = hashlib.sha256()
                while block := conn.recv(65536):
                    received.update(block)
            assert received.digest() == hashlib.sha256(sample.read_bytes()).digest()
            wait_for(lambda: status("File sent to the console", "Dosya konsola gönderildi"), "Manual retry")
            print("PASS manual retry with SHA-256")
    except Exception as exc:
        print("App controls", [(e.element_info.control_type, e.element_info.automation_id, e.window_text()[:45])
                               for e in root.descendants() if e.element_info.control_type in ("Text","Button","Edit")][:48])
        import traceback
        traceback.print_exc(limit=3)
        print("Transfer failed", type(exc).__name__, str(exc)[:240])
        transfer_ok = False
    else:
        transfer_ok = True

    # Check only the app's own controls and the expected destination in a browser address bar.
    def destination(expected):
        for w in desk.windows(class_name="Chrome_WidgetWin_1", visible_only=True):
            if w.process_id() == proc.pid:
                continue
            for bar in w.descendants(control_type="Edit"):
                if expected in str(bar.get_value()).lower():
                    return True
        return False

    edge = Path(os.environ["ProgramFiles(x86)"]) / "Microsoft/Edge/Application/msedge.exe"
    if edge.is_file():
        subprocess.Popen([str(edge), "--no-first-run", "--no-default-browser-check", "about:blank"])
        time.sleep(4)
    seen = 0
    for name, path in [("YouTube","youtube.com/@modbayt"), ("Telegram","t.me/modbytelab"), ("X","x.com/modbayt")]:
        wait_for(lambda: button(name), name).invoke()
        try:
            wait_for(lambda: destination(path), name, 12)
            print("PASS browser destination", path)
            seen += 1
        except TimeoutError:
            for w in desk.windows(class_name="Chrome_WidgetWin_1", visible_only=True):
                if w.process_id() != proc.pid:
                    print("Browser", w.window_text()[:50], [e.window_text()[:24] for e in w.descendants(control_type="Edit")][:4])
            failed = status("Could not open this link", "Bağlantı açılamadı")
            print(name, "OS error" if failed else "Destination not observed")
    assert transfer_ok and seen == 3, (transfer_ok, seen)


with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    sample = Path(tmp) / "ModByte test.bin"
    sample.write_bytes(os.urandom(16 * 1024 * 1024))
    child = subprocess.Popen([str(app)], env={
        **os.environ,
        "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS": "--force-renderer-accessibility",
        "WEBVIEW2_USER_DATA_FOLDER": str(Path(os.environ["RUNNER_TEMP"]) / "ModByteWebView"),
    })
    try:
        run(child, sample)
    finally:
        child.terminate()
        child.wait(timeout=10)
        time.sleep(2)
