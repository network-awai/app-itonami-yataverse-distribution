import base64
import hashlib
import importlib.util
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


source = Path(__file__).resolve().parents[1] / "deploy" / "import_lake_car.py"
sys.path.insert(0, str(source.parent))
spec = importlib.util.spec_from_file_location("import_lake_car", source)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

CID_A = "QmNLgJDagPKXUg4C1vKtvETQhTxEDScNYwEhYBke5uBan8"
CID_B = "QmNLhRArQBktFvoG2vgmoM3oMZC8vgWGhk9sM4Q4KkGUxh"


def multihash(data):
    return b"\x12\x20" + hashlib.sha256(data).digest()


def cid(data, codec=b"\x55"):
    return b"\x01" + codec + multihash(data)


def text(binary):
    return "b" + base64.b32encode(binary).decode().lower().rstrip("=")


def base58(raw):
    number, out = int.from_bytes(raw, "big"), ""
    while number:
        number, digit = divmod(number, 58)
        out = module.BASE58[digit] + out
    return out


def varint(value):
    out = b""
    while value >= 128:
        out += bytes([value & 127 | 128])
        value >>= 7
    return out + bytes([value])


def car(blocks, header=b"\xa2\x65roots\x80\x67version\x01"):
    return varint(len(header)) + header + b"".join(
        varint(len(key) + len(data)) + key + data for key, data in blocks)


A, B, C = b"alpha" * 40, b"beta", b"gamma"
JSON_CODEC = b"\xa9\x02"
# CIDv0, raw, and a two-byte codec: the three shapes the inventories hold.
ROWS = [{"cid": base58(multihash(A)), "bytes": len(A)}, {"cid": text(cid(B)), "bytes": len(B)},
        {"cid": text(cid(C, JSON_CODEC)), "bytes": len(C)}]
GOOD = [(cid(A, b"\x70"), A), (cid(B), B), (cid(C, JSON_CODEC), C)]
STRANGER = (cid(b"other"), b"other")


