from fastapi.testclient import TestClient
from backend.app.main import app
import json

client = TestClient(app)

def test_endpoints():
    print("Testing /api/search...")
    response = client.get("/api/search?q=Speeding")
    assert response.status_code == 200
    res_json = response.json()
    print(f"Search results count: {len(res_json.get('results', []))}")
    
    import sqlite3
    conn = sqlite3.connect('concord_pd_dummy_data.db')
    person_id = conn.execute("SELECT person_id FROM Crossroads_Citations LIMIT 1").fetchone()[0]
    conn.close()

    print(f"\nTesting /api/person/{person_id}/360...")
    response = client.get(f"/api/person/{person_id}/360")
    assert response.status_code == 200
    res_json = response.json()
    print(f"Person: {res_json.get('person', {}).get('first_name')} {res_json.get('person', {}).get('last_name')}")
    print(f"Timeline events count: {len(res_json.get('timeline', []))}")
    
    print("\nTesting /api/analytics/officer-activity...")
    response = client.get("/api/analytics/officer-activity")
    assert response.status_code == 200
    res_json = response.json()
    print(f"Officers count: {len(res_json.get('officer_activity', []))}")
    if res_json.get('officer_activity'):
        first_officer = res_json['officer_activity'][0]
        print(f"Top officer: {first_officer.get('first_name')} {first_officer.get('last_name')} (Arrests: {first_officer.get('arrests')}, Citations: {first_officer.get('citations')})")
        
    print(f"\nTesting /api/graph/person/{person_id}...")
    response = client.get(f"/api/graph/person/{person_id}")
    assert response.status_code == 200
    res_json = response.json()
    print(f"Nodes count: {len(res_json.get('nodes', []))}")
    print(f"Edges count: {len(res_json.get('edges', []))}")
    
    print("\nAll tests completed successfully!")

if __name__ == "__main__":
    test_endpoints()
