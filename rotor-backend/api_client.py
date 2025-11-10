"""
Python client library for Rotor Plane Influence Analyzer API

This module provides a convenient Python interface for interacting with the
Rotor Plane Influence Analyzer API.

Example:
    >>> from api_client import RotorAnalyzerClient
    >>> client = RotorAnalyzerClient("http://localhost:8000")
    >>> analysis = client.analyze_order("Order/10009")
    >>> print(f"Found {len(analysis['influence_coefficients'])} coefficients")
"""

import requests
from pathlib import Path
from typing import List, Dict, Optional, Union
import json


class RotorAnalyzerClient:
    """Client for Rotor Plane Influence Analyzer API"""

    def __init__(self, base_url: str = "http://localhost:8000", timeout: int = 30):
        """
        Initialize the API client

        Args:
            base_url: Base URL of the API server
            timeout: Request timeout in seconds
        """
        self.base_url = base_url.rstrip('/')
        self.timeout = timeout
        self.session = requests.Session()

    def health_check(self) -> Dict:
        """
        Check API health status

        Returns:
            Dictionary with health status

        Example:
            >>> client.health_check()
            {'status': 'healthy'}
        """
        response = self.session.get(
            f"{self.base_url}/health",
            timeout=self.timeout
        )
        response.raise_for_status()
        return response.json()

    def get_api_info(self) -> Dict:
        """
        Get API information and available endpoints

        Returns:
            Dictionary with API info
        """
        response = self.session.get(
            f"{self.base_url}/",
            timeout=self.timeout
        )
        response.raise_for_status()
        return response.json()

    def analyze_order(self, order_path: str) -> Dict:
        """
        Analyze all files in an order directory

        Args:
            order_path: Path to order directory

        Returns:
            Complete analysis results including influence coefficients
            and recommended weights

        Example:
            >>> analysis = client.analyze_order("Order/10009")
            >>> print(analysis['recommended_weights'])
        """
        response = self.session.post(
            f"{self.base_url}/api/analyze/order",
            json={"order_path": order_path},
            timeout=self.timeout
        )
        response.raise_for_status()
        return response.json()

    def analyze_files(
        self,
        reference_file: Union[str, Path],
        correction_files: List[Union[str, Path]]
    ) -> Dict:
        """
        Upload and analyze CSV files

        Args:
            reference_file: Path to reference run CSV
            correction_files: List of paths to correction run CSVs

        Returns:
            Complete analysis results

        Example:
            >>> result = client.analyze_files(
            ...     "Order/10009/Ref_Run.csv",
            ...     ["Order/10009/Run_1.csv", "Order/10009/Run_2.csv"]
            ... )
        """
        files = {
            'reference_file': open(reference_file, 'rb'),
            'correction_files': [open(f, 'rb') for f in correction_files]
        }

        try:
            response = self.session.post(
                f"{self.base_url}/api/analyze/files",
                files=files,
                timeout=self.timeout
            )
            response.raise_for_status()
            return response.json()
        finally:
            # Close all file handles
            files['reference_file'].close()
            for f in files['correction_files']:
                f.close()

    def get_order_summary(
        self,
        order_id: str,
        base_path: str = "Order"
    ) -> Dict:
        """
        Get summary statistics for an order

        Args:
            order_id: Order identifier (e.g., "10009")
            base_path: Base directory path containing orders

        Returns:
            Order summary with file information and statistics

        Example:
            >>> summary = client.get_order_summary("10009")
            >>> print(summary['reference_avg_speed'])
        """
        response = self.session.get(
            f"{self.base_url}/api/orders/{order_id}/summary",
            params={"base_path": base_path},
            timeout=self.timeout
        )
        response.raise_for_status()
        return response.json()

    def calculate_influence_coefficients(
        self,
        reference_file: Union[str, Path],
        corrected_file: Union[str, Path]
    ) -> Dict:
        """
        Calculate influence coefficients between reference and corrected run

        Args:
            reference_file: Path to reference run CSV
            corrected_file: Path to corrected run CSV

        Returns:
            Influence coefficients for all measurement planes

        Example:
            >>> coeffs = client.calculate_influence_coefficients(
            ...     "Order/10009/Ref_Run.csv",
            ...     "Order/10009/Run_1.csv"
            ... )
            >>> for ic in coeffs['influence_coefficients']:
            ...     print(f"{ic['measurement_plane']}: {ic['complex_notation']}")
        """
        files = {
            'reference_file': open(reference_file, 'rb'),
            'corrected_file': open(corrected_file, 'rb')
        }

        try:
            response = self.session.post(
                f"{self.base_url}/api/calculate/influence-coefficients",
                files=files,
                timeout=self.timeout
            )
            response.raise_for_status()
            return response.json()
        finally:
            files['reference_file'].close()
            files['corrected_file'].close()

    def batch_analyze_orders(
        self,
        order_dir: Union[str, Path]
    ) -> Dict[str, Dict]:
        """
        Analyze multiple orders in a directory

        Args:
            order_dir: Path to directory containing order subdirectories

        Returns:
            Dictionary mapping order IDs to analysis results

        Example:
            >>> results = client.batch_analyze_orders("Order")
            >>> for order_id, analysis in results.items():
            ...     print(f"{order_id}: {len(analysis['influence_coefficients'])} coefficients")
        """
        order_path = Path(order_dir)
        results = {}

        for order_subdir in order_path.iterdir():
            if order_subdir.is_dir():
                order_id = order_subdir.name
                try:
                    results[order_id] = self.analyze_order(str(order_subdir))
                    print(f"✓ Analyzed order {order_id}")
                except Exception as e:
                    print(f"✗ Failed order {order_id}: {e}")

        return results

    def export_results(
        self,
        analysis: Dict,
        output_file: Union[str, Path],
        format: str = "json"
    ):
        """
        Export analysis results to file

        Args:
            analysis: Analysis results dictionary
            output_file: Output file path
            format: Output format ("json" or "txt")

        Example:
            >>> analysis = client.analyze_order("Order/10009")
            >>> client.export_results(analysis, "results.json")
        """
        output_path = Path(output_file)

        if format == "json":
            with open(output_path, 'w') as f:
                json.dump(analysis, f, indent=2)

        elif format == "txt":
            with open(output_path, 'w') as f:
                f.write("Rotor Plane Influence Analysis Results\n")
                f.write("=" * 80 + "\n\n")
                f.write(f"Order ID: {analysis['order_id']}\n")
                f.write(f"Reference File: {analysis['reference_file']}\n\n")

                f.write("Influence Coefficients:\n")
                f.write("-" * 80 + "\n")
                for ic in analysis['influence_coefficients']:
                    f.write(f"Plane {ic['correction_plane']} → {ic['measurement_plane']}: ")
                    f.write(f"{ic['magnitude']:.4f}∠{ic['phase_deg']:.1f}°\n")

                f.write("\nRecommended Correction Weights:\n")
                f.write("-" * 80 + "\n")
                for weight in analysis['recommended_weights']:
                    f.write(f"Plane {weight['plane']}: {weight['mass_g']:.2f}g @ {weight['angle_deg']:.1f}°\n")

                if analysis.get('vibration_reduction'):
                    f.write("\nVibration Reduction:\n")
                    f.write("-" * 80 + "\n")
                    for field, reduction in analysis['vibration_reduction'].items():
                        f.write(f"{field}: {reduction:.1f}%\n")

        else:
            raise ValueError(f"Unsupported format: {format}")

        print(f"Results exported to {output_path}")

    def get_recommended_weights_summary(self, analysis: Dict) -> List[str]:
        """
        Get human-readable summary of recommended weights

        Args:
            analysis: Analysis results dictionary

        Returns:
            List of formatted weight recommendation strings

        Example:
            >>> analysis = client.analyze_order("Order/10009")
            >>> for recommendation in client.get_recommended_weights_summary(analysis):
            ...     print(recommendation)
        """
        recommendations = []
        for weight in analysis['recommended_weights']:
            rec = (
                f"Add {weight['mass_g']:.2f} grams at {weight['angle_deg']:.1f}° "
                f"on correction plane {weight['plane']}"
            )
            recommendations.append(rec)
        return recommendations

    def close(self):
        """Close the HTTP session"""
        self.session.close()

    def __enter__(self):
        """Context manager entry"""
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """Context manager exit"""
        self.close()


def main():
    """Example usage of the API client"""

    # Create client
    with RotorAnalyzerClient("http://localhost:8000") as client:

        # Check health
        print("Checking API health...")
        health = client.health_check()
        print(f"Status: {health['status']}\n")

        # Get order summary
        print("Getting order summary...")
        summary = client.get_order_summary("10009", base_path="../Order")
        print(f"Order {summary['order_id']}:")
        print(f"  - Files: {summary['num_run_files']}")
        print(f"  - Avg Speed: {summary['reference_avg_speed']:.2f} RPM\n")

        # Perform full analysis
        print("Analyzing order...")
        analysis = client.analyze_order("../Order/10009")
        print(f"Analysis complete!")
        print(f"  - Influence coefficients: {len(analysis['influence_coefficients'])}")
        print(f"  - Recommended weights: {len(analysis['recommended_weights'])}\n")

        # Display recommendations
        print("Recommended Correction Weights:")
        for rec in client.get_recommended_weights_summary(analysis):
            print(f"  - {rec}")

        # Export results
        print("\nExporting results...")
        client.export_results(analysis, "analysis_results.json", format="json")
        client.export_results(analysis, "analysis_results.txt", format="txt")

        print("\nDone!")


if __name__ == "__main__":
    main()
