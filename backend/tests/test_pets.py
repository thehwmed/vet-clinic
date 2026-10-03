import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

OWNER1_EMAIL = "pet_owner_1_phase9@vetclinic.com"
OWNER2_EMAIL = "pet_owner_2_phase9@vetclinic.com"
PASSWORD = "Password123!"


@pytest.fixture(scope="module")
def setup_owners():
    # Register Owner 1
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER1_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Sina",
            "last_name": "Ghasemi",
            "phone": "09121112233"
        }
    )
    owner1_tok = client.post("/api/v1/auth/login", json={"email": OWNER1_EMAIL, "password": PASSWORD}).json()["access_token"]

    # Register Owner 2
    client.post(
        "/api/v1/auth/register",
        json={
            "email": OWNER2_EMAIL,
            "password": PASSWORD,
            "role": "pet_owner",
            "first_name": "Neda",
            "last_name": "Afshar",
            "phone": "09124445566"
        }
    )
    owner2_tok = client.post("/api/v1/auth/login", json={"email": OWNER2_EMAIL, "password": PASSWORD}).json()["access_token"]

    return {"owner1": owner1_tok, "owner2": owner2_tok}


def test_create_pet_by_owner(setup_owners):
    """Pet owner can create a pet."""
    resp = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"},
        json={
            "name": "Max",
            "species": "Dog",
            "breed": "Golden Retriever",
            "gender": "male",
            "birth_date": "2022-05-15",
            "weight": 28.5,
            "notes": "Friendly, allergic to chicken"
        }
    )
    assert resp.status_code == 201
    pet = resp.json()
    assert pet["name"] == "Max"
    assert pet["species"] == "Dog"
    assert pet["weight"] == 28.5
    assert "id" in pet


def test_list_pets_owner_isolation(setup_owners):
    """Owner 1 sees Max, but Owner 2 does not see Max in their list."""
    # Owner 1 list
    resp1 = client.get(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"}
    )
    assert resp1.status_code == 200
    pets1 = resp1.json()
    assert any(p["name"] == "Max" for p in pets1)

    # Owner 2 list
    resp2 = client.get(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {setup_owners['owner2']}"}
    )
    assert resp2.status_code == 200
    pets2 = resp2.json()
    assert not any(p["name"] == "Max" for p in pets2)


def test_access_other_owner_pet_forbidden(setup_owners):
    """Owner 2 cannot view details of Owner 1's pet (403 Forbidden)."""
    # Get Max's id
    resp1 = client.get(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"}
    )
    max_pet = next(p for p in resp1.json() if p["name"] == "Max")

    # Owner 2 tries to access Max
    resp_forbidden = client.get(
        f"/api/v1/pets/{max_pet['id']}",
        headers={"Authorization": f"Bearer {setup_owners['owner2']}"}
    )
    assert resp_forbidden.status_code == 403


def test_update_pet(setup_owners):
    """Owner can update their pet's details."""
    resp1 = client.get(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"}
    )
    max_pet = next(p for p in resp1.json() if p["name"] == "Max")

    resp_update = client.put(
        f"/api/v1/pets/{max_pet['id']}",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"},
        json={
            "weight": 30.2,
            "notes": "Updated: healthy and vaccinated"
        }
    )
    assert resp_update.status_code == 200
    updated = resp_update.json()
    assert updated["weight"] == 30.2
    assert "Updated: healthy" in updated["notes"]


def test_create_and_delete_pet(setup_owners):
    """Create a temporary pet and safely delete it."""
    create_resp = client.post(
        "/api/v1/pets",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"},
        json={
            "name": "Milo",
            "species": "Cat",
            "breed": "Persian",
            "gender": "male"
        }
    )
    assert create_resp.status_code == 201
    milo_id = create_resp.json()["id"]

    # Delete
    del_resp = client.delete(
        f"/api/v1/pets/{milo_id}",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"}
    )
    assert del_resp.status_code == 200

    # Verify deleted
    get_resp = client.get(
        f"/api/v1/pets/{milo_id}",
        headers={"Authorization": f"Bearer {setup_owners['owner1']}"}
    )
    assert get_resp.status_code == 404
