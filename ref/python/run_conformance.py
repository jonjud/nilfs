"""Runs every JSON case in spec/conformance against the Python port.  Usage: python run_conformance.py"""
import json
import sys
from pathlib import Path

from nilfs import Engine

DIR = Path(__file__).resolve().parents[2] / "spec" / "conformance"


def run_ecs(c):
    w = Engine().world
    for s in c["steps"]:
        op = s["op"]
        if op == "create":
            assert w.create() == s["expect"]
        elif op == "add":
            w.add(s["entity"], s["component"], s["data"])
        elif op == "remove":
            w.remove(s["entity"], s["component"])
        elif op == "destroy":
            w.destroy(s["entity"])
        elif op == "flush":
            w.flush()
        elif op == "alive":
            assert w.is_alive(s["entity"]) == s["expect"]
        elif op == "get":
            assert w.get(s["entity"], s["component"]) == s["expect"]
        elif op == "query":
            assert w.query(*s["with"]) == s["expect"]
        else:
            raise ValueError(op)


def run_timestep(c):
    e = Engine(c["fixedDelta"], c["maxFrame"])
    assert [e.tick(dt) for dt in c["frames"]] == c["expectFixedTicks"]


def run_phases(c):
    e = Engine(c["fixedDelta"])
    log = []
    for s in c["systems"]:
        e.add_system(s["name"], (lambda n: lambda _e: log.append(n))(s["name"]), s["phase"], s["order"])
    out = []
    for dt in c["ticks"]:
        log.clear()
        e.tick(dt)
        out.append(list(log))
    assert out == c["expectLog"], out


RUNNERS = {"ecs": run_ecs, "timestep": run_timestep, "phases": run_phases}

passed = 0
for f in sorted(DIR.glob("*.json")):
    suite = json.loads(f.read_text(encoding="utf8"))
    for c in suite["cases"]:
        RUNNERS[suite["suite"]](c)
        passed += 1
        print(f"ok  {suite['suite']}: {c['name']}")
print(f"\n{passed} conformance cases passed")
sys.exit(0)