class ImportLakeCarTests(unittest.TestCase):
    def test_repository_identity_is_fast_and_fail_closed(self):
        with tempfile.TemporaryDirectory() as directory:
            repo = Path(directory)
            (repo / "config").write_text(json.dumps({"Identity": {"PeerID": "peer-a"}}))
            (repo / "api").write_text("/ip4/127.0.0.1/tcp/5002\n")
            with patch.object(module, "kubo", return_value="peer-a\n") as kubo:
                env = module.verify_repo("/bin/ipfs", repo)
            self.assertEqual(str(repo.resolve()), env["IPFS_PATH"])
            kubo.assert_called_once_with("/bin/ipfs", env, "id", "-f", "<id>", timeout=10)

            with patch.object(module, "kubo", return_value="peer-b\n"):
                with self.assertRaisesRegex(module.ImportError, "different repository"):
                    module.verify_repo("/bin/ipfs", repo)
            (repo / "api").unlink()
            with self.assertRaisesRegex(module.ImportError, "identity is unavailable"):
                module.verify_repo("/bin/ipfs", repo)

    def test_root_must_preserve_every_exact_inventory_link(self):
        record = {"schema": 1, "inventory-sha256": "a" * 64,
                  "start-row": 0, "end-row": 2,
                  "links": [{"/": CID_A}, {"/": CID_B}]}
        module.verified_root(json.dumps(record), record)
        for changed in ({**record, "links": [{"/": CID_A}]},
                        {**record, "inventory-sha256": "b" * 64}):
            with self.subTest(changed=changed), self.assertRaises(module.ImportError):
                module.verified_root(json.dumps(changed), record)

    def test_car_digest_mismatch_refuses_before_kubo(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            inventory = root / "inventory.jsonl"
            data = (json.dumps({"cid": CID_A, "bytes": 3}) + "\n").encode()
            inventory.write_bytes(data)
            car = root / "lake.car"
            car.write_bytes(b"not-the-exported-car")
            args = SimpleNamespace(
                inventory=inventory, sha256=hashlib.sha256(data).hexdigest(),
                count=1, start_row=0, max_blocks=1, car=car,
                car_sha256="0" * 64, ipfs_bin=Path(shutil.which("true")),
                ipfs_path=root, min_free_bytes=0, receipt=None)
            with patch.object(module, "kubo") as kubo, self.assertRaisesRegex(
                    module.ImportError, "CAR SHA-256 differs"):
                module.import_batch(args)
            kubo.assert_not_called()

    def import_car(self, content, rows=ROWS):
        """Import a CAR whose digest matches its receipt. -> Kubo's commands, or the refusal."""
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            data = "".join(json.dumps(row) + "\n" for row in rows).encode()
            (root / "inventory.jsonl").write_bytes(data)
            (root / "lake.car").write_bytes(content)
            args = SimpleNamespace(
                inventory=root / "inventory.jsonl", sha256=hashlib.sha256(data).hexdigest(),
                count=len(rows), start_row=0, max_blocks=len(rows), car=root / "lake.car",
                car_sha256=hashlib.sha256(content).hexdigest(), ipfs_bin=Path(shutil.which("true")),
                ipfs_path=root, min_free_bytes=0, receipt=root / "receipt.json")
            stored = {}

            def answer(_binary, _env, *command, data=None, timeout=300):
                if command[:2] == ("dag", "put"):
                    stored["root"] = data.decode()
                    return CID_A
                return {"pin": CID_A + " recursive", "dag": stored.get("root", "")}[command[0]]

            with patch.object(module, "verify_repo", return_value={}), \
                    patch.object(module, "kubo", side_effect=answer) as kubo:
                try:
                    result = module.import_batch(args)
                except module.ImportError as exc:
                    kubo.assert_not_called()
                    self.assertFalse(args.receipt.exists())
                    return str(exc)
                self.assertEqual("complete", result["status"])
                self.assertTrue(args.receipt.exists())
                return [call.args[2:4] for call in kubo.call_args_list]

    def test_car_with_exactly_the_inventory_blocks_is_imported(self):
        for blocks in (GOOD, GOOD[::-1]):
            self.assertEqual([("dag", "import"), ("dag", "put"), ("pin", "ls"), ("dag", "get")],
                             self.import_car(car(blocks)))

    def test_car_that_differs_from_the_inventory_never_reaches_kubo(self):
        good = car(GOOD)
        size_changed = [ROWS[0], {**ROWS[1], "bytes": 5}, ROWS[2]]
        for name, content, rows, reason in (
                ("block replaced by another", car([GOOD[0], STRANGER, GOOD[2]]), ROWS, "outside the inventory"),
                ("extra block", car(GOOD + [STRANGER]), ROWS, "outside the inventory"),
                ("same block twice", car(GOOD + [GOOD[1]]), ROWS, "outside the inventory"),
                ("same digest, other codec", car([GOOD[0], (cid(B, b"\x70"), B), GOOD[2]]), ROWS, "outside the inventory"),
                ("block missing", car(GOOD[:2]), ROWS, "lacks 1 inventory"),
                ("no blocks", car([]), ROWS, "lacks 3 inventory"),
                ("bytes under a wrong CID", car([GOOD[0], (GOOD[1][0], b"betA"), GOOD[2]]), ROWS, "differs from its inventory"),
                ("size differs from the inventory", good, size_changed, "differs from its inventory"),
                ("cut short", good[:-1], ROWS, "truncated"),
                ("cut inside a length", good + b"\x80", ROWS, "truncated"),
                ("section shorter than a CID", good + b"\x02\x01\x55", ROWS, "invalid block"),
                ("not a sha2-256 CID", car(GOOD + [(b"\x01\x55\x13\x20" + bytes(32), b"x")]), ROWS, "unsupported block CID"),
                ("not CARv1", car(GOOD, b"\xa1\x67version\x02"), ROWS, "not version 1")):
            with self.subTest(name):
                self.assertIn(reason, self.import_car(content, rows))


if __name__ == "__main__":
    unittest.main()
