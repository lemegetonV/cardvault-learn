import random

random.seed(1)  # the same picks every time you run this page

# Three tasks and their weights, as in the locustfile.
tasks = ["list cards", "list transactions", "view profile"]
weights = [3, 2, 1]

counts = {"list cards": 0, "list transactions": 0, "view profile": 0}
for pick in range(600):
    chosen = random.choices(tasks, weights=weights)[0]
    counts[chosen] = counts[chosen] + 1

print(counts)
