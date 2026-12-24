#!/usr/bin/env python3
"""Import a bounded lake CAR and pin its inventory CIDs through one DAG root."""

import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from serve_lake import Inventory, InventoryError


CID = re.compile(r"(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,200})\Z")
SHA256 = re.compile(r"[0-9a-f]{64}\Z")


BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"


class ImportError(Exception):
    pass


def cid_v1(cid):
    """The binary CIDv1 of an inventory CID; a CIDv0 is dag-pb."""
    if cid.startswith("Qm"):
        number = 0
        for character in cid:
            number = number * 58 + BASE58.index(character)
        return b"\x01\x70" + number.to_bytes(34, "big")
    encoded = cid[1:].upper()
    return base64.b32decode(encoded + "=" * (-len(encoded) % 8))


def verify_car(path, rows):
    """Refuse a CAR whose blocks are not exactly the selected inventory rows.

    The CAR digest only says the file is the one the exporter wrote. Kubo would
    store whatever blocks it holds, and fetch a missing one from the network.
    """
    expected = {cid_v1(row["cid"]): row["size"] for row in rows}
    remaining = path.stat().st_size

    with path.open("rb") as source:
        def take(length):
            nonlocal remaining
            if length > remaining:
                raise ImportError("CAR is truncated")
            remaining -= length
            return source.read(length)

        def varint():
            value = shift = 0
            while shift <= 63:
                byte = take(1)[0]
                value |= (byte & 127) << shift
                if byte < 128:
                    return value
                shift += 7
            raise ImportError("CAR has an invalid length")

        if not take(varint()).endswith(b"\x67version\x01"):
            raise ImportError("CAR is not version 1")
        while remaining:
            section = varint()
            # CIDv1 with a one- or two-byte codec and a 32-byte sha2-256 digest.
            head = take(min(section, 3))
            prefix = 5 if head[1:2] >= b"\x80" else 4
            if section < prefix + 32:
                raise ImportError("CAR has an invalid block")
            head += take(prefix + 32 - 3)
            if head[0] != 1 or head[prefix - 2:prefix] != b"\x12\x20":
                raise ImportError("CAR has an unsupported block CID")
            size = expected.pop(head, None)
            if size is None:
                raise ImportError("CAR holds a block outside the inventory range")
            data = take(section - len(head))
            if len(data) != size or hashlib.sha256(data).digest() != head[prefix:]:
                raise ImportError("CAR block differs from its inventory CID or size")
    if expected:
        raise ImportError("CAR lacks %d inventory blocks" % len(expected))


