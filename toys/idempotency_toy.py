# A pretend Cards service that remembers each Idempotency-Key it has seen.
seen = {}  # key -> (the request, the answer it gave)
lost_reports = []


def report_lost(card_id, key):
    if key in seen:
        first_request, first_answer = seen[key]
        if first_request != card_id:
            return 422, "IDEMPOTENCY_KEY_REUSED"
        return first_answer[0], first_answer[1] + " (replayed)"
    lost_reports.append(card_id)  # the real work, done once
    answer = (200, card_id + " is LOST")
    seen[key] = (card_id, answer)
    return answer


print(report_lost("card-1", key="k-111"))
print(report_lost("card-1", key="k-111"))  # a retry after a timeout
print(report_lost("card-2", key="k-111"))  # same key, different request
print("times the work was done:", len(lost_reports))
