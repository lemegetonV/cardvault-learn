import random

random.seed(7)  # the same "random" delays every time you run this page


def run_once(check):
    # The background step takes a different time on every run: 0 to 0.6 seconds.
    arrives_at = random.uniform(0, 0.6)
    return check(arrives_at)


def check_after_fixed_sleep(arrives_at):
    return arrives_at <= 0.3  # sleep 0.3 s, then check once


def poll_with_deadline(arrives_at):
    now = 0.0
    while now < 10:
        if now >= arrives_at:
            return True
        now = now + 0.5
    return False


# Run each kind of test 20 times. "." is a pass, "F" a failure.
for check in [check_after_fixed_sleep, poll_with_deadline]:
    line = ""
    for run in range(20):
        if run_once(check):
            line = line + "."
        else:
            line = line + "F"
    print(line, line.count("F"), "failed", "-", check.__name__)
