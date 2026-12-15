# A pretend topic: Kafka keeps events in order, and reading takes nothing away.
topic = [
    {"card_id": "card-old", "event": "CARD_LOST"},  # from an earlier test run
]


def report_lost(card_id):
    """The pretend Cards service publishes an event when a card is lost."""
    topic.append({"card_id": card_id, "event": "CARD_LOST"})


class EventWatcher:
    def __init__(self):
        self.start = len(topic)  # start reading at the current end

    def wait_for(self, card_id):
        for event in topic[self.start:]:  # only events after the start
            if event["card_id"] == card_id:
                return event
        raise AssertionError(f"No event for {card_id} arrived")


# Watch, then act.
watcher = EventWatcher()
report_lost("card-1")
print("found:", watcher.wait_for("card-1"))

# Act, then watch.
report_lost("card-2")
late = EventWatcher()
try:
    print("found:", late.wait_for("card-2"))
except AssertionError as error:
    print("too late:", error)
