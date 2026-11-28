//! File moves and zip extraction. Every operation is idempotent so a half-finished setup
//! can simply be re-run.

use std::fs;
use std::io::{Read, Seek};
use std::path::{Component, Path, PathBuf};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MoveOutcome {
    Moved,
    /// Cross-drive move: copied, size-verified, source deleted.
    Copied,
    /// Source gone and destination present: an earlier run already did it.
    AlreadyDone,
    /// Neither source nor destination exists.
    Missing,
}

const ERROR_NOT_SAME_DEVICE: i32 = 17;

pub fn move_file(src: &Path, dst: &Path) -> Result<MoveOutcome, String> {
    let src_meta = fs::metadata(src).ok();
    let dst_meta = fs::metadata(dst).ok();
    match (src_meta, dst_meta) {
        (None, Some(_)) => return Ok(MoveOutcome::AlreadyDone),
        (None, None) => return Ok(MoveOutcome::Missing),
        (Some(s), Some(d)) => {
            // An interrupted copy-verify-delete leaves both. Same size: finish by deleting the source.
            if s.len() == d.len() {
                fs::remove_file(src).map_err(|e| format!("Could not remove {}: {e}", src.display()))?;
                return Ok(MoveOutcome::AlreadyDone);
            }
            return Err(format!(
                "{} already exists with a different size ({} vs {} bytes); not overwriting",
                dst.display(),
                d.len(),
                s.len()
            ));
        }
        (Some(_), None) => {}
    }
    if let Some(parent) = dst.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Could not create {}: {e}", parent.display()))?;
    }
    match fs::rename(src, dst) {
        Ok(()) => Ok(MoveOutcome::Moved),
        Err(e) if e.raw_os_error() == Some(ERROR_NOT_SAME_DEVICE) => {
            let expected = fs::metadata(src).map_err(|e| e.to_string())?.len();
            let copied = fs::copy(src, dst).map_err(|e| format!("Copy to {} failed: {e}", dst.display()))?;
            if copied != expected {
                let _ = fs::remove_file(dst);
                return Err(format!("Copy of {} was incomplete ({copied} of {expected} bytes)", src.display()));
            }
            fs::remove_file(src).map_err(|e| format!("Copied, but could not remove {}: {e}", src.display()))?;
            Ok(MoveOutcome::Copied)
        }
        Err(e) => Err(format!("Could not move {} to {}: {e}", src.display(), dst.display())),
    }
}

