
import hashlib
import json
from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4


class AuditService:
    def __init__(self):
        self.records = []
        self.lock = Lock()

    def generate_hash(self, data: dict) -> str:
        """Generate SHA-256 hash for an audit record."""

        encoded_data = json.dumps(
            data,
            sort_keys=True,
            separators=(",", ":")
        ).encode("utf-8")

        return hashlib.sha256(encoded_data).hexdigest()

    def add_record(
        self,
        actor: str,
        activity: str,
        description: str
    ) -> dict:
        """Create a new audit record with hash chaining."""

        with self.lock:
            previous_hash = (
                self.records[-1]["hash"]
                if self.records
                else "GENESIS"
            )

            record_data = {
                "id": str(uuid4()),
                "actor": actor,
                "activity": activity,
                "description": description,
                "time": datetime.now(timezone.utc).isoformat(),
                "previousHash": previous_hash
            }

            record_hash = self.generate_hash(record_data)

            record = {
                **record_data,
                "hash": record_hash,
                "integrity": "RECORDED"
            }

            self.records.append(record)

            return record.copy()

    def get_records(self) -> list:
        """Return all audit records."""

        with self.lock:
            return [record.copy() for record in self.records]

    def verify_records(self) -> dict:
        """Verify record contents and hash chain."""

        with self.lock:
            verified_count = 0
            issues = 0
            previous_hash = "GENESIS"

            for record in self.records:
                record_data = {
                    "id": record["id"],
                    "actor": record["actor"],
                    "activity": record["activity"],
                    "description": record["description"],
                    "time": record["time"],
                    "previousHash": record["previousHash"]
                }

                calculated_hash = self.generate_hash(record_data)

                if (
                    calculated_hash == record["hash"]
                    and record["previousHash"] == previous_hash
                ):
                    verified_count += 1
                else:
                    issues += 1

                previous_hash = record["hash"]

            valid = issues == 0

            return {
                "valid": valid,
                "total_records": len(self.records),
                "verified_records": verified_count,
                "integrity_issues": issues,
                "message": (
                    "All audit records passed verification."
                    if valid
                    else "Audit integrity warning: modified or invalid records detected."
                )
            }

    def get_stats(self) -> dict:
        """Return audit dashboard statistics."""

        verification = self.verify_records()

        return {
            "total_records": verification["total_records"],
            "verified_records": verification["verified_records"],
            "integrity_issues": verification["integrity_issues"]
        }


audit_service = AuditService()
