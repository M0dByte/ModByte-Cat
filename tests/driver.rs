#![allow(dead_code)]
#[path = "../src-tauri/src/transfer.rs"]
mod transfer;
use std::{
    env,
    fs::File,
    path::Path,
    sync::atomic::{AtomicBool, Ordering},
};
use transfer::*;
fn run() -> Outcome<()> {
    let args: Vec<_> = env::args().collect();
    let selected = select(Path::new(&args[1]))?;
    let input = selected.reader(false)?;
    let stop = AtomicBool::new(false);
    if args[2] == "pipe" {
        return pump(
            input,
            std::io::stdout().lock(),
            selected.size,
            &stop,
            IDLE,
            |_| {},
        );
    }
    if args[2] == "copy" {
        let out = File::create(&args[3]).unwrap();
        return pump(input, out, selected.size, &stop, IDLE, |_| {});
    }
    let addr = target("127.0.0.1", args[2].parse().unwrap())?;
    let reply = transmit(input, selected.size, addr, &stop, |n| {
        if n >= 65536 && args.get(3).is_some_and(|s| s == "cancel") {
            stop.store(true, Ordering::Release)
        }
    })?;
    println!("ok {reply}");
    Ok(())
}
fn main() {
    if let Err(Failure(k, n)) = run() {
        println!("{k} {n}");
        std::process::exit(2)
    }
}
