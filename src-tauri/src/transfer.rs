// One user-selected local file, one explicit connection. No discovery or retry.
use std::{
    fs::{metadata, File},
    io::{self, Read, Seek, Write},
    net::{Ipv4Addr, Shutdown, SocketAddr, TcpStream},
    path::Path,
    sync::atomic::{AtomicBool, Ordering},
    thread,
    time::{Duration, Instant},
};

pub const CONNECT: Duration = Duration::from_secs(5);
pub const IDLE: Duration = Duration::from_secs(15);
const REPLY: Duration = Duration::from_secs(2);
const POLL: Duration = Duration::from_millis(8);
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Failure(pub &'static str, pub u64);
pub type Outcome<T> = Result<T, Failure>;
pub struct Selection {
    pub name: String,
    pub size: u64,
    pub suspicious: bool,
    handle: File,
    modified: Option<std::time::SystemTime>,
}

fn signature(f: &mut File, name: &str, size: u64) -> io::Result<bool> {
    f.rewind()?;
    if !name.to_ascii_lowercase().ends_with(".elf") {
        return Ok(false);
    }
    let mut head = [0u8; 4];
    let bad = size < 4 || {
        f.read_exact(&mut head)?;
        head != *b"\x7fELF"
    };
    f.rewind()?;
    Ok(bad)
}
pub fn select(path: &Path) -> Outcome<Selection> {
    let name = path
        .file_name()
        .and_then(|s| s.to_str())
        .ok_or(Failure("badFile", 0))?;
    if !matches!(
        path.extension()
            .and_then(|s| s.to_str())
            .map(str::to_ascii_lowercase)
            .as_deref(),
        Some("elf" | "bin")
    ) || name.chars().any(|c| c.is_control() || c == '\\')
    {
        return Err(Failure("badFile", 0));
    }
    let fail = |_| Failure("readError", 0);
    if !metadata(path).map_err(fail)?.is_file() {
        return Err(Failure("badFile", 0));
    }
    let mut handle = File::open(path).map_err(fail)?;
    let meta = handle.metadata().map_err(fail)?;
    if !meta.is_file() {
        return Err(Failure("badFile", 0));
    }
    let size = meta.len();
    if size == 0 {
        return Err(Failure("zero", 0));
    }
    let suspicious = signature(&mut handle, name, size).map_err(fail)?;
    Ok(Selection {
        name: name.to_owned(),
        size,
        suspicious,
        handle,
        modified: meta.modified().ok(),
    })
}
impl Selection {
    pub fn reader(&self, confirmed: bool) -> Outcome<File> {
        let fail = |_| Failure("readError", 0);
        let mut f = self.handle.try_clone().map_err(fail)?;
        let m = f.metadata().map_err(fail)?;
        if m.len() != self.size || m.modified().ok() != self.modified {
            return Err(Failure("changed", 0));
        }
        if signature(&mut f, &self.name, self.size).map_err(fail)? && !confirmed {
            return Err(Failure("confirm", 0));
        }
        Ok(f)
    }
}
pub fn target(ip: &str, port: u16) -> Outcome<SocketAddr> {
    let addr = ip.parse::<Ipv4Addr>().map_err(|_| Failure("badIP", 0))?;
    if !(addr.is_private() || addr.is_link_local() || addr.is_loopback()) {
        return Err(Failure("local", 0));
    }
    if port == 0 {
        return Err(Failure("badPort", 0));
    }
    Ok(SocketAddr::from((addr, port)))
}
fn cancelled(flag: &AtomicBool, sent: u64) -> Outcome<()> {
    if flag.load(Ordering::Acquire) {
        Err(Failure("stopped", sent))
    } else {
        Ok(())
    }
}
fn classify(e: io::Error) -> Failure {
    use io::ErrorKind::*;
    let code = match e.kind() {
        ConnectionRefused => "refused",
        TimedOut | WouldBlock => "timeout",
        PermissionDenied | HostUnreachable | NetworkUnreachable if cfg!(target_os = "macos") => {
            "permission"
        }
        HostUnreachable | NetworkUnreachable => "timeout",
        _ => "network",
    };
    Failure(code, 0)
}
pub fn pump(
    mut src: impl Read,
    mut dest: impl Write,
    total: u64,
    stop: &AtomicBool,
    idle: Duration,
    mut progress: impl FnMut(u64),
) -> Outcome<()> {
    let mut buf = [0u8; 65536];
    let mut sent = 0;
    let mut last = Instant::now();
    progress(0);
    while sent < total {
        cancelled(stop, sent)?;
        let count = (total - sent).min(buf.len() as u64) as usize;
        let n = match src.read(&mut buf[..count]) {
            Ok(0) => return Err(Failure("readError", sent)),
            Ok(n) => n,
            Err(e) if e.kind() == io::ErrorKind::Interrupted => continue,
            Err(_) => return Err(Failure("readError", sent)),
        };
        let mut pending = &buf[..n];
        while !pending.is_empty() {
            cancelled(stop, sent)?;
            if last.elapsed() >= idle {
                return Err(Failure("stalled", sent));
            }
            match dest.write(pending) {
                Ok(0) => return Err(Failure("broken", sent)),
                Ok(written) => {
                    sent += written as u64;
                    pending = &pending[written..];
                    last = Instant::now();
                    progress(sent)
                }
                Err(e) if e.kind() == io::ErrorKind::Interrupted => continue,
                Err(e)
                    if matches!(
                        e.kind(),
                        io::ErrorKind::WouldBlock | io::ErrorKind::TimedOut
                    ) =>
                {
                    thread::sleep(POLL)
                }
                Err(_) => return Err(Failure("broken", sent)),
            }
        }
    }
    cancelled(stop, sent)
}
// Read only a reply already under way, bounded in both time and memory.
fn receive(mut stream: impl Read, stop: &AtomicBool) -> String {
    let start = Instant::now();
    let mut data = Vec::new();
    let mut bytes = [0; 512];
    while start.elapsed() < REPLY && data.len() < 4096 && !stop.load(Ordering::Acquire) {
        match stream.read(&mut bytes) {
            Ok(0) => break,
            Ok(n) => {
                data.extend_from_slice(&bytes[..n]);
                if data.contains(&b'\n') {
                    break;
                }
            }
            Err(e) if e.kind() == io::ErrorKind::WouldBlock && !data.is_empty() => {
                thread::sleep(POLL)
            }
            Err(e) if e.kind() == io::ErrorKind::Interrupted => continue,
            Err(_) => break,
        }
    }
    String::from_utf8_lossy(&data)
        .chars()
        .filter(|c| !c.is_control() || *c == '\n')
        .take(4096)
        .collect::<String>()
        .trim()
        .to_owned()
}
fn connect_once<T>(
    addr: SocketAddr,
    stop: &AtomicBool,
    dial: impl FnOnce(&SocketAddr, Duration) -> io::Result<T>,
) -> Outcome<T> {
    cancelled(stop, 0)?;
    let result = dial(&addr, CONNECT);
    cancelled(stop, 0)?;
    result.map_err(classify)
}
pub fn transmit(
    input: File,
    size: u64,
    addr: SocketAddr,
    stop: &AtomicBool,
    progress: impl FnMut(u64),
) -> Outcome<String> {
    let mut stream = connect_once(addr, stop, TcpStream::connect_timeout)?;
    stream.set_nonblocking(true).map_err(classify)?;
    pump(input, &mut stream, size, stop, IDLE, progress)?;
    stream
        .shutdown(Shutdown::Write)
        .map_err(|_| Failure("broken", size))?;
    let text = receive(&mut stream, stop);
    Ok(text)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::{Cursor, Error, ErrorKind};
    #[test]
    fn timeout_uses_one_attempt_and_allows_manual_retry() {
        let flag = AtomicBool::new(false);
        let addr = target("127.0.0.1", 1).unwrap();
        let mut calls = 0;
        let failed = connect_once(addr, &flag, |to, deadline| {
            calls += 1;
            assert_eq!(*to, addr);
            assert_eq!(deadline, Duration::from_secs(5));
            Err::<(), _>(ErrorKind::TimedOut.into())
        });
        assert_eq!(failed, Err(Failure("timeout", 0)));
        assert_eq!(calls, 1);
        let retry = connect_once(addr, &flag, |_, _| {
            calls += 1;
            Ok(())
        });
        assert_eq!(retry, Ok(()));
        assert_eq!(calls, 2);
        flag.store(true, Ordering::Release);
        let cancelled = connect_once::<()>(addr, &flag, |_, _| panic!("unexpected connection"));
        assert_eq!(cancelled, Err(Failure("stopped", 0)));
    }
    #[test]
    fn changed_file_is_rejected_before_transfer() {
        let file = std::env::temp_dir().join(format!("mb-{}-changed.bin", std::process::id()));
        std::fs::write(&file, b"first").unwrap();
        let selected = select(&file).unwrap();
        std::fs::write(&file, b"other-sized").unwrap();
        assert_eq!(selected.reader(true).err(), Some(Failure("changed", 0)));
        drop(selected);
        std::fs::remove_file(file).unwrap();
    }
    #[test]
    fn targets() {
        for v in [
            "::1",
            "8.8.8.8",
            "192.168.1.999",
            "1",
            "255.255.255.255",
            "192.168.01.1",
            "0.0.0.0",
            "224.0.0.1",
            "172.32.0.1",
        ] {
            assert!(target(v, 1).is_err())
        }
        for v in [
            "192.168.1.1",
            "10.1.2.3",
            "172.31.4.5",
            "127.0.0.1",
            "169.254.1.2",
        ] {
            assert!(target(v, 65535).is_ok());
            assert!(target(v, 0).is_err())
        }
    }
    #[test]
    fn errors() {
        for (k, c) in [
            (ErrorKind::ConnectionRefused, "refused"),
            (ErrorKind::TimedOut, "timeout"),
            (ErrorKind::WouldBlock, "timeout"),
            (ErrorKind::Other, "network"),
        ] {
            assert_eq!(classify(Error::from(k)).0, c)
        }
        assert_eq!(CONNECT.as_secs(), 5);
        assert_eq!(IDLE.as_secs(), 15);
        #[cfg(target_os = "macos")]
        assert_eq!(
            classify(Error::from(ErrorKind::HostUnreachable)).0,
            "permission"
        );
    }
    struct Sink(usize, ErrorKind);
    impl Write for Sink {
        fn write(&mut self, b: &[u8]) -> io::Result<usize> {
            if self.0 == 0 {
                return Err(self.1.into());
            }
            let n = self.0.min(b.len());
            self.0 -= n;
            Ok(n)
        }
        fn flush(&mut self) -> io::Result<()> {
            Ok(())
        }
    }
    #[test]
    fn partial_stall_cancel_retry() {
        let data = vec![7; 131072];
        let stop = AtomicBool::new(false);
        for (k, expected) in [
            (ErrorKind::BrokenPipe, "broken"),
            (ErrorKind::WouldBlock, "stalled"),
        ] {
            assert_eq!(
                pump(
                    &data[..],
                    Sink(4123, k),
                    data.len() as u64,
                    &stop,
                    Duration::from_millis(40),
                    |_| {}
                ),
                Err(Failure(expected, 4123))
            );
        }
        assert_eq!(
            pump(&data[..], io::sink(), data.len() as u64, &stop, IDLE, |n| {
                if n > 0 {
                    stop.store(true, Ordering::Release)
                }
            }),
            Err(Failure("stopped", 65536))
        );
        stop.store(false, Ordering::Release);
        let mut dest = Vec::new();
        pump(&data[..], &mut dest, data.len() as u64, &stop, IDLE, |_| {}).unwrap();
        assert_eq!(dest, data);
        assert_eq!(
            pump(&b"x"[..], io::sink(), 2, &stop, IDLE, |_| {}),
            Err(Failure("readError", 1))
        );
    }
    #[test]
    fn reply() {
        assert_eq!(
            receive(Cursor::new(b"ok\x00\r\n"), &AtomicBool::new(false)),
            "ok"
        );
        assert_eq!(receive(io::empty(), &AtomicBool::new(false)), "")
    }
    #[test]
    fn selection() {
        let dir = std::env::temp_dir().join(format!("mbcat-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let p = dir.join("Türkçe örnek.ELF");
        for (bytes, suspect) in [
            (&b"\x7fELFabc"[..], false),
            (&b"x"[..], true),
            (&b"test"[..], true),
        ] {
            std::fs::write(&p, bytes).unwrap();
            let f = select(&p).unwrap();
            assert_eq!(f.suspicious, suspect);
            assert_eq!(f.reader(false).is_err(), suspect);
            let mut v = vec![];
            f.reader(true).unwrap().read_to_end(&mut v).unwrap();
            assert_eq!(bytes, v)
        }
        std::fs::write(&p, []).unwrap();
        assert_eq!(select(&p).err(), Some(Failure("zero", 0)));
        assert_eq!(
            select(&dir.join("wrong.txt")).err(),
            Some(Failure("badFile", 0))
        );
        std::fs::remove_dir_all(dir).unwrap();
    }
}