pub fn dir_nonempty(p: &Path) -> bool {
    fs::read_dir(p).map(|mut it| it.next().is_some()).unwrap_or(false)
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct ExtractReport {
    pub files: usize,
    pub skipped_junk: usize,
    /// Name of the single top-level folder that was flattened away, if any.
    pub flattened: Option<String>,
}

fn is_junk(rel: &Path) -> bool {
    rel.components().any(|c| match c {
        Component::Normal(n) => {
            let n = n.to_string_lossy();
            n == "__MACOSX" || n == ".DS_Store" || n.eq_ignore_ascii_case("Thumbs.db") || n.starts_with("._")
        }
        _ => false,
    })
}

const VIDEO_EXT: &[&str] = &["mp4", "mkv", "webm", "mov", "avi", "m4v"];

pub fn has_ext(p: &Path, exts: &[&str]) -> bool {
    p.extension()
        .map(|e| exts.iter().any(|x| e.to_string_lossy().eq_ignore_ascii_case(x)))
        .unwrap_or(false)
}

pub fn extract_zip(zip_path: &Path, dest: &Path) -> Result<ExtractReport, String> {
    let f = fs::File::open(zip_path).map_err(|e| format!("Could not open {}: {e}", zip_path.display()))?;
    extract_zip_reader(f, dest)
}

/// Extract into `dest` (which must not exist or be empty).
/// - Rejects the whole archive if any entry escapes the target (zip-slip) or holds videos.
/// - Strips `__MACOSX/`, `.DS_Store`, `Thumbs.db` and AppleDouble `._*` files.
/// - If everything sits in one top-level folder, that folder is flattened into `dest`.
/// - Writes to `<dest>.partial` first and renames at the end, so an interrupted
///   extraction never looks finished.
pub fn extract_zip_reader<R: Read + Seek>(reader: R, dest: &Path) -> Result<ExtractReport, String> {
    let mut ar = zip::ZipArchive::new(reader).map_err(|e| format!("Not a valid zip: {e}"))?;

    let mut entries: Vec<(usize, PathBuf, bool)> = Vec::new();
    let mut report = ExtractReport::default();
    for i in 0..ar.len() {
        let f = ar.by_index(i).map_err(|e| format!("Bad zip entry #{i}: {e}"))?;
        let rel = f
            .enclosed_name()
            .ok_or_else(|| format!("Refusing zip: entry {:?} would escape the target folder", f.name()))?;
        if is_junk(&rel) {
            report.skipped_junk += 1;
            continue;
        }
        if has_ext(&rel, VIDEO_EXT) {
            return Err(format!("Refusing zip: it contains videos ({})", rel.display()));
        }
        if rel.as_os_str().is_empty() {
            continue;
        }
        entries.push((i, rel, f.is_dir()));
    }

    // Single top-level folder? Every entry must live under the same first component,
    // and at least one entry must be inside it (not the folder itself only).
    let first = |p: &Path| p.components().next().map(|c| c.as_os_str().to_owned());
    let root = entries.first().and_then(|(_, p, _)| first(p));
    let flatten = root.as_ref().filter(|r| {
        entries.iter().all(|(_, p, is_dir)| {
            first(p).as_ref() == Some(*r) && (p.components().count() > 1 || *is_dir)
        }) && entries.iter().any(|(_, p, _)| p.components().count() > 1)
    });
    let strip: Option<PathBuf> = flatten.map(PathBuf::from);
    report.flattened = strip.as_ref().map(|p| p.to_string_lossy().into_owned());

    if dest.exists() {
        if dir_nonempty(dest) {
            return Err(format!("{} already has files; not extracting over them", dest.display()));
        }
        fs::remove_dir(dest).map_err(|e| e.to_string())?;
    }
    let partial = PathBuf::from(format!("{}.partial", dest.display()));
    if partial.exists() {
        fs::remove_dir_all(&partial).map_err(|e| format!("Could not clear {}: {e}", partial.display()))?;
    }
    fs::create_dir_all(&partial).map_err(|e| format!("Could not create {}: {e}", partial.display()))?;

    for (i, rel, is_dir) in &entries {
        let rel = match &strip {
            Some(s) => match rel.strip_prefix(s) {
                Ok(r) if r.as_os_str().is_empty() => continue,
                Ok(r) => r.to_path_buf(),
                Err(_) => rel.clone(),
            },
            None => rel.clone(),
        };
        let out = partial.join(&rel);
        if *is_dir {
            fs::create_dir_all(&out).map_err(|e| format!("Could not create {}: {e}", out.display()))?;
            continue;
        }
        if let Some(parent) = out.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Could not create {}: {e}", parent.display()))?;
        }
        let mut f = ar.by_index(*i).map_err(|e| e.to_string())?;
        let mut w = fs::File::create(&out).map_err(|e| format!("Could not create {}: {e}", out.display()))?;
        std::io::copy(&mut f, &mut w).map_err(|e| format!("Could not extract {}: {e}", rel.display()))?;
        report.files += 1;
    }

    if let Some(parent) = dest.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::rename(&partial, dest).map_err(|e| format!("Could not finalize {}: {e}", dest.display()))?;
    Ok(report)
}

#[cfg(test)]
pub mod tests {
    use super::*;
    use std::io::Write;

    pub fn temp_dir(tag: &str) -> PathBuf {
        use std::sync::atomic::{AtomicUsize, Ordering};
        static N: AtomicUsize = AtomicUsize::new(0);
        let p = std::env::temp_dir().join(format!(
            "festina-test-{}-{}-{}",
            std::process::id(),
            tag,
            N.fetch_add(1, Ordering::SeqCst)
        ));
        let _ = fs::remove_dir_all(&p);
        fs::create_dir_all(&p).unwrap();
        p
    }

    /// Build a zip from (name, contents); names ending in '/' become directories.
    pub fn make_zip(path: &Path, entries: &[(&str, &[u8])]) {
        let f = fs::File::create(path).unwrap();
        let mut w = zip::ZipWriter::new(f);
        let opts: zip::write::SimpleFileOptions =
            zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
        for (name, data) in entries {
            if name.ends_with('/') {
                w.add_directory(*name, opts).unwrap();
            } else {
                w.start_file(*name, opts).unwrap();
                w.write_all(data).unwrap();
            }
        }
        w.finish().unwrap();
    }

