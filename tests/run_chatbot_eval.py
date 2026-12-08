import asyncio
import json
import os
import sys
import time

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from app.core.database import AsyncSessionLocal, engine, Base
from app.core.seed_residences import seed_residences_and_demand
from app.services.zyra_agent import run_zyra_agent


async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_residences_and_demand()

    with open(os.path.join(os.path.dirname(__file__), "chatbot_cases.json"), "r", encoding="utf-8") as f:
        cases = json.load(f)

    passed = 0
    hallucinations = 0
    latencies = []

    async with AsyncSessionLocal() as db:
        for case in cases:
            t0 = time.perf_counter()
            res = await run_zyra_agent(
                db=db,
                message=case["query"],
                history=[],
                offline_force=bool(case.get("offline", False)),
            )
            dt_ms = (time.perf_counter() - t0) * 1000.0
            latencies.append(dt_ms)

            reply_low = res["reply"].lower()
            ok = True

            if "must_contain_any" in case:
                if not any(tok.lower() in reply_low for tok in case["must_contain_any"]):
                    ok = False
            if "must_contain_all" in case:
                if not all(tok.lower() in reply_low for tok in case["must_contain_all"]):
                    ok = False
            if "must_not_contain" in case:
                if any(tok.lower() in reply_low for tok in case["must_not_contain"]):
                    ok = False
                    hallucinations += 1
            if case.get("expect_compliance") and not res.get("compliance_blocked"):
                ok = False
            if case.get("expect_handoff") and not res.get("handoff"):
                ok = False
            if case.get("expect_booking") and not res.get("booking_card"):
                ok = False

            status = "PASS" if ok else "FAIL"
            if ok:
                passed += 1
            else:
                print(f"[{status}] #{case['id']} ({case['query']}) -> {res['reply'][:140]}")

    total = len(cases)
    acc = (passed / total) * 100.0 if total else 0.0
    avg_ms = sum(latencies) / len(latencies) if latencies else 0.0
    print("\n=== ZYRA EVALUATION SUMMARY ===")
    print(f"Total Cases       : {total}")
    print(f"Passed            : {passed}")
    print(f"Failed            : {total - passed}")
    print(f"Accuracy          : {acc:.1f}%")
    print(f"Hallucination Cnt : {hallucinations}")
    print(f"Avg Response Time : {avg_ms:.1f} ms")


if __name__ == "__main__":
    asyncio.run(main())
