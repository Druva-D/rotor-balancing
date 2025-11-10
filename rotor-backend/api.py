"""
FastAPI backend for rotor plane influence analysis
"""
from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import tempfile
import shutil
from pathlib import Path
import json

from csv_parser import RotorDataParser
from analyzer import RotorPlaneAnalyzer
from models import BalancingAnalysis, CorrectionWeight, InfluenceCoefficient


app = FastAPI(
    title="Rotor Plane Influence Analyzer",
    description="Backend API for analyzing rotor plane influence from vibration data",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

analyzer = RotorPlaneAnalyzer()
parser = RotorDataParser()


# Pydantic models for API
class CorrectionWeightResponse(BaseModel):
    plane: int
    mass_g: float
    angle_deg: float


class InfluenceCoefficientResponse(BaseModel):
    correction_plane: int
    measurement_plane: str
    magnitude: float
    phase_deg: float


class VibrationStatsResponse(BaseModel):
    field: str
    mean: float
    std: float
    min: float
    max: float
    median: float


class AnalysisResultResponse(BaseModel):
    order_id: str
    reference_file: str
    correction_files: List[str]
    influence_coefficients: List[InfluenceCoefficientResponse]
    recommended_weights: List[CorrectionWeightResponse]
    vibration_reduction: Dict[str, float]
    vibration_stats: Dict[str, Dict[str, float]]


class OrderAnalysisRequest(BaseModel):
    order_path: str


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Rotor Plane Influence Analyzer API",
        "version": "1.0.0",
        "endpoints": {
            "analyze_order": "/api/analyze/order",
            "analyze_files": "/api/analyze/files",
            "upload": "/api/upload",
            "health": "/health"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/api/analyze/order", response_model=AnalysisResultResponse)
async def analyze_order(request: OrderAnalysisRequest):
    """
    Analyze all files in an order directory

    Args:
        request: OrderAnalysisRequest containing order_path

    Returns:
        Complete analysis results including influence coefficients and recommendations
    """
    try:
        order_path = Path(request.order_path)
        if not order_path.exists():
            raise HTTPException(status_code=404, detail=f"Order path not found: {request.order_path}")

        # Parse all files
        reference_run, correction_runs, run_files = parser.parse_order_directory(str(order_path))

        if not reference_run:
            raise HTTPException(
                status_code=400,
                detail="No reference run file found. Expected Ref_run.csv or similar."
            )

        if not correction_runs:
            raise HTTPException(
                status_code=400,
                detail="No correction run files found. Expected Corr_*.csv files."
            )

        # Find final run if exists
        final_run = None
        for run in run_files:
            if 'final' in run.file_name.lower():
                final_run = run
                break

        # Perform analysis
        order_id = order_path.name
        analysis = analyzer.analyze_order(
            order_id=order_id,
            reference_run=reference_run,
            correction_runs=correction_runs,
            final_run=final_run
        )

        # Convert to response format
        return AnalysisResultResponse(
            order_id=analysis.order_id,
            reference_file=reference_run.file_name,
            correction_files=[run.file_name for run in correction_runs],
            influence_coefficients=[
                InfluenceCoefficientResponse(
                    correction_plane=ic.correction_plane,
                    measurement_plane=ic.measurement_plane,
                    magnitude=ic.magnitude,
                    phase_deg=ic.phase_deg
                )
                for ic in analysis.influence_coefficients
            ],
            recommended_weights=[
                CorrectionWeightResponse(
                    plane=w.plane,
                    mass_g=w.mass_g,
                    angle_deg=w.angle_deg
                )
                for w in analysis.recommended_weights
            ],
            vibration_reduction=analysis.vibration_reduction,
            vibration_stats=reference_run.get_vibration_stats()
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/analyze/files")
async def analyze_files(
    reference_file: UploadFile = File(...),
    correction_files: List[UploadFile] = File(...)
):
    """
    Analyze uploaded CSV files

    Args:
        reference_file: Reference run CSV file
        correction_files: List of correction run CSV files

    Returns:
        Analysis results
    """
    temp_dir = None

    try:
        # Create temporary directory
        temp_dir = tempfile.mkdtemp()
        temp_path = Path(temp_dir)

        # Save reference file
        ref_path = temp_path / reference_file.filename
        with open(ref_path, 'wb') as f:
            shutil.copyfileobj(reference_file.file, f)

        # Parse reference run
        reference_run = parser.parse_file(str(ref_path))

        # Save and parse correction files
        correction_runs = []
        for corr_file in correction_files:
            corr_path = temp_path / corr_file.filename
            with open(corr_path, 'wb') as f:
                shutil.copyfileobj(corr_file.file, f)

            correction_runs.append(parser.parse_file(str(corr_path)))

        # Perform analysis
        analysis = analyzer.analyze_order(
            order_id="uploaded",
            reference_run=reference_run,
            correction_runs=correction_runs
        )

        # Generate response
        return AnalysisResultResponse(
            order_id=analysis.order_id,
            reference_file=reference_file.filename,
            correction_files=[f.filename for f in correction_files],
            influence_coefficients=[
                InfluenceCoefficientResponse(
                    correction_plane=ic.correction_plane,
                    measurement_plane=ic.measurement_plane,
                    magnitude=ic.magnitude,
                    phase_deg=ic.phase_deg
                )
                for ic in analysis.influence_coefficients
            ],
            recommended_weights=[
                CorrectionWeightResponse(
                    plane=w.plane,
                    mass_g=w.mass_g,
                    angle_deg=w.angle_deg
                )
                for w in analysis.recommended_weights
            ],
            vibration_reduction=analysis.vibration_reduction,
            vibration_stats=reference_run.get_vibration_stats()
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        # Cleanup
        if temp_dir:
            shutil.rmtree(temp_dir, ignore_errors=True)


@app.get("/api/orders/{order_id}/summary")
async def get_order_summary(order_id: str, base_path: str = "Order"):
    """
    Get summary statistics for an order

    Args:
        order_id: Order ID (e.g., "10009")
        base_path: Base directory path (default: "Order")

    Returns:
        Summary statistics
    """
    try:
        order_path = Path(base_path) / order_id

        if not order_path.exists():
            raise HTTPException(status_code=404, detail=f"Order {order_id} not found")

        reference_run, correction_runs, run_files = parser.parse_order_directory(str(order_path))

        summary = {
            "order_id": order_id,
            "has_reference": reference_run is not None,
            "num_correction_runs": len(correction_runs),
            "num_run_files": len(run_files),
            "files": []
        }

        if reference_run:
            summary["reference_stats"] = reference_run.get_vibration_stats()
            summary["reference_avg_speed"] = reference_run.get_avg_speed()
            summary["files"].append({
                "name": reference_run.file_name,
                "type": "reference",
                "num_measurements": len(reference_run.measurements)
            })

        for run in correction_runs:
            summary["files"].append({
                "name": run.file_name,
                "type": "correction",
                "num_measurements": len(run.measurements),
                "correction_weights": [
                    {"plane": w.plane, "mass_g": w.mass_g, "angle_deg": w.angle_deg}
                    for w in run.correction_weights
                ]
            })

        for run in run_files:
            summary["files"].append({
                "name": run.file_name,
                "type": "run",
                "num_measurements": len(run.measurements)
            })

        return summary

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/calculate/influence-coefficients")
async def calculate_influence_coefficients(
    reference_file: UploadFile = File(...),
    corrected_file: UploadFile = File(...)
):
    """
    Calculate influence coefficients between reference and corrected run

    Args:
        reference_file: Reference run CSV
        corrected_file: Corrected run CSV

    Returns:
        Influence coefficients for all measurement planes
    """
    temp_dir = None

    try:
        temp_dir = tempfile.mkdtemp()
        temp_path = Path(temp_dir)

        # Save and parse files
        ref_path = temp_path / reference_file.filename
        with open(ref_path, 'wb') as f:
            shutil.copyfileobj(reference_file.file, f)

        corr_path = temp_path / corrected_file.filename
        with open(corr_path, 'wb') as f:
            shutil.copyfileobj(corrected_file.file, f)

        reference_run = parser.parse_file(str(ref_path))
        corrected_run = parser.parse_file(str(corr_path))

        # Calculate coefficients
        coefficients = analyzer.calculate_all_influence_coefficients(
            reference_run, [corrected_run]
        )

        return {
            "reference_file": reference_file.filename,
            "corrected_file": corrected_file.filename,
            "influence_coefficients": [
                {
                    "correction_plane": ic.correction_plane,
                    "measurement_plane": ic.measurement_plane,
                    "magnitude": ic.magnitude,
                    "phase_deg": ic.phase_deg,
                    "complex_notation": f"{ic.magnitude:.4f}∠{ic.phase_deg:.1f}°"
                }
                for ic in coefficients
            ]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        if temp_dir:
            shutil.rmtree(temp_dir, ignore_errors=True)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
