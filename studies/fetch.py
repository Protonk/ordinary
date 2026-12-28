"""Check out the four recorded commits into new directories, without a branch."""
import argparse
import json
from pathlib import Path
import subprocess

def git(directory, *args):
    return subprocess.check_output(["git", "-C", directory, *args], text=True).strip()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--local", type=Path, nargs=4,
                        metavar=("REDSKY", "A_PULSO", "WIDDERSHINS", "DOORS"),
                        help="use these repositories instead of GitHub")
    args = parser.parse_args()
    pins = json.loads(Path(__file__).with_name("sources.json").read_text())
    for i, (name, pin) in enumerate(pins.items()):
        path = args.destination / name
        sha = pin["sha"]
        origin = pin["url"].removesuffix("/tree/" + sha) + ".git"
        if args.local:
            origin = str(args.local[i].resolve())
        if not path.exists():
            path.mkdir(parents=True)
            git(path, "init", "-q")
            git(path, "fetch", "--no-tags", "--depth=1", origin, sha)
            git(path, "checkout", "--detach", "-q", "FETCH_HEAD")
        if (not (path / ".git").is_dir() or git(path, "rev-parse", "HEAD") != sha
                or git(path, "log", "-1", "--format=%cI") != pin["date"]
                or git(path, "status", "--porcelain", "--ignored")):
            raise SystemExit(f"Expected a clean checkout of {sha} in {path}. Left it untouched.")
        print(name, sha, pin["date"])

if __name__ == "__main__":
    main()