    #[test]
    fn extract_flattens_single_root_and_strips_junk() {
        let t = temp_dir("zip-flat");
        let z = t.join("starter.zip");
        make_zip(
            &z,
            &[
                ("01-starting-project/", b""),
                ("01-starting-project/package.json", b"{}"),
                ("01-starting-project/src/App.jsx", b"export default 1"),
                ("01-starting-project/.DS_Store", b"x"),
                ("__MACOSX/01-starting-project/._package.json", b"x"),
            ],
        );
        let dest = t.join("lesson/code");
        let r = extract_zip(&z, &dest).unwrap();
        assert_eq!(r.files, 2);
        assert_eq!(r.skipped_junk, 2);
        assert_eq!(r.flattened.as_deref(), Some("01-starting-project"));
        assert!(dest.join("package.json").is_file());
        assert!(dest.join("src/App.jsx").is_file());
        assert!(!dest.join("__MACOSX").exists());
        assert!(!dest.join(".DS_Store").exists());
        assert!(!t.join("lesson/code.partial").exists());
        // Idempotent guard: a second extraction over existing files is refused, not merged.
        assert!(extract_zip(&z, &dest).is_err());
        fs::remove_dir_all(&t).unwrap();
    }

    #[test]
    fn extract_keeps_multiple_roots() {
        let t = temp_dir("zip-multi");
        let z = t.join("slides.zip");
        make_zip(&z, &[("slide-01.jpg", b"a"), ("slide-02.jpg", b"b"), ("more/slide-03.jpg", b"c")]);
        let dest = t.join("_local/slides");
        let r = extract_zip(&z, &dest).unwrap();
        assert_eq!(r.files, 3);
        assert_eq!(r.flattened, None);
        assert!(dest.join("more/slide-03.jpg").is_file());
        fs::remove_dir_all(&t).unwrap();
    }

    #[test]
    fn extract_rejects_zip_slip_and_writes_nothing() {
        let t = temp_dir("zip-slip");
        let z = t.join("evil.zip");
        make_zip(&z, &[("ok.txt", b"fine"), ("../evil.txt", b"pwned")]);
        let dest = t.join("inner/code");
        let err = extract_zip(&z, &dest).unwrap_err();
        assert!(err.contains("escape"), "{err}");
        assert!(!t.join("inner/evil.txt").exists());
        assert!(!t.join("evil.txt").exists());
        assert!(!dest.exists());
        fs::remove_dir_all(&t).unwrap();
    }

    #[test]
    fn extract_rejects_video_archives() {
        let t = temp_dir("zip-video");
        let z = t.join("routing-part1.zip");
        make_zip(&z, &[("01 intro.mp4", b"not really a video")]);
        let err = extract_zip(&z, &t.join("code")).unwrap_err();
        assert!(err.contains("videos"), "{err}");
        fs::remove_dir_all(&t).unwrap();
    }

    #[test]
    fn move_is_idempotent() {
        let t = temp_dir("move");
        let src = t.join("course/12 - Starting Project.mp4");
        fs::create_dir_all(src.parent().unwrap()).unwrap();
        fs::write(&src, b"fake video bytes").unwrap();
        let dst = t.join("repo/Section 2 — JS/012-x/12 - Starting Project.mp4");
        assert_eq!(move_file(&src, &dst).unwrap(), MoveOutcome::Moved);
        assert!(!src.exists() && dst.is_file());
        assert_eq!(move_file(&src, &dst).unwrap(), MoveOutcome::AlreadyDone);
        // Interrupted cross-drive copy: both exist with equal size -> source removed.
        fs::write(&src, b"fake video bytes").unwrap();
        assert_eq!(move_file(&src, &dst).unwrap(), MoveOutcome::AlreadyDone);
        assert!(!src.exists());
        // Conflicting sizes are never overwritten.
        fs::write(&src, b"different").unwrap();
        assert!(move_file(&src, &dst).is_err());
        assert!(src.exists());
        assert_eq!(move_file(&t.join("nope"), &t.join("nope2")).unwrap(), MoveOutcome::Missing);
        fs::remove_dir_all(&t).unwrap();
    }
}
