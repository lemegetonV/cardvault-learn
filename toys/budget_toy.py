# The budgets, as in the locustfile.
P95_BUDGET_MS = 500
MAX_FAILURE_RATIO = 0.01  # 1%


def check_budgets(p95, fail_ratio):
    """Return the exit code: 0 means the run passed, 1 means it failed."""
    if fail_ratio > MAX_FAILURE_RATIO:
        print(f"FAILED: {fail_ratio:.1%} of requests failed (budget {MAX_FAILURE_RATIO:.0%})")
        return 1
    elif p95 > P95_BUDGET_MS:
        print(f"FAILED: 95% of requests took up to {p95} ms (budget {P95_BUDGET_MS} ms)")
        return 1
    else:
        print(f"PASSED: p95 {p95} ms, {fail_ratio:.1%} failed")
        return 0


# Three pretend runs: p95 in ms, and the share of requests that failed.
print("exit code", check_budgets(110, 0.004))
print("exit code", check_budgets(620, 0.0))
print("exit code", check_budgets(90, 0.03))
