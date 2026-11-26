"""Run against an isolated seeded instance. Every run uses a fresh fictitious account."""

import http.cookiejar
import json
import os
import unittest
import uuid
from urllib import error, request

BASE = os.environ["TEST_URL"]
PASSWORD = uuid.uuid4().hex


class Client:
    def __init__(self):
        self.http = request.build_opener(
            request.HTTPCookieProcessor(http.cookiejar.CookieJar())
        )

    def call(self, method, path, body=None, status=200):
        headers = {}
        if method != "GET":
            token = self.call("GET", "/auth/csrf")["token"]
            headers["X-CSRF-TOKEN"] = token
        if body is not None:
            headers["Content-Type"] = "application/json"
        req = request.Request(
            BASE + "/api" + path,
            data=json.dumps(body).encode() if body is not None else None,
            method=method,
            headers=headers,
        )
        try:
            response = self.http.open(req, timeout=10)
        except error.HTTPError as exc:
            response = exc
        with response:
            content = response.read()
            if response.status != status:
                raise AssertionError(
                    f"{method} {path}: expected {status}, received {response.status}: {content[:240]}"
                )
            return json.loads(content) if content else None

    def login(self, email, password, status=200):
        return self.call(
            "POST", "/auth/login", dict(email=email, password=password), status
        )


