#!/usr/bin/env python3
"""Safe extraction for the publish job (security P2). Never uses `tar -x`. Accepts ONLY regular files and directories with
relative, non-traversing names; rejects symlinks, hardlinks, devices, FIFOs, absolute paths, `..`, and oversize members.
Usage: safe_extract.py ARCHIVE DEST"""
import pathlib, sys, tarfile

MAX_MEMBER = 5_000_000
MAX_MEMBERS = 200


def safe_extract(archive, dest):
    dest = pathlib.Path(dest).resolve()
    dest.mkdir(parents=True, exist_ok=True)
    with tarfile.open(archive, "r:gz") as t:
        members = t.getmembers()
        if len(members) > MAX_MEMBERS:
            raise ValueError("too many members")
        for m in members:
            p = pathlib.PurePosixPath(m.name)
            if p.is_absolute() or ".." in p.parts or m.name.startswith(("/", "\\")):
                raise ValueError(f"unsafe member name {m.name!r}")
            if not (m.isfile() or m.isdir()) or m.issym() or m.islnk():
                raise ValueError(f"member {m.name!r} is not a regular file or directory")
            if m.size > MAX_MEMBER:
                raise ValueError(f"member {m.name!r} over {MAX_MEMBER} bytes")
            if not (dest / m.name).resolve().is_relative_to(dest):
                raise ValueError(f"member {m.name!r} escapes the destination")
        for m in members:
            target = dest / m.name
            if m.isdir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(t.extractfile(m).read())
    return dest


if __name__ == "__main__":
    try:
        safe_extract(sys.argv[1], sys.argv[2])
    except ValueError as e:
        print(f"REFUSED: {e}")
        sys.exit(1)
