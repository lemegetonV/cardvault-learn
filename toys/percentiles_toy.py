# Response times in ms from 20 requests, sorted from fastest to slowest.
times = [8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 13, 13, 14, 15, 16, 180, 240]

average = sum(times) / len(times)
print("average:", average)


def percentile(times, percent):
    """The time that this percent of the requests were at or under."""
    ordered = sorted(times)
    position = round(len(ordered) * percent / 100) - 1
    return ordered[position]


print("p50 (median):", percentile(times, 50))
print("p95:", percentile(times, 95))
print("slowest:", max(times))
