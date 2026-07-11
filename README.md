# AI Queue Optimizer for Hospitals

Predicting consultation durations and dynamically optimizing hospital queues using Machine Learning.

## Overview
This is a production-quality hospital queue optimization web application. It uses a real Machine Learning model trained on synthetic hospital data to predict consultation durations. The system handles emergencies, late arrivals, and dynamically optimizes the patient queue to reduce waiting times.

## Architecture
- **Frontend**: React + Vite + TailwindCSS + Framer Motion + Recharts
- **Backend**: FastAPI + SQLite
- **Machine Learning**: Scikit-learn (Gradient Boosting Regressor)

```mermaid
graph TD
    A[React Frontend] -->|API Calls| B(FastAPI Backend)
    B --> C{Queue Optimizer}
    C -->|Predict Duration| D[ML Model]
    B --> E[(SQLite Database)]
```

## Features
- **Queue Simulation**: Add patients with various features (age, severity, department, etc.)
- **AI Predictions**: Real-time consultation duration predictions using the ML model
- **Dynamic Queue Optimization**: Smart scheduling based on priority (emergencies, severity, SJF)
- **Emergency Handling**: Instantly inserts emergency cases intelligently
- **Live Analytics**: Real-time charts showing hospital KPIs and performance
- **Doctor Dashboard**: Specialized view for doctors to manage their current and next patients

## Installation & Running

### 1. Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### 2. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

### 3. Machine Learning (Optional - to retrain model)
```bash
cd ml
pip install scikit-learn pandas numpy joblib
python generate_data.py
python train_model.py
```

## Future Improvements
- Dark mode full support
- Drag-and-drop queue management
- Voice announcements for next patient
- SMS notification mock
- PDF reports export
