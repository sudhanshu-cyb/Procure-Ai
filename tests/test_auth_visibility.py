import app as app_module


def _login(client, email):
    resp = client.post('/api/auth/login', json={'email': email, 'password': 'password'})
    assert resp.status_code == 200


def test_employee_cannot_reject_or_view_other_approvals(monkeypatch):
    monkeypatch.setattr(app_module, 'save_prs', lambda prs: None)
    original_prs = list(app_module.MOCK_PURCHASE_REQUESTS)
    try:
        app_module.MOCK_PURCHASE_REQUESTS[:] = [
            {
                'id': 'PR-9001',
                'product': 'Server Rack',
                'category': 'IT Hardware',
                'quantity': 1,
                'budget': 50000.0,
                'delivery_date': '2099-01-01',
                'priority': 'High',
                'description': 'Test',
                'created_by': 'admin@demo.com',
                'status': 'PENDING_APPROVAL',
            }
        ]
        client = app_module.app.test_client()
        _login(client, 'employee@demo.com')

        # Employee cannot see admin's PR in dashboard stats or approvals queue
        dash = client.get('/api/dashboard').get_json()
        assert dash['stats']['total_prs'] == 0
        assert dash['stats']['pending_approvals'] == 0
        assert client.get('/api/approvals').get_json() == []

        # Employee cannot reject a pending PR
        reject_resp = client.post('/api/purchase-requests/PR-9001/reject', json={'reason': 'No'})
        assert reject_resp.status_code == 403

        # Non-JSON reject as manager returns 400 (not 415)
        _login(client, 'manager@demo.com')
        bad_reject = client.post('/api/purchase-requests/PR-9001/reject')
        assert bad_reject.status_code == 400

        # Manager can reject with a reason
        ok_reject = client.post('/api/purchase-requests/PR-9001/reject', json={'reason': 'Over budget'})
        assert ok_reject.status_code == 200
        assert ok_reject.get_json()['success'] is True
    finally:
        app_module.MOCK_PURCHASE_REQUESTS[:] = original_prs


def test_next_pr_id_avoids_collisions(monkeypatch):
    original_prs = list(app_module.MOCK_PURCHASE_REQUESTS)
    try:
        app_module.MOCK_PURCHASE_REQUESTS[:] = [{'id': 'PR-1005'}]
        assert app_module._next_pr_id() == 'PR-1006'
    finally:
        app_module.MOCK_PURCHASE_REQUESTS[:] = original_prs
