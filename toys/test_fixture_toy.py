import pytest

# A pretend bank: which customers exist right now.
customers = []


@pytest.fixture
def new_customer():
    name = "customer-" + str(len(customers) + 1)
    customers.append(name)
    print("\nset-up: created", name)
    yield name
    customers.remove(name)
    print("\nclean-up: removed", name)


def test_new_customer_exists(new_customer):
    assert new_customer in customers


def test_each_test_gets_its_own(new_customer):
    assert customers == [new_customer]
