
import urllib.request
import json
import sys
import random

BASE_URL = "http://127.0.0.1:8000/api/v1"

# Generate random user to avoid "User already exists" error
rand_id = random.randint(1000, 9999)
username = f"user_test_{rand_id}"
email = f"user_{rand_id}@test.com"

def test_registration():
    url = f"{BASE_URL}/users/register/"
    data = {
        "username": username,
        "email": email,
        "password": "Password123!",
        "password2": "Password123!"
    }
    
    print(f"Attempting to register: {username} / {email}")
    
    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            print(f"Registration Status: {response.getcode()}")
            print(f"Response: {response.read().decode('utf-8')}")
            return True
    except urllib.error.HTTPError as e:
        print(f"Registration Failed: {e.code}")
        # Print the detailed error message from Django
        print(f"Reason: {e.read().decode('utf-8')}")
        return False
    except urllib.error.URLError as e:
        print(f"Connection Failed: {e.reason}")
        return False

if __name__ == "__main__":
    print(f"Testing connectivity to {BASE_URL}...")
    test_registration()
