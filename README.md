# FactoryOS 🚀
### Industrial Intelligence | Predictive Maintenance | Edge AI

FactoryOS is an Industrial IoT and AI-powered predictive maintenance platform designed to help industries monitor equipment, analyze machine health, identify abnormal operating conditions, and make data-driven maintenance decisions.

The project combines a web-based industrial dashboard, a FastAPI backend, machine-learning-based bearing fault classification, and historical compressor anomaly analysis.

**GitHub Repository:** [FactoryOS-v1](https://github.com/Sandip-722634/FactoryOS-v1)

---

## 📌 Project Overview

Traditional industrial maintenance often depends on scheduled inspections or reactive maintenance after equipment failure.

FactoryOS explores a data-driven approach to industrial maintenance through:

- Machine health monitoring
- Predictive maintenance analytics
- Bearing fault classification
- Compressor anomaly analysis
- Energy and production intelligence dashboards
- Role-based access control
- Industrial IoT integration architecture

The current version is a working software prototype. Its dashboard includes illustrative operational data, while the bearing and compressor intelligence modules use historical datasets and backend analysis.

---

## ✨ Key Features

### 1. Industrial Dashboard
- Industrial operations overview
- Machine status visualization
- KPI monitoring
- Recent alerts and maintenance information
- Machine overview tables

### 2. AI Bearing Intelligence
- CWRU bearing dataset-based analysis
- Random Forest classification
- Bearing fault prediction API
- Experimental model evaluation and validation

### 3. Compressor Intelligence
- MetroPT-3 historical compressor dataset
- Pressure and temperature anomaly analysis
- Rule-based anomaly detection
- Historical episode analysis
- Compressor analytics API

### 4. Authentication and Authorization
- User login and logout
- JWT-based authentication
- Argon2 password hashing
- Admin, Operator and Viewer roles
- Role-based navigation
- Protected frontend routes
- Backend API role checks

### 5. Industrial Analytics
- Energy analytics dashboard
- Production intelligence
- Maintenance management
- ROI and business analytics

**Note:** Some operational dashboard values are illustrative demo data and should not be interpreted as live factory measurements.

---

## 🏗️ System Architecture

```text
                 FACTORYOS PLATFORM
                         |
          +--------------+--------------+
          |                             |
     React Frontend                FastAPI Backend
     TypeScript                    Python
     Tailwind CSS                       |
     Recharts                           |
          |                  +----------+----------+
          |                  |          |          |
     Authentication      Auth API   Bearing API  Compressor API
          |                  |          |          |
          |               SQLite    CWRU Model   MetroPT-3
          |                  |          |          |
          +------------------+----------+----------+
                             |
                       Analytics Layer
                             |
                    Industrial Dashboard
```

### Future Industrial Hardware Architecture

```text
Industrial Sensors
        |
Signal Conditioning
        |
Protection and Isolation
        |
Industrial I/O / ADC
        |
ESP32 / Edge Controller
        |
Industrial Communication
        |
FactoryOS Backend
        |
AI Analytics and Dashboard
```

The hardware architecture is a future integration direction. The current software prototype does not claim live ESP32 sensor integration.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Authentication | JWT, Argon2 |
| Database | SQLite, SQLAlchemy |
| Machine Learning | Scikit-learn |
| Data Processing | NumPy, Pandas, SciPy |
| Bearing Dataset | CWRU |
| Compressor Dataset | MetroPT-3 |
| Version Control | Git, GitHub |

---

## 📂 Project Structure

```text
FactoryOS-v1/
│
├── backend/
│   ├── api/
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── bearing.py
│   │   │   └── compressor.py
│   │   ├── deps.py
│   │   └── main.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   │
│   ├── data_processing/
│   │   ├── metropt3/
│   │   ├── train_cwru_model.py
│   │   ├── train_final_cwru_model.py
│   │   └── predict_bearing_fault.py
│   │
│   ├── db/
│   ├── models/
│   ├── schemas/
│   └── services/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       ├── services/
│       └── App.tsx
│
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Git
- Node.js and npm
- Python 3.13
- Visual Studio Code or another development IDE

### 1. Clone the repository

```bash
git clone https://github.com/Sandip-722634/FactoryOS-v1.git
cd FactoryOS-v1
```

### 2. Configure the backend

Create a Python virtual environment:

**Windows PowerShell:**

```powershell
python -m venv .venv
```

Install the backend dependencies:

```powershell
.\.venv\Scripts\python.exe -m pip install fastapi "uvicorn[standard]" numpy scipy pandas matplotlib scikit-learn joblib python-multipart pydantic-settings python-dotenv "PyJWT[crypto]" "pwdlib[argon2]" SQLAlchemy email-validator
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Generate a private JWT secret and configure it in `.env`. Never commit the real `.env` file.

Example configuration:

```env
JWT_SECRET_KEY=YOUR_PRIVATE_RANDOM_SECRET
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DATABASE_URL=sqlite:///./factoryos.db
```

Initialize the database:

```powershell
.\.venv\Scripts\python.exe -m backend.db.init_db
```

Start the backend:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.api.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Configure the frontend

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Frontend URL:

`http://localhost:5173`

---

## 🔐 User Roles

FactoryOS implements three user roles.

| Feature | Admin | Operator | Viewer |
|---|:---:|:---:|:---:|
| Overview | ✓ | ✓ | ✓ |
| Machine Monitoring | ✓ | ✓ | ✓ |
| Predictive Maintenance | ✓ | ✓ | ✕ |
| Bearing Intelligence | ✓ | ✓ | ✕ |
| Compressor Intelligence | ✓ | ✓ | ✓ |
| Energy Analytics | ✓ | ✓ | ✓ |
| Production Intelligence | ✓ | ✓ | ✓ |
| Maintenance Management | ✓ | ✓ | ✕ |
| ROI Analytics | ✓ | ✓ | ✓ |
| Settings | ✓ | ✓ | ✓ |

Admin user creation is restricted to Admin accounts.

User accounts should be created through the authorized backend administration workflow. Do not publish account passwords or JWT secrets.

---

## 🧠 Machine Learning and Datasets

### Bearing Intelligence — CWRU

The bearing analysis pipeline uses the Case Western Reserve University bearing dataset.

The project includes:
- Signal processing
- Feature extraction
- Random Forest classification
- Grouped cross-validation experiments
- Load-wise evaluation

The model is experimental and has limitations in generalizing beyond the laboratory dataset.

### Compressor Intelligence — MetroPT-3

The compressor analysis pipeline uses historical MetroPT-3 data.

It includes:
- Historical sensor analysis
- Pressure and temperature monitoring
- Rule-based anomaly detection
- Episode identification
- Temporal analysis and evaluation

The compressor detector is experimental. Its results should not be treated as production-grade fault predictions.

Datasets, trained model artifacts and generated prediction reports are not included in the Git repository. Obtain the appropriate data and generate the required artifacts before running model-dependent functionality.

---

## 🧪 Testing and Validation

The current development verification includes:

- Frontend TypeScript compilation
- Vite production build
- Login and logout testing
- Admin, Operator and Viewer navigation testing
- Frontend protected-route testing
- Backend health endpoint verification
- Model availability endpoint verification
- Backend API authorization testing

Build the frontend:

```powershell
cd frontend
npm run build
```

Check backend health:

```text
http://127.0.0.1:8000/api/health
```

Check model availability:

```text
http://127.0.0.1:8000/api/models
```

These checks do not constitute a complete production security audit or industrial deployment certification.

---

## 🔮 Future Development Roadmap

- ESP32-based motor monitoring hardware
- ADXL345 vibration sensing
- ACS712 current monitoring
- Voltage monitoring
- MQTT-based sensor communication
- Industrial Modbus and OPC UA integration
- Edge AI deployment
- Raspberry Pi 5 industrial edge gateway
- Real-time machine health analytics
- Predictive maintenance alerts
- Cloud-based multi-factory management
- Industrial-grade security and scalability

---

## ⚠️ Current Project Status

**Development Stage: Working Software Prototype**

| Component | Current status |
|---|---|
| React dashboard | Implemented |
| Authentication | Implemented |
| Role-based access | Implemented |
| FastAPI backend | Implemented |
| Bearing analysis | Experimental |
| Compressor analysis | Experimental |
| Live industrial sensor integration | Not implemented |
| Production deployment | Not completed |

FactoryOS is currently intended for development, demonstration, experimentation and further engineering.

---

## 🤝 Contributing

Contributions, suggestions and technical discussions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your changes.
5. Submit a pull request.

Please avoid committing private credentials, local databases, proprietary datasets or generated model artifacts.

---

## 👨‍💻 Project

**FactoryOS — Industrial Intelligence Platform**

GitHub: [Sandip-722634/FactoryOS-v1](https://github.com/Sandip-722634/FactoryOS-v1)

Developed as an evolving Industrial IoT and AI engineering project.

---

## 📄 License

No open-source license has been specified yet. All rights are reserved unless and until a license is added to the repository.

---

**Building smarter, data-driven industrial maintenance with FactoryOS.**
