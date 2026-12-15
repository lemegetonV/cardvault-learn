import xml.etree.ElementTree as ET

# A JUnit XML file from a run of three tests, shortened.
REPORT = """
<testsuites name="pytest tests">
  <testsuite name="pytest" errors="0" failures="1" skipped="0" tests="3" time="0.31">
    <testcase classname="tests.test_profile" name="test_a_new_phone_number_is_saved" time="0.160">
      <failure message="assert 422 == 200">the traceback</failure>
    </testcase>
    <testcase classname="tests.test_cards" name="test_alice_has_her_four_cards" time="0.054" />
    <testcase classname="tests.test_login" name="test_login_with_correct_password_returns_a_token" time="0.096" />
  </testsuite>
</testsuites>
"""

# What a CI system does with the file: totals, then the failures.
suite = ET.fromstring(REPORT).find("testsuite")
print("tests:", suite.get("tests"), "failures:", suite.get("failures"))

for case in suite.iter("testcase"):
    failure = case.find("failure")
    if failure is not None:
        print("FAILED", case.get("classname") + "::" + case.get("name"))
        print("  reason:", failure.get("message"))

slowest = None
for case in suite.iter("testcase"):
    if slowest is None or float(case.get("time")) > float(slowest.get("time")):
        slowest = case
print("slowest:", slowest.get("name"), slowest.get("time"), "s")