def digest_file(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def kubo(binary, env, *args, data=None, timeout=300):
    try:
        result = subprocess.run([binary, *args], input=data, capture_output=True,
                                env=env, timeout=timeout, check=False)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise ImportError("Kubo command failed: " + " ".join(args[:2])) from exc
    if result.returncode:
        raise ImportError("Kubo refused " + " ".join(args[:2]) + ": " +
                          result.stderr.decode("utf-8", "replace")[:300].strip())
    return result.stdout.decode("utf-8", "replace")


def verified_root(output, expected):
    try:
        actual = json.loads(output)
    except ValueError as exc:
        raise ImportError("Kubo returned invalid batch root JSON") from exc
    if actual != expected:
        raise ImportError("Kubo batch root differs from inventory links")


def verify_repo(binary, repo_path):
    """Match the selected repository to its running daemon without a block walk."""
    repo = repo_path.resolve()
    try:
        expected = json.loads((repo / "config").read_text())["Identity"]["PeerID"]
        api_address = (repo / "api").read_text().strip()
    except (OSError, ValueError, KeyError, TypeError) as exc:
        raise ImportError("Kubo repository identity is unavailable") from exc
    if not isinstance(expected, str) or not expected or not api_address:
        raise ImportError("Kubo repository identity is invalid")
    env = dict(os.environ, IPFS_PATH=str(repo))
    if kubo(binary, env, "id", "-f", "<id>", timeout=10).strip() != expected:
        raise ImportError("Kubo daemon uses a different repository")
    return env


def import_batch(args):
    if not SHA256.fullmatch(args.sha256) or not SHA256.fullmatch(args.car_sha256):
        raise ImportError("invalid SHA-256 argument")
    if (not 1 <= args.max_blocks <= 1000 or args.start_row < 0 or args.count < 1 or
            args.min_free_bytes < 0):
        raise ImportError("invalid inventory range")
    if not args.ipfs_bin.is_file() or not args.ipfs_path.is_dir() or not args.car.is_file():
        raise ImportError("Kubo binary, repository, or CAR is absent")
    inventory = Inventory(args.inventory, args.sha256, args.count)
    rows, _end = inventory.rows(args.start_row, args.max_blocks)
    cids = [row["cid"] for row in rows]
    if not cids or any(not CID.fullmatch(cid) for cid in cids):
        raise ImportError("invalid selected CID")
    car_size = args.car.stat().st_size
    if car_size < 1 or digest_file(args.car) != args.car_sha256:
        raise ImportError("CAR SHA-256 differs from export receipt")
    verify_car(args.car, rows)
    if shutil.disk_usage(args.ipfs_path).free - 2 * car_size < args.min_free_bytes:
        raise ImportError("physical disk reserve would be crossed")
    env = verify_repo(str(args.ipfs_bin), args.ipfs_path)

    # Kubo's CAR roots use CIDv1. The dated inventory contains CIDv0 aliases,
    # so pin the original inventory links under one durable root instead.
    kubo(str(args.ipfs_bin), env, "dag", "import", "--allow-big-block",
         "--pin-roots=false", "--fast-provide-root=false",
         "--fast-provide-dag=false", str(args.car), timeout=600)
    root_record = {"schema": 1, "inventory-sha256": args.sha256,
                   "start-row": args.start_row,
                   "end-row": args.start_row + len(cids),
                   "links": [{"/": cid} for cid in cids]}
    root_data = json.dumps(root_record,
                           separators=(",", ":")).encode()
    root = kubo(str(args.ipfs_bin), env, "dag", "put", "--pin",
                data=root_data, timeout=600).strip()
    if not CID.fullmatch(root):
        raise ImportError("Kubo returned an invalid batch root")
    if kubo(str(args.ipfs_bin), env, "pin", "ls", "--type=recursive", root,
            timeout=60).strip() != root + " recursive":
        raise ImportError("batch root is not recursively pinned")
    verified_root(kubo(str(args.ipfs_bin), env, "dag", "get", root, timeout=60),
                  root_record)
    result = {"status": "complete", "inventory_sha256": args.sha256,
              "start_row": args.start_row, "end_row": args.start_row + len(cids),
              "blocks": len(cids), "bytes": sum(row["size"] for row in rows),
              "car_sha256": args.car_sha256, "root": root,
              "repository": str(args.ipfs_path.resolve())}
    if args.receipt:
        args.receipt.parent.mkdir(parents=True, exist_ok=True)
        temp = args.receipt.with_name(args.receipt.name + ".partial")
        with temp.open("x") as destination:
            json.dump(result, destination, sort_keys=True)
            destination.write("\n")
            destination.flush()
            os.fsync(destination.fileno())
        temp.replace(args.receipt)
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--inventory", required=True, type=Path)
    parser.add_argument("--sha256", required=True)
    parser.add_argument("--count", required=True, type=int)
    parser.add_argument("--start-row", required=True, type=int)
    parser.add_argument("--max-blocks", required=True, type=int)
    parser.add_argument("--car", required=True, type=Path)
    parser.add_argument("--car-sha256", required=True)
    parser.add_argument("--ipfs-bin", required=True, type=Path)
    parser.add_argument("--ipfs-path", required=True, type=Path)
    parser.add_argument("--min-free-bytes", type=int, default=1_000_000_000_000)
    parser.add_argument("--receipt", type=Path)
    args = parser.parse_args()
    try:
        print(json.dumps(import_batch(args), sort_keys=True))
        return 0
    except (ImportError, InventoryError, OSError, ValueError) as exc:
        print("REFUSED: " + str(exc), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
