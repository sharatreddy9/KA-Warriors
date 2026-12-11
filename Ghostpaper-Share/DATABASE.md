# GhostPaper – Database Documentation

## 1. Database Overview

GhostPaper uses MongoDB Atlas as its cloud database for storing examination data, user information, approvals, security events, and audit records.

- **Database:** `GhostPaper`
- **Database technology:** MongoDB
- **Connection library:** PyMongo
- **Configuration:** Environment variables loaded using `python-dotenv`

## 2. Database Collections

The database contains the following 11 collections:

| No. | Collection | Purpose |
|---|---|---|
| 1 | Users | Stores user account information and roles |
| 2 | questions | Stores examination questions |
| 3 | paperTemplates | Stores question paper templates |
| 4 | securePapers | Stores secured examination papers |
| 5 | trusteeApprovals | Stores trustee approval records |
| 6 | examCenters | Stores examination centre information |
| 7 | offlineAccessLogs | Records offline access activities |
| 8 | leakInvestigations | Stores examination paper leak investigation records |
| 9 | aileakRiskAssessments | Stores AI-based leak risk assessment information |
| 10 | auditLogs | Maintains system activity records |
| 11 | securityAlerts | Stores security-related alerts |

## 3. Environment Configuration

Create a `.env` file inside the `Ghostpaper-Share` folder.

Add your own configuration:

```env
MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=GhostPaper
JWT_SECRET_KEY=your_own_secret_key
```

Never upload your actual `.env` file or database credentials to GitHub.

## 4. Database Connection

The database connection is implemented in:

- `app/config.py`
- `app/database.py`

The application uses PyMongo's `MongoClient` to connect to MongoDB Atlas.

## 5. Verify Database Connection

From the `Ghostpaper-Share` directory, run:

```powershell
.\venv\Scripts\python.exe -c "from app.database import check_database_connection; check_database_connection()"
```

Expected output:

```text
MongoDB connected successfully!
```

## 6. Dependencies

Install the project dependencies using:

```powershell
pip install -r requirements.txt
```

## 7. Security Notes

- Database credentials must remain private.
- Passwords must be stored as secure hashes, not plaintext.
- Environment files containing actual secrets must not be committed.
- Access to MongoDB Atlas should be restricted to authorized users.