class Acceptance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.admin = Client()
        cls.admin.login(os.environ["ADMIN_EMAIL"], os.environ["ADMIN_PASSWORD"])
        cls.project = cls.admin.call("GET", "/projects")[0]["id"]

    def setUp(self):
        self.email = uuid.uuid4().hex + "@example.test"
        self.body = dict(
            name="Test analyst", email=self.email, password=PASSWORD, role="USER"
        )
        self.user = self.admin.call("POST", "/users", self.body, 201)
        self.uid = self.user["id"]
        self.client = Client()
        self.client.login(self.email, PASSWORD)
        self.entry = dict(
            work_date="2026-02-28",
            activity="Review change",
            duration_minutes=90,
            project_id=self.project,
            notes=None,
        )

    def test_AT01_sessions(self):
        c = self.client
        c.call("GET", "/me")
        c.call("POST", "/auth/logout", status=204)
        c.call("GET", "/me", status=401)
        self.assertEqual(
            c.login(self.email, "wrong", 401)["detail"],
            c.login("unknown@example.test", "wrong", 401)["detail"],
        )
        c.login(self.email, PASSWORD)
        self.admin.call("PATCH", f"/users/{self.uid}", {"active": False})
        c.call("GET", "/me", status=401)
        c.login(self.email, PASSWORD, 401)

    def test_AT02_users(self):
        self.client.call("GET", "/users", status=403)
        self.client.call("POST", "/users", self.body, 403)
        self.client.call("PATCH", f"/users/{self.uid}", {"name": "Denied"}, 403)
        entry = self.client.call("POST", "/timesheets", self.entry, 201)
        self.admin.call(
            "POST", "/users", self.body | {"email": self.email.upper()}, 409
        )
        self.admin.call(
            "PATCH", f"/users/{self.uid}", dict(name="New name", role="ADMIN")
        )
        self.assertEqual(self.client.call("GET", "/me")["name"], "New name")
        self.client.call("GET", "/users")
        self.admin.call("PATCH", f"/users/{self.uid}", dict(role="USER"))
        self.client.call("GET", "/users", status=403)
        self.admin.call("PATCH", f"/users/{self.uid}", dict(active=False))
        self.client.call("GET", "/me", status=401)
        stored = self.admin.call("GET", f"/timesheets/{entry['id']}")
        self.assertEqual(stored["userId"], self.uid)

    def test_duplicate_race(self):
        from concurrent.futures import ThreadPoolExecutor

        body = self.body | dict(email=uuid.uuid4().hex + "@example.test")

        def create(_):
            client = Client()
            client.login(os.environ["ADMIN_EMAIL"], os.environ["ADMIN_PASSWORD"])
            try:
                client.call("POST", "/users", body, 201)
                return 201
            except AssertionError as exc:
                if "received 409" not in str(exc):
                    raise
                return 409

        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(sorted(pool.map(create, range(2))), [201, 409])

    def test_session_stays_revoked_after_reactivation(self):
        self.admin.call("PATCH", f"/users/{self.uid}", {"active": False})
        self.admin.call("PATCH", f"/users/{self.uid}", {"active": True})
        self.client.call("GET", "/me", status=401)

    def test_pagination_and_filters(self):
        pid = self.project
        for minutes in (30, 60, 90):
            self.client.call(
                "POST", "/timesheets", self.entry | dict(duration_minutes=minutes), 201
            )
        page = self.client.call(
            "GET", f"/timesheets?project_id={pid}&date_to=2026-02-28&size=2"
        )
        self.assertEqual([r["durationMinutes"] for r in page], [90, 60])
        next_page = self.client.call(
            "GET", f"/timesheets?project_id={pid}&size=2&page=1"
        )
        self.assertEqual([r["durationMinutes"] for r in next_page], [30])
        self.assertEqual(
            self.client.call("GET", "/timesheets?date_from=2026-03-01"), []
        )
        self.client.call("GET", "/timesheets?size=101", status=400)

    def test_project_provisioning_and_users_report_directory(self):
        from concurrent.futures import ThreadPoolExecutor

        code = "P-" + uuid.uuid4().hex[:20]
        body = {"code": code, "name": "Delivery"}
        self.client.call("POST", "/projects", body, 403)
        self.client.call("GET", "/reports/users", status=403)
        self.client.call("GET", f"/reports/users/{self.uid}", status=403)
        self.admin.call("POST", "/projects", body | {"code": "$invalid"}, 400)
        self.admin.call("GET", "/reports/users?size=51", status=400)

        def create(admin):
            try:
                return admin.call("POST", "/projects", body, 201)
            except AssertionError as exc:
                if "received 409" not in str(exc):
                    raise
                return None

        second_admin = Client()
        second_admin.login(os.environ["ADMIN_EMAIL"], os.environ["ADMIN_PASSWORD"])
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(create, (self.admin, second_admin)))
        created = [result for result in results if result]
        self.assertEqual(len(created), 1)
        project = created[0]
        self.assertEqual(project["code"], code.upper())
        self.assertIn(project, self.client.call("GET", "/projects"))
        self.admin.call("POST", "/projects", body | {"code": code.upper()}, 409)
        row = self.client.call(
            "POST", "/timesheets", self.entry | {"project_id": project["id"]}, 201
        )
        admin_entry = self.admin.call(
            "POST", "/timesheets", self.entry | {"project_id": project["id"]}, 201
        )
        try:
            listing = self.admin.call("GET", "/reports/users?size=50")["users"]
            by_id = {account["id"]: account for account in listing}
            self.assertNotIn(admin_entry["userId"], by_id)
            self.assertEqual(by_id[self.uid]["email"], self.email)
            self.assertEqual(
                by_id[self.uid]["projects"],
                [
                    {
                        "userId": self.uid,
                        "projectId": project["id"],
                        "projectName": "Delivery",
                        "entries": 1,
                        "minutes": 90,
                    }
                ],
            )
            self.assertEqual(
                self.admin.call("GET", f"/reports/users/{self.uid}")["id"], self.uid
            )
            self.admin.call(
                "GET", f"/reports/users/{admin_entry['userId']}", status=404
            )
            personal = self.admin.call(
                "GET", f"/reports/timesheets?user_id={admin_entry['userId']}"
            )
            self.assertTrue(
                all(
                    group["userId"] == admin_entry["userId"]
                    for group in personal["groups"]
                )
            )
        finally:
            self.admin.call("DELETE", f"/timesheets/{admin_entry['id']}", status=204)
            self.client.call("DELETE", f"/timesheets/{row['id']}", status=204)

    def test_missing_csrf(self):
        url = BASE + "/api/timesheets"
        req = request.Request(
            url,
            json.dumps(self.entry).encode(),
            {"Content-Type": "application/json"},
            method="POST",
        )
        with self.assertRaises(error.HTTPError) as denied:
            self.client.http.open(req)
        self.assertEqual(denied.exception.code, 403)
        with denied.exception as response:
            self.assertIn("CSRF token", json.load(response)["detail"])

    def test_AT03_crud(self):
        c = self.client
        row = c.call("POST", "/timesheets", self.entry, 201)
        path = f"/timesheets/{row['id']}"
        self.assertEqual(c.call("GET", path)["durationMinutes"], 90)
        self.assertEqual(c.call("PUT", path, self.entry)["durationMinutes"], 90)
        invalid_project = c.call(
            "POST", "/timesheets", self.entry | dict(project_id=999999), 400
        )
        self.assertEqual(
            invalid_project["fields"]["project_id"], "Select an active project"
        )
        for v in (0, -1, 1.9, "", None, "90", 2147483648):
            for method, url in [("PUT", path), ("POST", "/timesheets")]:
                c.call(method, url, self.entry | dict(duration_minutes=v), 400)
        c.call("POST", "/timesheets", self.entry | dict(work_date="2025-02-29"), 400)
        c.call("POST", "/timesheets", self.entry | dict(user_id=self.uid + 1), 400)
        c.call("DELETE", path, status=204)
        c.call("GET", path, status=404)

    def test_AT04_ownership(self):
        seed_user = Client()
        seed_user.login(os.environ["USER_EMAIL"], os.environ["USER_PASSWORD"])
        r = self.admin.call("POST", "/timesheets", self.entry, 201)
        path = f"/timesheets/{r['id']}"
        try:
            seed_user.call("GET", path, status=403)
            seed_user.call("DELETE", path, status=403)
            seed_user.call("PUT", path, self.entry, 403)
            seed_user.call(
                "GET", "/reports/timesheets?user_id=" + str(r["userId"]), status=403
            )
            self.assertNotIn(
                r["id"], [e["id"] for e in seed_user.call("GET", "/timesheets")]
            )
            own = seed_user.call("POST", "/timesheets", self.entry, 201)
            other = f"/timesheets/{own['id']}"
            try:
                self.assertEqual(self.admin.call("GET", other)["userId"], own["userId"])
                self.admin.call("DELETE", other, status=403)
                self.admin.call("PUT", other, self.entry, 403)
            finally:
                seed_user.call("DELETE", other, status=204)
        finally:
            self.admin.call("DELETE", path, status=204)

    def test_AT05_report(self):
        c = self.client
        url = f"/reports/timesheets?date_from=2026-02-28&date_to=2026-02-28&project_id={self.project}"
        first, second = [
            c.call("POST", "/timesheets", self.entry | dict(duration_minutes=v), 201)[
                "id"
            ]
            for v in [90, 30]
        ]
        other_project = next(
            p["id"] for p in c.call("GET", "/projects") if p["id"] != self.project
        )
        c.call(
            "POST",
            "/timesheets",
            self.entry | dict(project_id=other_project, duration_minutes=17),
            201,
        )

        def verify(total, entries):
            report = c.call("GET", url)
            self.assertEqual(report["totalMinutes"], total)
            self.assertEqual(report["formatted"], f"{total // 60}h {total % 60:02}m")
            self.assertEqual(report["totalEntries"], entries)
            self.assertEqual(len(report["groups"]), 1)
            group = report["groups"][0]
            self.assertEqual(
                (group["userId"], group["projectId"]), (self.uid, self.project)
            )
            self.assertEqual((group["entries"], group["minutes"]), (entries, total))
            self.assertEqual(
                self.admin.call("GET", url + "&user_id=" + str(self.uid))[
                    "totalMinutes"
                ],
                total,
            )
            if os.environ.get("TEST_PG_CONTAINER"):
                import subprocess

                query = f"select sum(duration_minutes) from timesheets where user_id={int(self.uid)} and project_id={int(self.project)} and work_date='2026-02-28'"
                got = subprocess.check_output(
                    [
                        "docker",
                        "exec",
                        os.environ["TEST_PG_CONTAINER"],
                        "psql",
                        "-U",
                        "postgres",
                        "-d",
                        "timesheet",
                        "-Atc",
                        query,
                    ],
                    text=True,
                )
                self.assertEqual(int(got), total)

        verify(120, 2)
        c.call("PUT", f"/timesheets/{first}", self.entry | dict(duration_minutes=60))
        verify(90, 2)
        c.call("DELETE", f"/timesheets/{second}", status=204)
        verify(60, 1)
        empty = c.call("GET", "/reports/timesheets?date_from=2026-03-01")
        self.assertEqual((empty["totalMinutes"], empty["groups"]), (0, []))
        self.assertEqual((empty["totalEntries"], empty["formatted"]), (0, "0h 00m"))
        c.call(
            "GET",
            "/reports/timesheets?date_from=2026-03-01&date_to=2026-02-28",
            status=400,
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
