# A pretend Profile service with a version number on the profile.
profile = {"email": "jane@example.com", "version": 1}


def update_email(new_email, if_match):
    if if_match != profile["version"]:
        return 412, "VERSION_MISMATCH"
    profile["email"] = new_email
    profile["version"] = profile["version"] + 1
    return 200, profile["version"]


# Two browser tabs both read the profile at version 1.
tab_a_version = profile["version"]
tab_b_version = profile["version"]

print("tab A saves:", update_email("a@example.com", if_match=tab_a_version))
print("tab B saves:", update_email("b@example.com", if_match=tab_b_version))
print("profile:", profile)
