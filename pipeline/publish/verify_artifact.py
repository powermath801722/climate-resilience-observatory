#!/usr/bin/env python3
"""Publish-job verifier. Standalone stdlib file: the publish job does NOT install the pipeline package and runs nothing
from the artifact (ADR-0014 item 3, Vera U1). Order: (1) archive sha256 vs the build job OUTPUT, (2) manifest sha256 vs the
build job OUTPUT, (3) every file vs the manifest, sizes, path safety, allowed file types. Exit 1 on any failure.
Usage: verify_artifact.py --archive A.tgz --archive-sha256 H --manifest-sha256 H --release-dir DIR"""
import argparse, hashlib, json, os, pathlib, re, sys

VERSION_RE = re.compile(r"^\d{4}\.(0[1-9]|1[0-2])\.\d+$")
SHA_RE = re.compile(r"^[0-9a-f]{64}$")

ALLOWED = {".json", ".md"}
MAX = 5_000_000
BAD = [re.compile(p, re.I) for p in (r"[?&]key=(?!REDACTED)", r"[?&](sig|sv|se|sp)=(?!REDACTED)", r"sb_secret_", r"sk-ant-",
                                     r"github_pat_", r"ghp_[A-Za-z0-9]", r"eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.")]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def tree_problems(root):
    """Any symlink (file or directory), device or other non-regular entry anywhere under root, found with lstat and without
    following links (security P2)."""
    bad = []
    root = pathlib.Path(root)
    for dp, dns, fns in os.walk(root, followlinks=False):
        for n in dns + fns:
            p = pathlib.Path(dp) / n
            st = p.lstat()
            import stat
            if not (stat.S_ISREG(st.st_mode) or stat.S_ISDIR(st.st_mode)):
                bad.append(f"{p.relative_to(root)}: not a regular file or directory (symlink or special file)")
            elif stat.S_ISREG(st.st_mode) and st.st_nlink > 1:
                bad.append(f"{p.relative_to(root)}: hard link")
    return bad


def check_proposed_current(path, version, manifest_sha):
    """proposed_CURRENT.json must be exactly {version, manifest_sha256}, equal to the build job outputs (security P3)."""
    p = pathlib.Path(path)
    if p.is_symlink() or not p.is_file():
        return ["proposed_CURRENT.json missing or not a regular file"]
    try:
        d = json.loads(p.read_text())
    except ValueError:
        return ["proposed_CURRENT.json is not JSON"]
    errs = []
    if not isinstance(d, dict) or set(d) != {"version", "manifest_sha256"}:
        return ["proposed_CURRENT.json must have exactly the keys version and manifest_sha256"]
    if not isinstance(d["version"], str) or not VERSION_RE.match(d["version"]):
        errs.append("proposed_CURRENT version format invalid")
    if d["version"] != version:
        errs.append("proposed_CURRENT version differs from the build job output")
    if not isinstance(d["manifest_sha256"], str) or not SHA_RE.match(d["manifest_sha256"]) or d["manifest_sha256"] != manifest_sha:
        errs.append("proposed_CURRENT manifest_sha256 differs from the build job output")
    t = p.read_text()
    errs += ["proposed_CURRENT.json: secret-like content" for rx in BAD if rx.search(t)]
    return errs


def verify(archive, archive_sha, manifest_sha, release_dir, version=None, proposed=None):
    errs = []
    if sha(archive) != archive_sha:
        return ["archive sha256 differs from the build job output"]
    rd = pathlib.Path(release_dir)
    if rd.is_symlink():
        return ["release directory is a symlink"]
    errs = tree_problems(rd.parent.parent if rd.parent.name == "releases" else rd)
    if errs:
        return errs
    if proposed is not None or version is not None:
        errs = check_proposed_current(proposed or "", version or "", manifest_sha)
        if errs:
            return errs
    mf = rd / "manifest.json"
    if not mf.is_file() or sha(mf) != manifest_sha:
        return ["manifest.json sha256 differs from the build job output"]
    man = json.loads(mf.read_text())
    for k in ("release_version", "outputs", "pipeline_commit", "inputs"):
        if k not in man:
            errs.append(f"manifest lacks {k}")
    if errs:
        return errs
    listed = set()
    for o in man["outputs"]:
        rel = o["path"]
        if rel.startswith("/") or ".." in pathlib.PurePosixPath(rel).parts or pathlib.PurePosixPath(rel).suffix not in ALLOWED:
            errs.append(f"unsafe or disallowed path {rel}"); continue
        p = rd / rel
        listed.add(rel)
        if p.is_symlink() or not p.resolve().is_relative_to(rd.resolve()):
            errs.append(f"{rel} is a link or resolves outside the release folder"); continue
        if not p.is_file():
            errs.append(f"missing {rel}"); continue
        if p.stat().st_size > MAX:
            errs.append(f"{rel} over 5 MB")
        if sha(p) != o["sha256"] or p.stat().st_size != o["bytes"]:
            errs.append(f"{rel} differs from manifest")
        t = p.read_text("utf-8", errors="replace")
        errs += [f"{rel}: secret-like content" for rx in BAD if rx.search(t)]
    present = {str(p.relative_to(rd)) for p in rd.rglob("*") if p.is_file() or p.is_symlink()} - {"manifest.json"}
    if present - listed:
        errs.append(f"files not in manifest: {sorted(present - listed)}")
    return errs


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    for a in ("archive", "archive-sha256", "manifest-sha256", "release-dir", "version", "proposed-current"):
        ap.add_argument("--" + a, required=True)
    a = ap.parse_args()
    e = verify(a.archive, a.archive_sha256, a.manifest_sha256, a.release_dir, a.version, a.proposed_current)
    print("\n".join(e) or "verified")
    sys.exit(1 if e else 0)
