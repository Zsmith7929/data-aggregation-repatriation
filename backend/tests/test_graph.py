def test_graph_404(client):
    assert client.get("/api/graph/person/9999").status_code == 404


def test_graph_basic_structure(client):
    r = client.get("/api/graph/person/101")
    assert r.status_code == 200
    body = r.json()
    assert "nodes" in body and "edges" in body and "person" in body
    assert body["person"]["id"] == 101


def test_graph_has_primary_person_node(client):
    body = client.get("/api/graph/person/101").json()
    primaries = [n for n in body["nodes"] if n.get("primary") is True]
    assert len(primaries) == 1
    assert primaries[0]["type"] == "Person"
    assert primaries[0]["id"] == "person_101"
    assert primaries[0]["label"] == "Damian Hollander"


def test_graph_vehicle_nodes_have_sublabel(client):
    body = client.get("/api/graph/person/101").json()
    vehicles = [n for n in body["nodes"] if n["type"] == "Vehicle"]
    assert len(vehicles) >= 1
    for v in vehicles:
        assert v["sublabel"]
        # sublabel is "Make Model"
        assert " " in v["sublabel"]


def test_graph_officer_nodes_have_badge_sublabel(client):
    body = client.get("/api/graph/person/101").json()
    officers = [n for n in body["nodes"] if n["type"] == "Officer"]
    assert len(officers) >= 1
    for o in officers:
        assert o["sublabel"]  # badge number
        assert "-" in o["sublabel"]


def test_graph_has_flock_nodes(client):
    body = client.get("/api/graph/person/101").json()
    flock = [n for n in body["nodes"] if n["type"] == "Flock"]
    # Person 101's vehicles include 201 (8KZX449) which has 3 curated FLOCK scans;
    # plus vehicle 207 (3VMD710) which has 1 scan.
    # Should yield several Flock nodes (capped at 6).
    assert len(flock) >= 1


def test_graph_flock_edges_source_from_vehicle(client):
    body = client.get("/api/graph/person/101").json()
    flock_node_ids = {n["id"] for n in body["nodes"] if n["type"] == "Flock"}
    # All edges TO flock nodes should source from a vehicle node
    flock_edges = [e for e in body["edges"] if e["target"] in flock_node_ids]
    for e in flock_edges:
        assert e["source"].startswith("vehicle_"), e
        assert e["label"] == "scanned"


def test_graph_edge_labels(client):
    body = client.get("/api/graph/person/101").json()
    labels = {e["label"] for e in body["edges"]}
    # Expect at least these from the curated data for person 101
    assert "cited in" in labels
    assert "cited at" in labels
    assert "arrested by" in labels


def test_graph_associate_nodes_capped_at_4(client):
    body = client.get("/api/graph/person/101").json()
    associates = [n for n in body["nodes"] if n["type"] == "Associate"]
    assert len(associates) <= 4
